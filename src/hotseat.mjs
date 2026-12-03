import {freshState,ensureWorld,ensurePlayer,publicState,globalActivePlayer,tick} from './engine.mjs';
import {mazePublic,mazeTick,nextMazeDeadline} from './maze-play.mjs';
import {playCommand} from './play-command.mjs';

const seats=['one','two','three','four'];
export function localParty(count,storage,now=Date.now){
  if(!Number.isInteger(count)||count<1||count>4)throw new Error('Choose one to four players.');
  const key='dicebound-v2:party:'+count,ids=seats.slice(0,count);
  let saved=storage.getItem(key),game,viewer,paused=null;
  if(saved){
    const record=JSON.parse(saved);
    if(record.version!==1||!ids.every(id=>record.game?.players?.[id])||Object.keys(record.game.players).length!==count)
      throw new Error('This local save could not be opened.');
    game=record.game;ensureWorld(game);
    viewer=ids.includes(record.viewer)?record.viewer:ids[0];
    shiftClocks(now()-record.at);
  }else{
    game=freshState(now());ids.forEach((id,i)=>ensurePlayer(game,id,'Player '+(i+1)));
    viewer=ids[0];
  }
  function shiftClocks(ms){
    if(!Number.isFinite(ms)||ms<=0)return;
    if(game.turn.deadline)game.turn.deadline+=ms;
    for(const run of Object.values(game.mazeRuns||{}))
      for(const fight of Object.values(run.fights))
        if(fight.deadline&&fight.status==='active')fight.deadline+=ms;
  }
  function save(){
    if(storage.getItem(key)!==saved)throw new Error('This party changed in another tab. Reopen the party to continue.');
    const next=JSON.stringify({version:1,at:now(),viewer,game});
    storage.setItem(key,next);saved=next;
  }
  function transaction(change){
    const old=game,oldViewer=viewer;
    game=structuredClone(game);
    try{change();save();}catch(e){game=old;viewer=oldViewer;throw e;}
  }
  function handover(oldTurn,action){
    const current=globalActivePlayer(game);
    if(action==='maze-action'){
      const run=game.mazeRuns[game.players[viewer].mazeSlot];
      if(run){
        const room=run.positions[viewer],fight=run.fights[room];
        const order=ids.slice(ids.indexOf(viewer)+1).concat(ids.slice(0,ids.indexOf(viewer)));
        const next=order.find(id=>game.players[id].mazeSlot===run.slot&&run.positions[id]===room&&game.players[id].hp>0&&!fight?.actions[id]);
        if(next)viewer=next;
      }
    }else if(current&&(action==='end-turn'||(oldTurn===viewer&&oldTurn!==current&&!game.players[viewer].mazeSlot)))viewer=current;
  }
  save();
  return {
    get viewer(){return viewer},ids,
    view(){return {...publicState(game,viewer),maze:mazePublic(game,viewer)}},
    switchTo(id){if(!ids.includes(id))throw new Error('Unknown player');transaction(()=>{viewer=id;});},
    send(packet){
      if(paused!==null)throw new Error('Resume play first.');
      transaction(()=>{const old=globalActivePlayer(game);playCommand(game,viewer,packet);handover(old,packet.type);});
    },
    clock(){
      if(paused!==null)return false;
      const time=now(),old=globalActivePlayer(game);
      if(!(old&&game.turn.deadline<=time)&&nextMazeDeadline(game)>time)return false;
      transaction(()=>{tick(game,time);mazeTick(game,time);handover(old,'clock');});return true;
    },
    pause(){if(paused===null){save();paused=now();}},
    resume(){if(paused!==null){shiftClocks(now()-paused);paused=null;save();}}
  };
}
