import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Host } from '../dist/host/Host.js';
import { CommandExecutor } from '../dist/application/CommandExecutor.js';
import { DirectoryCommand } from '../dist/plugins/dir/DirectoryCommand.js';
import { NodeDirectory } from '../dist/plugins/dir/NodeDirectory.js';

const expected='[DIR]  A\n[DIR]  b\n[FILE]  .hidden\n[FILE]  z';
test('dir uses a directory port, preserves history on success and failure',()=>{
  const host=new Host(),editor=new CommandExecutor(),cli=host.application(editor);
  const run=line=>cli.executeLine(line);
  assert.throws(()=>run('dir'),/unknown command: dir/);
  assert.doesNotMatch(run('help'),/^  dir$/m);
  let items=[];
  host.registry.commands.set('dir',new DirectoryCommand({current:()=>'/fake',entries:path=>{
    assert.equal(path,'/fake');if(!items)throw Error('denied');return items;
  }}));
  assert.match(run('help'),/^  dir$/m);
  assert.equal(run('dir'),'(empty directory)');
  assert.throws(()=>run('dir x'),/unexpected argument/);
  items=['z','b','..','A','.hidden','.'].map(name=>({name,directory:['A','b'].includes(name)}));
  assert.equal(run('dir'),expected);items.reverse();assert.equal(run('dir'),expected);
  for(const line of ['init','create g a','create g b','undo'])run(line);
  const tree=run('tree'),state=editor.getHistoryState(),cwd=process.cwd();
  assert.equal(run('dir'),expected);
  items=null;assert.throws(()=>run('dir'),/cannot read directory: \/fake/);
  assert.equal(run('tree'),tree);assert.deepEqual(editor.getHistoryState(),state);
  assert.equal(process.cwd(),cwd);run('redo');assert.match(run('tree'),/g#b/);
});

test('NodeDirectory lists immediate entries of a temporary cwd',t=>{
  const cwd=process.cwd(),dir=mkdtempSync(join(tmpdir(),'svg-dir-'));
  t.after(()=>{process.chdir(cwd);rmSync(dir,{recursive:true,force:true})});
  process.chdir(dir);
  const host=new Host();
  host.registry.commands.set('dir',new DirectoryCommand(new NodeDirectory()));
  const cli=host.application();
  assert.equal(cli.executeLine('dir'),'(empty directory)');
  mkdirSync('A');mkdirSync('b');writeFileSync('A/inner','');
  writeFileSync('.hidden','');writeFileSync('z','');
  assert.equal(cli.executeLine('dir'),expected);
  cli.executeLine('init');cli.executeLine('save A/x.svg');cli.executeLine('read A/x.svg');
  assert.equal(cli.executeLine('dir'),expected);
});
