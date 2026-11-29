// Fixed seeds enter genuine generated encounters through the normal travel action.
export const bossTrialSeeds = Object.freeze({
  'maze-iron-regent': 'heart-playtest-5',
  'maze-cinder-wyrm': 'heart-playtest-2',
  'maze-root-colossus': 'heart-playtest-3',
  'maze-hourglass-warden': 'heart-playtest-9',
  'maze-hollow-titan': 'heart-playtest-4'
});
export const mazeTrials = Object.freeze([
  'maze-entrance', 'maze-watch', 'maze-lantern', 'maze-crossing', 'maze-queen', 'maze-three-stones',
  ...Object.keys(bossTrialSeeds)
]);
