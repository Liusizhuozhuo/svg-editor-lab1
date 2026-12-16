import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync,readFileSync,writeFileSync,rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import box from '../dist/plugins/box/index.js';
import { Host } from '../dist/host/Host.js';
import { ShapeArguments } from '../dist/domain/ShapeArguments.js';

test('box provider and handler work with a registration double',()=>{
  const items={};
  box.activate({register:(kind,name,value)=>items[kind]=value});
  const b=items.shapes.create('n',new ShapeArguments([120,100,160,60,'开始']));
  assert.deepEqual(b.getChildren()[1].getAttributes(),{x:140,y:135,text:'开始'});
  assert.equal(items.attributes.handles(b,'label'),true);
  items.attributes.apply(b,'label','v2');assert.equal(b.getTitle(),'v2');
});
async function session(){
  const host=new Host();
  await host.registry.install({name:'box',contributes:{shapes:['box'],attributes:['box-attributes']}},box);
  const cli=host.application();cli.executeLine('init');
  return line=>cli.executeLine(line);
}
test('nested composites, structural invariants and single-step attribute history',async()=>{
  const run=await session();
  run('create g p');run('create box n1 120 100 160 60 "开始" in p');
  run('create box n2 0 0 10 10 inner in n1');
  for(const [command,pattern] of [['set n1 fill #f5a623',/rect#n1-rect .*fill=#f5a623/],
    ['set n1 label "处理数据 v2"',/text#n1-label .*"处理数据 v2"/],['move n1 10 10',/rect#n2-rect .*x=10 y=10/]]){
    const before=run('tree');run(command);const after=run('tree');assert.match(after,pattern);
    run('undo');assert.equal(run('tree'),before);run('redo');assert.equal(run('tree'),after);
  }
  const before=run('tree');
  for(const command of ['delete n1-rect','addto p n1-label','group broken n1-label n2','ungroup n1']){
    assert.throws(()=>run(command),/cannot detach required part|cannot ungroup composite/);
    assert.equal(run('tree'),before);
  }
  run('delete n1');assert.doesNotMatch(run('tree'),/n2/);run('undo');assert.equal(run('tree'),before);
  for(const id of ['x','x-rect','x-label']){
    run('create g '+id);const old=run('tree');
    assert.throws(()=>run('create box x 1 2 3 4 a'),/id already exists/);
    assert.equal(run('tree'),old);run('undo');
  }
});
test('round trip, uninstalled downgrade and invalid input preserve the session',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'svg-box-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const path=join(dir,'box.svg'),run=await session();
  run('create box n 1 2 3 4 "A & B"');run(`save "${path}"`);
  const xml=readFileSync(path,'utf8');assert.match(xml,/<g id="n" data-kind="box"/);
  run(`read "${path}"`);run('set n label restored');
  const base=new Host().application();base.executeLine(`read "${path}"`);
  assert.match(base.executeLine('tree'),/g#n/);
  assert.throws(()=>base.executeLine('set n label a'),/unknown attribute/);
  const old=run('tree');
  for(const invalid of [xml.replace(/<text.*<\/text>/,''),xml.replace(/<text.*<\/text>/,'<g id="n-label"/>'),
    xml.replace('n-label','n-rect')]){
    writeFileSync(path,invalid);assert.throws(()=>run(`read "${path}"`),/invalid box|id already exists/);
    assert.equal(run('tree'),old);
  }
  run('undo');assert.match(run('tree'),/A & B/);
});
