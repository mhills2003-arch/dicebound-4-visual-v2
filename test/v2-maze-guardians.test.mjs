import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {ensurePlayer,freshState} from '../src/engine.mjs';
import {startGlassTrial,mazePublic,mazeTravel} from '../src/maze-play.mjs';
import {paintGuardians} from '../public/v2-maze-guardians.mjs';

class Element{
  children=[];style={};dataset={};
  append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node)}}
  remove(){this.parent.children=this.parent.children.filter(node=>node!==this)}
  querySelector(){return this.children.find(node=>node.className==='maze-guardians')}
  setAttribute(key,value){this[key]=value}
  get lastElementChild(){return this.children.at(-1)}
  addEventListener(event,listener){this[event]=listener}
}

test('The Watch shortcut enters the same fight as south from the Old Vault',()=>{
  function run(trial){
    const game=freshState(),p=ensurePlayer(game,'one','One');
    p.room='camp';
    startGlassTrial(game,p,trial);
    if(trial==='maze-entrance')mazeTravel(game,p.id,'S');
    return mazePublic(game,p.id).run;
  }
  const normal=run('maze-entrance'),shortcut=run('maze-watch');
  assert.equal(shortcut.room,'Watch Chamber 002');
  assert.deepEqual(shortcut.battle.enemies,normal.battle.enemies);
  assert.deepEqual(shortcut.connections,normal.connections);
});

test('On-floor attacks select the exact guardian ID and survive combat updates',t=>{
  const previous=globalThis.document;
  globalThis.document={createElement:()=>new Element()};
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document});
  const host=new Element(),sent=[];
  const view={room:'Watch Chamber 002',role:'ordinary',battle:{status:'active',enemies:[]}};
  function render(ready=true){paintGuardians(host,view,ready,message=>sent.push(message))}
  for(const [i,role] of ['normal','armoured','ghost','ninja','ranged','teleporter'].entries()){
    view.battle.enemies.push({id:'guardian-'+i,role,name:role+' D15',die:15,hp:53,maxHp:53});
  }
  render();
  const layer=host.children[0],second=layer.children[1];
  assert.equal(layer.children.length,6);
  for(const button of layer.children)assert.ok(existsSync(button.children[0].src));
  second.click();second.click();
  assert.deepEqual(sent,[{type:'maze-action',action:{type:'attack',target:'guardian-1'}}]);
  render(false);assert.ok(layer.children.every(b=>b.disabled));
  const left=second.style.left,top=second.style.top;
  view.battle.enemies[0].hp=0;view.battle.enemies[1].hp=18;
  render();assert.equal(layer.children[0],second);
  assert.equal(second.lastElementChild.value,18);
  assert.deepEqual([second.style.left,second.style.top],[left,top]);
  assert.equal(second.disabled,false);
  view.battle.status='cleared';render();assert.equal(host.children.length,0);
  view.battle.status='active';view.room='Uncharted Chamber 018';render();assert.equal(host.children.length,0);
});

test('Every illustrated ordinary or bonus room can place and target a full encounter',t=>{
  const previous=globalThis.document;
  globalThis.document={createElement:()=>new Element()};
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document});
  const roles=['normal','cloner','healer','ranged','teleporter','ninja'];
  for(const name of ['Old Vault 027','Lantern Court 010','Ash Gallery 015','Iron Arch 016',
      'Watch Chamber 002','Watch Chamber 003','Forked Hall 023','Forked Hall 024',
      'Forked Hall 025','Moonwell 006','Rune Passage 008','Hollow Crossing 011',
      'Echo Chamber 012','Collapsed Gallery 018','Broken Stair 031',
      'Stone Crossing 002','Salt Crypt 003','Forgotten Shrine 005']){
    const host=new Element(),sent=[];
    const view={room:name,role:'bonus',battle:{status:'active',enemies:roles.map((role,i)=>({
      id:name+'-'+i,role,name:role+' D20',die:20,hp:50,maxHp:50
    }))}};
    const render=()=>paintGuardians(host,view,true,message=>sent.push(message));
    render();
    const buttons=host.children[0].children;
    assert.equal(buttons.length,6,name);
    const places=new Set();
    for(const [i,b] of buttons.entries()){
      assert.ok(existsSync(b.children[0].src));
      places.add(b.style.left+','+b.style.top);
      b.click();
      assert.deepEqual(sent.at(-1),{type:'maze-action',action:{type:'attack',target:view.battle.enemies[i].id}});
      render();
    }
    assert.equal(places.size,6,name);
    view.role='boss';render();assert.equal(host.children.length,0);
  }
});
