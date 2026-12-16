import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { Host } from '../dist/host/Host.js';
import { Loader } from '../dist/host/Loader.js';
import { CommandExecutor } from '../dist/application/CommandExecutor.js';

test('set rejects ambiguity and restores a partially changed subtree and both stacks',()=>{
  const host=new Host(), editor=new CommandExecutor(), cli=host.application(editor);
  const run=line=>cli.executeLine(line);
  for(const command of ['init','create g p','create rect a 1 2 3 4 in p','create text b 0 0 old in p',
    'set a fill blue','undo']) run(command);
  const before=run('tree'), state=editor.getHistoryState();
  const handler={handles:(s,key)=>s.getType()==='g'&&key==='fill',apply(s,k,v){
    const [a,b]=s.getChildren();
    a.setAttribute(k,v); b.setAttribute('text',v);
    throw Error('partial');
  }};
  host.handlers.set('first',handler);
  assert.throws(()=>run('set p fill red'),/partial/);
  host.handlers.set('second',handler);
  assert.throws(()=>run('set p fill red'),/ambiguous/);
  assert.equal(run('tree'),before);
  assert.deepEqual(editor.getHistoryState(),state);
  run('redo');assert.match(run('tree'),/fill=blue/);
  assert.throws(()=>run('set a label x'),/unknown attribute: label/);
  host.handlers.clear();
  host.handlers.set('both',{...handler,apply(s,k,v){
    const [a,b]=s.getChildren();a.setAttribute(k,v);b.setAttribute('text',v);
    return {updated:'pair changed',undone:'pair restored'};
  }});
  const old=run('tree');assert.equal(run('set p fill red'),'pair changed');const changed=run('tree');
  assert.match(changed,/fill=red/);assert.match(changed,/"red"/);
  assert.equal(run('undo'),'pair restored');assert.equal(run('tree'),old);run('redo');assert.equal(run('tree'),changed);
});

test('config validation, resolution, activation rollback and ordered continuation',async t=>{
  const root=mkdtempSync(join(tmpdir(),'svg-load-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const host=new Host(), errors=[], loader=new Loader(host.registry,s=>errors.push(s));
  const file=join(root,'config.json');
  const load=async data=>{writeFileSync(file,data);await loader.config(file)};
  for(const data of ['{','{}','{"plugins":[{"module":"bad"},null]}']) await load(data);
  assert.deepEqual(errors.splice(0),Array(3).fill('error: invalid plugin config'));
  const items=[{module:'skip',enabled:false},{module:'./missing'}];
  function fixture(name,source,contributes={},pkg=false){
    const dir=pkg?join(root,'node_modules',name):join(root,name);
    mkdirSync(dir,{recursive:true});
    writeFileSync(join(dir,'package.json'),JSON.stringify({name,main:'index.mjs',contributes}));
    writeFileSync(join(dir,'index.mjs'),source);
    items.push({module:pkg?name:'./'+name,options:{suffix:name}});
  }
  const plugin=body=>`export default {activate(c,o){const add=n=>c.register('decorators',n,{label:()=>o.suffix});${body}}}`;
  fixture('none','export const x=0');
  fixture('broken','import "./absent.mjs"');
  fixture('good',plugin("add('x')"),{decorators:['x']});
  fixture('wrong',plugin("add('y')"),{attributes:['y']});
  fixture('throwing',plugin("add('y');throw Error('oops')"));
  fixture('dup',plugin("add('y');add('x')"));
  fixture('last',plugin("add('y')"),{decorators:['y']},true);
  await load(JSON.stringify({plugins:items}));
  assert.match(errors[2],/^error: plugin failed to activate: broken /);
  errors.splice(2,1);
  assert.deepEqual(errors,[
    'error: plugin not found: ./missing','error: plugin has no default export: ./none',
    'error: plugin manifest mismatch: wrong (declared: attributes/y, registered: decorators/y)',
    'error: plugin failed to activate: throwing (oops)','error: duplicate registration: decorators/x']);
  const cli=host.application();cli.executeLine('init');
  assert.equal(cli.executeLine('tree'),'svg (800x600) good last');
});
