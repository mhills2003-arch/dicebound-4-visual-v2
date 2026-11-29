import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {bossTrialSeeds} from '../public/v2-maze-boss-trials.mjs';
import {bossArtwork} from '../public/v2-maze-glass.mjs';
import {freshState,ensurePlayer} from '../src/engine.mjs';
import {mazePublic,startGlassTrial,mazeAction} from '../src/maze-play.mjs';

const worker=readFileSync(new URL('../src/worker.mjs',import.meta.url),'utf8');
const menu=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
for(const trial of ['maze-queen',...Object.keys(bossTrialSeeds)]){
  test(trial+' opens its illustrated encounter and resumes the current round',()=>{
    const state=freshState();
    const player=ensurePlayer(state,'one','Player One');
    player.room='camp';
    startGlassTrial(state,player,trial);
    const id=trial==='maze-queen'?'mirror-queen':trial.slice(5);
    const run=mazePublic(state,'one').run;
    assert.equal(run.battle.bossState.id,id);
    for(const key of ['floor','boss','fixture','minion'])assert.ok(existsSync(bossArtwork(id)[key]),key);
    assert.ok(worker.includes("'"+trial+"'") && menu.includes('value="'+trial+'"'));
    mazeAction(state,'one',{type:'defend'});
    const saved=JSON.parse(JSON.stringify(state));
    startGlassTrial(saved,saved.players.one,trial);
    assert.deepEqual(mazePublic(saved,'one').run.battle,mazePublic(state,'one').run.battle);
    assert.ok(mazePublic(saved,'one').run.battle.warn?.tiles.length);
  });
}
