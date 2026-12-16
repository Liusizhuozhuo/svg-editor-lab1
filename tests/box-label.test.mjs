import test from 'node:test';
import assert from 'node:assert/strict';
import plugin from '../dist/plugins/box-label/index.js';

test('box label needs only the public type, no provider or other decorator',()=>{
  let label;
  plugin.activate({register:(category,name,instance)=>{
    assert.equal(category,'decorators');assert.equal(name,'box-type-label');label=instance;
  }});
  assert.equal(label.label({}),'');
  assert.equal(label.label({},{getType:()=>'g'}),'');
  assert.equal(label.label({},{getType:()=>'box'}),'(box)');
});
