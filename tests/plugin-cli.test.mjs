import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join,resolve } from 'node:path';
import { mkdtempSync,rmSync,writeFileSync } from 'node:fs';
import { Host } from '../dist/host/Host.js';
import { Loader } from '../dist/host/Loader.js';

test('code assembly also rolls back mismatches, skips disabled imports and forwards options',async()=>{
  const host=new Host(),errors=[],loader=new Loader(host.registry,e=>errors.push(e));
  const module='./src/plugins/stats';
  let calls=0;
  const load=async()=>({default:{activate(ctx,opts){
    ++calls;assert.deepEqual(opts,{unit:1});
    ctx.register('decorators','unexpected',{label:()=>'*'});
  }}});
  await loader.load([{module,load,enabled:false},{module,load,options:{unit:1}}],resolve('plugins.config.json'));
  assert.equal(calls,1);assert.equal(host.labels.size,0);
  assert.match(errors[0],/^error: plugin manifest mismatch/);
});

test('CLI continues after invalid config and independently disables optional commands',t=>{
  const cwd=mkdtempSync(join(tmpdir(),'svg-cfg-'));
  t.after(()=>rmSync(cwd,{recursive:true,force:true}));
  const run=(config,input)=>{
    writeFileSync(join(cwd,'plugins.json'),config);
    const result=spawnSync(process.execPath,[resolve('dist/main.js'),'--config','plugins.json'],{cwd,input,encoding:'utf8'});
    assert.equal(result.status,0);return result;
  };
  const invalid=run('{','stats\ndir\ninit\ntree');
  assert.equal(invalid.stderr,'error: invalid plugin config\nerror: unknown command: stats\nerror: unknown command: dir\n');
  assert.match(invalid.stdout,/svg \(800x600\)/);
  for(const name of ['stats','dir']){
    const plugins=['stats','dir'].map(key=>({module:resolve('src/plugins',key),enabled:key===name}));
    const result=run(JSON.stringify({plugins}),'init\nstats\ndir\nhelp');
    const absent=name==='stats'?'dir':'stats';
    assert.equal(result.stderr,`error: unknown command: ${absent}\n`);
    assert.match(result.stdout,new RegExp('^  '+name+'$','m'));
    assert.doesNotMatch(result.stdout,new RegExp('^  '+absent+'$','m'));
  }
});

test('both assemblies count nested box leaves and clear stars on save and undo',t=>{
  const cwd=mkdtempSync(join(tmpdir(),'svg-integration-'));
  t.after(()=>rmSync(cwd,{recursive:true,force:true}));
  const input=['init','create box a 0 0 20 20 caption','create box b 1 1 2 2 inner in a',
    'stats','save test.svg','set a label edited','tree','undo','tree','redo','tree'].join('\n');
  const run=args=>spawnSync(process.execPath,[resolve('dist/main.js'),...args],{cwd,input,encoding:'utf8'});
  const a=run([]);rmSync(join(cwd,'test.svg'));
  const b=run(['--config',resolve('plugins.config.json')]);
  assert.equal(a.status,0);assert.equal(b.status,0);assert.equal(a.stderr+b.stderr,'');
  assert.equal(a.stdout,b.stdout);
  assert.match(a.stdout,/rect: 2  text: 2  \(total 4, containers 2\)/);
  assert.equal(a.stdout.match(/g#a \(box\) \*/g).length,2);
  assert.equal(a.stdout.match(/g#a \(box\)$/gm).length,1);
});
