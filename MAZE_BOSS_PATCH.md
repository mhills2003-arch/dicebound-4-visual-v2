# Dicebound V2 maze bosses

Apply this cumulative maze patch at the root of the existing Q15 version of dicebound-4-visual-v2. Merge public/, src/ and test/ into their existing folders. The archive includes the earlier maze rooms, guardian renderer and Mirror Queen encounter. It uses the existing game, campaign assets, Worker configuration and invitation codes.

## Playtest shortcuts

After deployment, open the V2 game with one of the following query strings, or pick the encounter in the room art test menu. Each shortcut uses a separate saved test world. Returning to the same shortcut resumes its saved test.

| Encounter | Query string | Interactive object |
| --- | --- | --- |
| Iron Regent | `?trial=maze-iron-regent` | Iron anchors |
| Cinder Wyrm | `?trial=maze-cinder-wyrm` | Cooling valves |
| Root Colossus | `?trial=maze-root-colossus` | Anchoring roots |
| Hourglass Warden | `?trial=maze-hourglass-warden` | Hourglass dial |
| Hollow Titan | `?trial=maze-hollow-titan` | Void regulators |
| Mirror Queen | `?trial=maze-queen` | Mirrors |

For the first Regent check, choose **Step N** from the starting square. Look for the striped warning lane, then click the **northwest iron anchor** beside the hero. The combat panel reports the weakness and how long it lasts. Players can also use the named arena-object buttons beneath the board.

Ordinary generated expeditions use the same illustrated arenas. The five new bosses use existing campaign artwork for their summons. Each board draws its pieces, used fixtures and warnings from the current encounter state.
