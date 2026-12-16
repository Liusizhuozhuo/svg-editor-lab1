import test from 'node:test';
import assert from 'node:assert/strict';
import { Host } from '../dist/host/Host.js';
import { CommandExecutor } from '../dist/application/CommandExecutor.js';
import stats from '../dist/plugins/stats/index.js';

test('stats counts only leaves in first-seen depth-first order without editing',async()=>{
  const host=new Host(),editor=new CommandExecutor(),cli=host.application(editor);
  const run=line=>cli.executeLine(line);
  assert.throws(()=>run('stats'),/unknown command: stats/);
  assert.doesNotMatch(run('help'),/^  stats$/m);
  await host.registry.install({name:'stats',contributes:{commands:['stats']}},stats);
  assert.match(run('help'),/^  stats$/m);
  assert.throws(()=>run('stats x'),/unexpected argument/);
  run('init');assert.equal(run('stats'),'(total 0, containers 0)');
  for(const line of ['create g p','create g q in p','create text t 1 2 hi in q',
    'create circle c 1 2 3','create text b 3 4 bye','delete t','undo'])run(line);
  const state=editor.getHistoryState();
  assert.equal(run('stats'),'text: 2  circle: 1  (total 3, containers 2)');
  assert.deepEqual(editor.getHistoryState(),state);
  run('redo');assert.equal(run('stats'),'circle: 1  text: 1  (total 2, containers 2)');
});
