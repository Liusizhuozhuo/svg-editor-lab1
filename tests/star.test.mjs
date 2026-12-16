import test from 'node:test';
import assert from 'node:assert/strict';
import star from '../dist/plugins/tree-star/index.js';
import { Host } from '../dist/host/Host.js';
import { mkdtempSync,rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

function session(){
  const host=new Host();
  star.activate({register:(_,key,value)=>host.labels.set(key,value)});
  const cli=host.application();
  return line=>cli.executeLine(line);
}

test('star tracks content against each session checkpoint, including undo and redo',t=>{
  const dir=mkdtempSync(join(tmpdir(),'star-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const run=session(),other=session(),path=join(dir,'x.svg');
  run('init');assert.equal(run('tree'),'svg (800x600)');
  run('create g parent');run('create rect r 1 2 3 4 in parent');run('create g sibling');
  assert.equal(run('tree').match(/\*$/gm).length,4);
  run(`save "${path}"`);const saved=run('tree');assert.doesNotMatch(saved,/\*/);
  run('set r fill red');const edited=run('tree');
  assert.equal(edited.match(/\*$/gm).length,3);assert.doesNotMatch(edited,/sibling \*/);
  assert.match(run('tree parent'),/^g#parent \*/);
  other('init');assert.equal(run('tree'),edited);
  assert.throws(()=>run(`save "${join(dir,'absent','x.svg')}"`),/cannot write/);
  assert.equal(run('tree'),edited);
  run('undo');assert.equal(run('tree'),saved);run('redo');assert.equal(run('tree'),edited);
  run(`read "${path}"`);assert.equal(run('tree'),saved);
  run('front parent');assert.match(run('tree'),/^svg .* \*/);run('undo');
  run('delete r');assert.match(run('tree'),/parent \*/);run('undo');
  run('canvas 10 10');assert.match(run('tree'),/^svg \(10x10\) \*/);
});
