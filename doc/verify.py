"""Rebuild the tagged baseline in isolation, then audit the two box commits."""
import io
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile

def git(*args):
    return subprocess.check_output(["git", *args])

fixtures = Path("doc/transcript")
with TemporaryDirectory(dir=".") as work:
    root = Path(work).resolve()
    archive = git("archive","--format=zip","final","src","package.json","tsconfig.json")
    with ZipFile(io.BytesIO(archive)) as files:
        files.extractall(root)
    subprocess.run(["node","node_modules/typescript/bin/tsc","-p",str(root)],check=True)
    for session in ["cli-1","flowchart"]:
        for main,args in [(root/"dist/main.js",[]),(Path("dist/main.js").resolve(),["--base"]),
                          (Path("dist/main.js").resolve(),["--config",str((fixtures/"base.json").resolve())])]:
            with TemporaryDirectory() as cwd:
                Path(cwd,"other.svg").write_bytes((fixtures/"other.svg").read_bytes())
                result = subprocess.run(["node",str(main),*args],cwd=cwd,check=True,
                    input=(fixtures/(session+".txt")).read_bytes(),capture_output=True)
                for channel in ("stdout","stderr"):
                    expected = (fixtures/(session+"."+channel+".txt")).read_bytes()
                    if getattr(result,channel) != expected:
                        raise RuntimeError(f"Mismatch: {session} {channel} {main} {args}")
        print(session,"final == A --base == B empty config")

for commit,allowed in [("420f98a","src/main.ts"),("7895954","plugins.config.json")]:
    parent = commit+"^"
    for path in ("src/domain","src/cli","src/host","src/plugins/stats","src/plugins/dir"):
        git("cat-file","-e",parent+":"+path)
        git("cat-file","-e",commit+":"+path)
    git("cat-file","-e",commit+":src/plugins/box")
    paths = git("diff","--name-only",parent,commit,"--","src","plugins.config.json",
                ":(exclude)src/plugins/box/**").decode().splitlines()
    if paths != [allowed]:
        raise RuntimeError(paths)
    print(commit,"only",allowed,"outside new plugin in runtime/config")
git("diff","--exit-code","420f98a","7895954","--","src/plugins/box")
