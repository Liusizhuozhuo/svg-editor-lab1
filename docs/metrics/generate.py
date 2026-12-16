"""Generate CLI source metrics from two Git trees, without checking them out."""
import io
import re
import subprocess
import sys
import zipfile
from pathlib import Path

roles = ["内核", "装配处", "插件"]
areas = dict(application="会话与历史", cli="输入解析与分派", commands="可撤销编辑",
             domain="图形与文档", ports="应用端口", infrastructure="SVG 文件读写",
             presentation="文本展示", host="注册与装配", plugins="独立扩展", **{"main.ts":"CLI 启动"})

def measure(ref):
    archive = subprocess.check_output(["git", "archive", "--format=zip", ref, "src"])
    totals = [[0,0] for _ in roles]
    rows = []
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        for path in sorted(z.namelist()):
            if not path.endswith(".ts"):
                continue
            source = z.read(path).decode().splitlines()
            area = path.split("/")[1]
            role = 1 if area in ("main.ts","host") else 2 if path.startswith(
                ("src/plugins/", "src/domain/definitions/", "src/cli/parsers/")) else 0
            # Modified McCabe estimate. Mask comments and literals before counting decisions.
            code = re.sub(r'''//[^\n]*|/\*.*?\*/|(["'`])(?:\\.|(?!\1).)*?\1''', " ", "\n".join(source), flags=re.S)
            cc = 1 + len(re.findall(r"\b(?:if|for|while|catch|case)\b|&&|\|\||\?\?|\?(?![.?:])(?=\s)",code))
            totals[role][0] += len(source)
            totals[role][1] += cc
            task = re.sub(r"(?<=[a-z])(?=[A-Z])"," ",Path(path).stem)
            rows.append(f"| `{path}` | {roles[role]} | {areas[area]} · {task} | {len(source)} | {cc} |")
    return totals,rows

base,old = measure("final")
end,new = measure(sys.argv[1] if len(sys.argv)>1 else "p2")
lines = ["# CLI 源码度量", "", "范围为 Git 树中 src 下的 TypeScript 运行源码，排除测试、依赖、产物与 VSCode。两期都把命令解析器与图形定义按插件职责归类。行数含空行和注释。圈复杂度为文件级 McCabe 静态估算，每文件基数 1，分支、循环、catch、case、短路及三元决策各加 1。正则屏蔽注释和字符串，模板插值、正则字面量可能引起偏差。", "",
         "| 模块 | final 行 | 本期行 | Δ 行 | final CC | 本期 CC | Δ CC |","|---|---:|---:|---:|---:|---:|---:|"]
for data in (base,end):
    data.append(list(map(sum,zip(*data))))
for role,(a,b),(c,d) in zip(roles+["总计"],base,end):
    lines.append(f"| {role} | {a} | {c} | {c-a:+} | {b} | {d} | {d-b:+} |")
for title,rows in [("本期",new),("final",old)]:
    lines.extend(["",f"## {title}","","| 文件 | 分类 | 职责 | 行 | CC |","|---|---|---|---:|---:|",*rows])
Path(__file__).with_name("README.md").write_text("\n".join(lines)+"\n",encoding="utf8",newline="\n")
