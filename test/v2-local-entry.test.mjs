import test from 'node:test';
import assert from 'node:assert/strict';
import {localParty} from '../public/v2-local-rules.mjs';
function storage(){const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};}
for(const count of [1,2,3,4]){
 test('local '+count+'-player party can play a full round and reload',()=>{
  const disk=storage(),party=localParty(count,disk);
  for(const id of party.ids){
    assert.equal(party.viewer,id);
    party.send({type:'roll-move'});party.send({type:'end-turn'});
  }
  assert.equal(party.viewer,'one');assert.equal(party.view().turn.round,2);
  const reload=localParty(count,disk);
  assert.equal(reload.view().turn.round,2);
  if(count>1){
    assert.equal(reload.view().players.two.inventory,undefined);
    reload.switchTo('two');assert.ok(reload.view().players.two.inventory);
    assert.throws(()=>reload.send({type:'roll-move'}),/Waiting/);
  }
 });
}
test('handover pauses the clock and each party size keeps a separate save',()=>{
 let time=Date.now();const disk=storage(),party=localParty(2,disk,()=>time);
 party.send({type:'roll-move'});party.send({type:'end-turn'});party.pause();time+=300000;
 assert.equal(party.clock(),false);party.resume();assert.equal(party.clock(),false);
 assert.equal(localParty(1,disk).viewer,'one');assert.equal(localParty(2,disk).viewer,'two');
});
