import {doorRects} from './v2-maze-door-rects.mjs';

const art = new URL('./assets/maze-glass/',import.meta.url);
const rooms = {'Old Vault':'entry','Lantern Court':'court','Ash Gallery':'gallery','Iron Arch':'vault'};
// These room floors share the Lantern Court's registered masonry thresholds.
const routeRooms = {
  'Watch Chamber': ['watch-bell', 'watch-table'],
  'Forked Hall': ['fork-scales', 'fork-spine', 'fork-cleft'],
  'Moonwell': ['moonwell'],
  'Rune Passage': ['rune'],
  'Hollow Crossing': ['hollow'],
  'Echo Chamber': ['echo'],
  'Collapsed Gallery': ['collapse'],
  'Broken Stair': ['stair'],
  'Stone Crossing': ['stone'],
  'Salt Crypt': ['salt'],
  'Forgotten Shrine': ['shrine']
};
const landmarks = {
  'watch-bell':'a fallen bronze alarm bell in a sunken pit',
  'watch-table':'a curved stone watch table',
  'fork-scales':'a pair of ancient weighing platforms',
  'fork-spine':'a crescent of broken arch footings',
  'fork-cleft':'a forked island of fallen masonry',
  moonwell:'a moonlit well set into the paving',
  rune:'an eroded band of incised runes',
  hollow:'a stone bridge above a sunken aqueduct',
  echo:'three curved acoustic walls',
  collapse:'the fallen columns of a stone arcade',
  stair:'a broken spiral stair descending into darkness',
  stone:'a limestone crossroads set into dark slate',
  salt:'salt-crusted effigies carved into a burial bed',
  shrine:'a weathered votive figure above a cracked offering basin'
};
const dirs = {N:'north',E:'east',S:'south',W:'west'};

export function roomPainting(run){
  if(run.role==='boss')return null;
  const name=run.room.replace(/ \d+$/,'');
  if(Object.hasOwn(rooms,name))return rooms[name];
  if(!Object.hasOwn(routeRooms,name))return null;
  const variants=routeRooms[name];
  const number=Number(run.room.match(/\d+$/)?.[0] || 0);
  return variants[number % variants.length];
}
export function paintMazeRoom(host,run){
  const room=roomPainting(run);
  const exits=Object.keys(dirs).filter(dir=>Object.hasOwn(run.connections,dir));
  const view=room ? run.room+'-'+exits.join('') : '';
  if(host.dataset.view===view)return;
  host.dataset.view=view;
  host.hidden=!room;
  host.replaceChildren();
  if(!room)return;
  const floor=document.createElement('img');
  floor.src=new URL(room+'.webp',art);
  floor.alt=run.room+(landmarks[room]?' — '+landmarks[room]:'')+' with passages '+exits.map(dir=>dirs[dir]).join(', ');
  floor.className='maze-floor';
  host.append(floor);
  const originalPerimeter=Object.hasOwn(doorRects,room);
  const perimeter=originalPerimeter?room:'court';
  const doorArt=originalPerimeter?room:'route';
  for(const dir of exits){
    const [x,y,width,height]=doorRects[perimeter][dir];
    const door=document.createElement('img');
    door.className='maze-door';
    door.alt='';
    door.src=new URL(doorArt+'-'+dir+'.webp',art);
    Object.assign(door.style,{left:x+'%',top:y+'%',width:width+'%',height:height+'%'});
    host.append(door);
  }
}
let home;
export function showMazePanel(panel,active){
  if(active&&!home){
    home=document.createComment('Maze panel home');panel.before(home);
    document.body.append(panel);panel.classList.add('maze-expedition');
    panel.scrollTop=0;
  }else if(!active&&home){
    home.replaceWith(panel);home=null;panel.classList.remove('maze-expedition');
  }
}
const heartArt = new URL('../maze-bosses/',art);
const minions = {
  'iron-regent':'premium-diceworks/enemies/armoured12.webp',
  'cinder-wyrm':'premium-chaos/enemies/normal.png',
  'root-colossus':'premium-giantwood/d6-q3r1.png',
  'hourglass-warden':'premium-sunken/enemies/ghost.webp',
  'hollow-titan':'premium-sunken/enemies/teleporter.webp'
};
const queenArt={boss:new URL('queen.webp',art),fixture:new URL('mirror.webp',art),
  floor:new URL('heart.webp',art),minion:new URL('queen.webp',art),queen:true};
const bossPaintings = new Map([['mirror-queen',queenArt],
  ...Object.entries(minions).map(([id,path])=>[id,{
    boss:new URL(id+'.webp',heartArt),fixture:new URL(id+'-fixture.webp',heartArt),
    floor:new URL(id+'-floor.webp',heartArt),minion:new URL('../'+path,art)
  }])
]);
export function bossArtwork(id){return bossPaintings.get(id);}
export function paintMirrorTile(tile,{art:kit=queenArt,heroes,fixture,enemy,warn}){
  tile.replaceChildren();
  tile.setAttribute('aria-label',[tile.title,enemy?.name].filter(Boolean).join(' · '));
  if(fixture){
    const img=document.createElement('img');
    img.src=kit.fixture;img.alt='';img.className='mirror-fixture'+(fixture.used?' spent':'');
    tile.append(img);
  }
  if(enemy){
    const img=document.createElement('img');
    img.src=enemy.role==='boss'?kit.boss:kit.minion;img.alt='';
    img.className=enemy.role==='boss'?'queen-piece':kit.queen?'glass-decoy':'maze-minion';
    tile.append(img);
  }
  if(heroes.length){
    const hero=heroes[0];
    const figure=document.createElement('img');
    figure.className='maze-hero-figure';figure.alt='';
    figure.src=new URL(['one','three'].includes(hero.id)?'../gary.png':'../outlaw.png',art);
    tile.append(figure);
    const mark=document.createElement('span');mark.className='maze-hero';mark.textContent=heroes.map(p=>'P'+({one:1,two:2,three:3,four:4}[p.id]||'')).join('·');
    tile.append(mark);
  }
  if(warn){
    const mark=document.createElement('span');mark.className='beam-warning';mark.textContent='!';mark.setAttribute('aria-hidden','true');tile.append(mark);
  }
}
