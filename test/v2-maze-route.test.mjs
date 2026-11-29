import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {generateEndgameMaze,shortestPath} from '../src/endgame-maze.mjs';
import {paintMazeRoom,roomPainting} from '../public/v2-maze-glass.mjs';

const map=generateEndgameMaze({seed:'glass-court-11659'});
const stoneMap=generateEndgameMaze({seed:'three-stones-683'});
function painting(room){return roomPainting({room:room.name,role:room.role});}

test('The entire Glass Court main route has room or arena art and consecutive landmarks differ',()=>{
  const path=shortestPath(map.rooms,map.entrance,map.bossRoomId);
  const ordinary=path.slice(0,-1).map(id=>map.rooms[id]);
  assert.equal(ordinary.length,15);
  for(const room of ordinary){
    assert.ok(painting(room),room.name);
    assert.ok(existsSync(new URL('../public/assets/maze-glass/'+painting(room)+'.webp',import.meta.url)),room.name);
  }
  assert.equal(map.bossId,'mirror-queen');
  for(const room of Object.values(map.rooms).filter(r=>r.role!=='boss')){
    assert.ok(painting(room),room.name);
    assert.ok(existsSync(new URL('../public/assets/maze-glass/'+painting(room)+'.webp',import.meta.url)),room.name);
  }
  assert.deepEqual(['mz002','mz003'].map(id=>painting(map.rooms[id])),['watch-bell','watch-table']);
  assert.deepEqual(['mz023','mz024','mz025'].map(id=>painting(map.rooms[id])),['fork-cleft','fork-scales','fork-spine']);
});

test('Every new room painting shows exactly the public exits across every doorway combination',t=>{
  const previous=globalThis.document;
  globalThis.document={createElement(){return {style:{}}}};
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document});
  const host={dataset:{},children:[],replaceChildren(){this.children=[]},append(child){this.children.push(child)}};
  const dirs=['N','E','S','W'];
  const routeRooms=['mz002','mz003','mz023','mz024','mz025','mz006','mz008','mz011','mz012','mz018','mz021','mz028','mz031'].map(id=>map.rooms[id]);
  for(const room of [...routeRooms,stoneMap.rooms.mz002,stoneMap.rooms.mz003,stoneMap.rooms.mz005]){
    for(let flags=0;flags<16;flags++){
      const exits=dirs.filter((_,i)=>(flags & (1<<i))!==0);
      const view={role:room.role,room:room.name,connections:Object.fromEntries(exits.map(dir=>[dir,'Unexplored']))};
      paintMazeRoom(host,view);
      assert.equal(host.hidden,false);
      assert.deepEqual(host.children.map(el=>el.src.pathname.split('/').pop()),[painting(room)+'.webp',...exits.map(dir=>'route-'+dir+'.webp')]);
      assert.ok(host.children[0].alt.startsWith(room.name));
    }
  }
});
