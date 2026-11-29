import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {ensurePlayer,freshState} from '../src/engine.mjs';
import {generateEndgameMaze,validateEndgameMaze} from '../src/endgame-maze.mjs';
import {startGlassTrial,mazeAction,mazeTravel,mazeSearch,mazePublic} from '../src/maze-play.mjs';
import {paintMazeRoom,roomPainting} from '../public/v2-maze-glass.mjs';

function enter(state,id,trial){
  const p=ensurePlayer(state,id,id);
  p.room='camp';
  startGlassTrial(state,p,trial);
  return p;
}
test('Glass Court expedition stays reproducible and an exhausted layout retries',()=>{
  const map=generateEndgameMaze({seed:'glass-court-11659'});
  assert.equal(map.roomCount,31);
  assert.equal(map.bossId,'mirror-queen');
  const retry=generateEndgameMaze({seed:'glass-court-10167'});
  assert.equal(retry.roomCount,45);
  assert.equal(validateEndgameMaze(retry),true);
});
test('The same room painting follows each live junction and search discovery',t=>{
  // The ordinary movement and search APIs determine which exits the renderer is given.
  const previous=globalThis.document;
  globalThis.document={createElement(){return {style:{}}}};
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document});
  const host={dataset:{},children:[],replaceChildren(){this.children=[]},append(child){this.children.push(child)}};
  const s=freshState();
  enter(s,'one','maze-lantern');
  function checkRoom(name,exits){
    const view=mazePublic(s,'one').run;
    assert.equal(view.room,name);
    paintMazeRoom(host,view);
    const images=host.children.map(img=>{assert(existsSync(img.src));return img.src.pathname.split('/').at(-1)});
    const paint=roomPainting(view);
    assert.deepEqual(images,[paint+'.webp',...exits.map(dir=>paint+'-'+dir+'.webp')]);
  }
  function clearRoom(){const run=s.mazeRuns[1];run.fights[run.positions.one].status='cleared'}
  checkRoom('Lantern Court 010',['N','E','W']);
  clearRoom();mazeTravel(s,'one','N');
  checkRoom('Ash Gallery 015',['E','S']);
  assert.throws(()=>mazeSearch(s,'one'),/guardians/);
  clearRoom();mazeSearch(s,'one');
  checkRoom('Ash Gallery 015',['E','S','W']);
  mazeTravel(s,'one','W');
  checkRoom('Iron Arch 016',['E']);
  if(s.mazeRuns[1].fights.mz016)clearRoom();
  mazeTravel(s,'one','E');mazeTravel(s,'one','E');
  checkRoom('Lantern Court 022',['N','W']);
});
test('Queen trial accepts a co-op arrival and reconnect without resetting the battle',()=>{
  const s=freshState();
  const hero=enter(s,'one','maze-queen');
  enter(s,'two','maze-queen');
  const view=()=>mazePublic(s,'one').run;
  assert.equal(view().boss.name,'The Mirror Queen');
  assert.equal(view().positions.two,view().roomId);
  assert.equal(view().battle.bossState.points.length,3);
  assert(!Object.hasOwn(view().battle.bossState,'trueMirror'));
  mazeAction(s,'one',{type:'defend'});
  mazeAction(s,'two',{type:'defend'});
  assert.deepEqual(view().battle.warn.tiles,[1,2,3,4,5].map(i=>({x:i,y:i})));
  const hp=hero.hp,round=view().battle.round;
  startGlassTrial(s,hero,'maze-queen');
  assert.equal(hero.hp,hp);
  assert.equal(view().battle.round,round);
});

test('The three-room trial follows the generated south, west and north route from camp',()=>{
  const s=freshState();
  enter(s,'one','maze-three-stones');
  const run=s.mazeRuns[1];
  assert.equal(run.map.roomCount,37);
  assert.equal(run.map.bossId,'hourglass-warden');
  assert.equal(mazePublic(s,'one').run.role,'entrance');
  for(const [dir,room,art] of [['S','Stone Crossing 002','stone'],['W','Salt Crypt 003','salt'],['N','Forgotten Shrine 005','shrine']]){
    mazeTravel(s,'one',dir);
    const view=mazePublic(s,'one').run;
    assert.equal(view.room,room);
    assert.equal(roomPainting(view),art);
    assert.ok(view.battle.enemies.length>0);
    run.fights[view.roomId].status='cleared';
  }
});
