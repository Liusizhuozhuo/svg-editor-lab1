import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join,resolve } from 'node:path';
import { mkdtempSync,rmSync,readFileSync,writeFileSync,mkdirSync,copyFileSync } from 'node:fs';

const fixture=file=>resolve('doc/transcript',file);
function replay(t,name,base=false){
  const cwd=mkdtempSync(join(tmpdir(),'svg-ab-'));
  t.after(()=>rmSync(cwd,{recursive:true,force:true}));
  mkdirSync(join(cwd,'docs'));writeFileSync(join(cwd,'.hidden'),'');
  const input=readFileSync(fixture(name+'.txt'));
  copyFileSync(fixture('other.svg'),join(cwd,'other.svg'));
  function run(args){
    const result=spawnSync(process.execPath,[resolve('dist/main.js'),...args],{cwd,input});
    assert.equal(result.status,0);
    return result;
  }
  const a=run(base?['--base']:[]);
  for(const path of ['demo.svg','flowchart.svg','flowchart-box.svg']){
    rmSync(join(cwd,path),{force:true});
  }
  const b=run(['--config',base?fixture('base.json'):resolve('plugins.config.json')]);
  for(const stream of ['stdout','stderr']){
    assert.deepEqual(a[stream],b[stream]);
    assert.deepEqual(a[stream],readFileSync(fixture(name+'.'+stream+'.txt')));
  }
}
for(const name of ['cli-1','flowchart','commands','box']){
  test('byte-identical assembly: '+name,t=>replay(t,name,['cli-1','flowchart'].includes(name)));
}
