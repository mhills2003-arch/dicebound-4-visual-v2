import {move,claimLoot,equipItem,unequipItem,bindEnchantment,usePotion,claimTrainingRack,enterQuest,replayQuest,rollMovement,voteFinishQuest,returnToCamp,buyFromShop,sellToShop,resumeQuest,submitSequentialAction,endTurn,assertGlobalTurn,claimQuestReward,selectClass} from './engine.mjs';
import {createMaze,joinMaze,leaveMaze,mazeTravel,mazeSearch,mazeClaim,mazeBonus,mazeAction,mazeRetreat,mazeReward,mazeVoteAbandon} from './maze-play.mjs';

export function playCommand(game,id,packet){
  if(game.players[id].mazeSlot&&!packet.type.startsWith('maze-'))throw new Error('Leave the Maze before using campaign actions');
  // All gameplay changes are gated by the same global turn owner.
  // Rolling must precede movements and tactical actions; inventory controls
  // remain available during downtime (but still respect combat rules).
  const inventoryPackets=['equip','unequip','bind-enchant','class-select'];
  if(!inventoryPackets.includes(packet.type)&&packet.type!=='end-turn'&&!packet.type.startsWith('maze-'))
    assertGlobalTurn(game,id);

  if(packet.type==='maze-create')return createMaze(game,id,packet.slot,crypto.randomUUID());
  if(packet.type==='maze-join')return joinMaze(game,id,packet.slot);
  if(packet.type==='maze-leave')return leaveMaze(game,id);
  if(packet.type==='maze-travel')return mazeTravel(game,id,packet.dir);
  if(packet.type==='maze-search')return mazeSearch(game,id);
  if(packet.type==='maze-claim')return mazeClaim(game,id,packet.slot);
  if(packet.type==='maze-bonus')return mazeBonus(game,id);
  if(packet.type==='maze-action')return mazeAction(game,id,packet.action);
  if(packet.type==='maze-retreat')return mazeRetreat(game,id);
  if(packet.type==='maze-reward')return mazeReward(game,id,packet.category);
  if(packet.type==='maze-abandon')return mazeVoteAbandon(game,id);
  if(packet.type==='move')return move(game,id,packet.dir);
  if(packet.type==='action'){if(packet.action?.type==='move')throw new Error('Use dice movement');return submitSequentialAction(game,id,packet.action);}
  if(packet.type==='claim')return claimLoot(game,id,packet.slot);
  if(packet.type==='claim-quest-reward')return claimQuestReward(game,id,packet.quest,packet.category);
  if(packet.type==='class-select')return selectClass(game,id,packet.klass);
  if(packet.type==='equip')return equipItem(game,id,packet.itemId,packet.slot||null);
  if(packet.type==='training-rack')return claimTrainingRack(game,id);
  if(packet.type==='enter-quest')return enterQuest(game,id,packet.quest);
  if(packet.type==='replay-quest')return replayQuest(game,id,packet.quest);
  if(packet.type==='roll-move')return rollMovement(game,id);
  if(packet.type==='end-turn')return endTurn(game,id);
  if(packet.type==='return-camp')return returnToCamp(game,id);
  if(packet.type==='finish-quest')return voteFinishQuest(game,id);
  if(packet.type==='shop-buy')return buyFromShop(game,id,packet.sku);
  if(packet.type==='shop-sell')return sellToShop(game,id,packet.kind,packet.itemId);
  if(packet.type==='resume-quest')return resumeQuest(game,id);
  if(packet.type==='unequip')return unequipItem(game,id,packet.slot);
  if(packet.type==='bind-enchant')return bindEnchantment(game,id,packet.enchantId,packet.itemId);
  if(packet.type==='potion')return game.rooms[game.players[id].room].battle.status==='active' ? submitSequentialAction(game,id,{type:'potion',target:packet.target||id}) : usePotion(game,id,packet.target);
  throw new Error('Unknown command');
}
