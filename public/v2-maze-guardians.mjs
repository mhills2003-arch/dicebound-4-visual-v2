import {roomPainting} from './v2-maze-glass.mjs';

const campaign = new URL('./assets/',import.meta.url);
const roles = new Set(['normal','armoured','ghost','ninja','ranged','teleporter','healer']);
// Each pair is a foot position on the painted floor, in percentages.
// Use the original encounter order so surviving guardians keep their places.
const pavingByPainting = {
  'hollow': [[49,52], [82,26], [19,20], [17,79], [72,85], [85,68]],
  'echo': [[49,53], [21,33], [82,32], [15,80], [86,80], [49,76]],
  'collapse': [[26,40], [72,76], [41,24], [58,84], [16,56], [33,89]],
  'stair': [[82,62], [18,44], [75,28], [21,75], [67,86], [35,20]],
  'stone': [[72,53], [30,53], [70,26], [30,78], [73,81], [32,28]],
  'salt': [[75,51], [27,70], [71,23], [21,43], [59,82], [82,78]],
  'shrine': [[61,54], [27,78], [72,29], [50,82], [83,69], [15,43]],
  'entry': [[36,37], [65,68], [64,35], [37,71], [15,57], [86,57]],
  'court': [[69,58], [32,50], [69,30], [29,76], [56,77], [34,25]],
  'gallery': [[69,56], [32,57], [76,34], [25,33], [53,67], [38,40]],
  'vault': [[73,58], [27,55], [37,28], [65,79], [64,30], [36,80]],
  'watch-bell': [[84,73], [17,71], [68,90], [32,90], [83,27], [17,27]],
  'watch-table': [[53,54], [83,83], [20,88], [68,18], [29,19], [12,35]],
  'fork-cleft': [[72,69], [28,72], [52,27], [76,86], [19,48], [33,89]],
  'fork-scales': [[32,85], [71,86], [67,22], [26,23], [87,33], [12,76]],
  'fork-spine': [[51,66], [30,77], [66,82], [77,27], [20,27], [36,88]],
  'moonwell': [[68,52], [29,77], [71,75], [81,30], [43,83], [20,35]],
  'rune': [[61,40], [34,55], [73,28], [23,81], [84,86], [59,20]],
};

function spriteFor(role){
  const path = role === 'cloner' ? 'premium-citadel/enemies/cloner.webp'
    : 'premium-sunken/enemies/'+(roles.has(role)?role:'normal')+'.webp';
  return new URL(path,campaign);
}

export function paintGuardians(host,run,ready,send){
  let layer = host.querySelector('.maze-guardians');
  const paving=pavingByPainting[roomPainting(run)];
  if(!paving||run.battle?.status!=='active'){
    layer?.remove();
    return;
  }
  if(!layer){
    layer=document.createElement('div');
    layer.className='maze-guardians';
    host.append(layer);
  }
  const existing = new Map(Array.from(layer.children,button=>[button.dataset.enemy,button]));
  for(const [index,enemy] of run.battle.enemies.entries()){
    if(enemy.hp<=0)continue;
    let button=existing.get(enemy.id);
    existing.delete(enemy.id);
    if(!button){
      button=document.createElement('button');
      button.type='button';
      button.className='maze-guardian';
      button.dataset.enemy=enemy.id;
      const image=document.createElement('img');
      image.alt='';
      image.src=spriteFor(enemy.role);
      const die=document.createElement('span');
      die.className='guardian-die';
      die.textContent='D'+enemy.die;
      const health=document.createElement('progress');
      health.setAttribute('aria-hidden','true');
      button.append(image,die,health);
      button.addEventListener('click',()=>{
        if(button.disabled)return;
        for(const other of layer.children)other.disabled=true;
        send({type:'maze-action',action:{type:'attack',target:enemy.id}});
      });
      layer.append(button);
    }
    const [left,top]=paving[index];
    button.style.left=left+'%';
    button.style.top=top+'%';
    button.disabled=!ready;
    button.title='Attack '+enemy.name+' · HP '+enemy.hp+'/'+enemy.maxHp;
    button.setAttribute('aria-label',button.title);
    const health=button.lastElementChild;
    health.max=enemy.maxHp;
    health.value=enemy.hp;
  }
  for(const button of existing.values())button.remove();
}
