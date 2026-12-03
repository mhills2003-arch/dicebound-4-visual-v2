# Dicebound V2 · Local and online play

Merge the contents of this ZIP into the root of the existing Q15 repository, dicebound-4-visual-v2, and commit. This cumulative patch includes the earlier maze rooms and six boss encounters. It uses the existing Worker bindings and P1–P4 invitation tokens.

After Cloudflare deployment, open the normal /dicebound-v2/ address.

**Play locally** — choose 1–4 players on the same device. Each party size has a separate campaign in this browser. Choose the same count to resume. The game prompts you to pass the device on turn changes. Switch player is also available for individual menus and maze decisions. Local play runs in the browser; the site supplies the game files and artwork.

**Play online** — each player enters their own existing invitation token in Player password. Everyone in the party enters the same game code (4–24 letters or digits, case insensitive). A new code opens a new adventure. Reuse the same code to return. ORIGINAL opens the existing shared V2 campaign. Trial links still open separate trial saves.

**Maintenance** — the ready-built local rules module is included. After future edits to campaign or maze rules, run node scripts/build-local.cjs with the project's normal dependencies installed and commit the regenerated public/v2-local-rules.mjs.
