import {localParty} from './v2-local-rules.mjs';

export async function startHotseat({publish,onReady,onError}){
  const count=Number(new URL(location.href).searchParams.get('players'));
  const exit=()=>location.assign('../?mode=local');
  if(!Number.isInteger(count)||count<1||count>4){exit();return;}
  const modal=document.createElement('dialog');
  modal.className='hotseat-dialog';document.body.append(modal);
  modal.addEventListener('cancel',e=>e.preventDefault());
  function show(title,choices){
    const h=document.createElement('h2');h.textContent=title;modal.replaceChildren(h);
    for(const [label,fn] of choices){
      const b=document.createElement('button');b.textContent=label;b.type='button';
      b.addEventListener('click',fn);modal.append(b);
    }
    if(!modal.open)modal.showModal();
    modal.querySelector('button').focus();
  }
  function fail(e){show(e.message||'The local game could not be saved.',[['Return to player selection',exit]]);}
  async function open(lock){
    if(!lock){show('This party is open in another tab.',[['Return to player selection',exit]]);return;}
    try{
      const party=localParty(count,localStorage);
      const seatName=id=>'Player '+(party.ids.indexOf(id)+1);
      const update=()=>publish(party.view());
      function resume(){modal.close();party.resume();update();}
      function handover(){party.pause();show('Pass to '+seatName(party.viewer),[['Start my turn',resume]]);}
      function after(previous){if(previous!==party.viewer&&count>1)handover();else update();}
      function send(packet){
        if(modal.open)return;
        const previous=party.viewer;
        try{party.send(packet);after(previous);}
        catch(e){if(e.name==='QuotaExceededError'||e.name==='SecurityError')fail(e);else onError(e.message);}
      }
      function choosePlayer(){
        party.pause();
        show('Who is playing?',party.ids.map(id=>[seatName(id),()=>{party.switchTo(id);resume();}]).concat([['Return to menu',exit]]));
      }
      const control=document.createElement('button');
      control.id='localPartyButton';control.type='button';control.className='chat-launcher';
      control.textContent=count>1?'Switch player':'Local menu';control.onclick=choosePlayer;document.body.append(control);
      document.addEventListener('visibilitychange',()=>{if(document.hidden)party.pause();else if(!modal.open)party.resume();});
      window.addEventListener('pagehide',()=>party.pause());
      window.addEventListener('pageshow',e=>{if(e.persisted){location.reload();return;}if(!document.hidden&&!modal.open)party.resume();});
      const timer=setInterval(()=>{
        if(document.hidden||modal.open)return;
        try{const previous=party.viewer;if(party.clock())after(previous);}
        catch(e){clearInterval(timer);fail(e);}
      },500);
      onReady(send);update();if(count>1)handover();
      if(navigator.locks)await new Promise(resolve=>window.addEventListener('pagehide',resolve,{once:true}));
    }catch(e){fail(e);}
  }
  if(navigator.locks)await navigator.locks.request('dicebound-v2:party:'+count,{ifAvailable:true},open);
  else await open(true);
}
