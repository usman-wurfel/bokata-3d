# Bo Kata! — Basant ka patang muqabla

Browser mein chalne wala 3D patang game: Lahore ki chhat, asli kaghaz jaisi patangein, pecha, dheel, khainch, tunka aur loot.
Bots, duel, 2 vs 2, 3 vs 3, Mela, 18 level ka Safar (6 boss), ek keyboard par 2 khilari, aur doston ke sath online kamra.

Khelo: https://bokata-3d.vercel.app

## Apne computer par chalana

    node build.js
    cd public && python3 -m http.server 8000

phir browser mein `http://localhost:8000` kholo. `node build.js` sirf `pictures/` ki zip files `public/` mein kholta hai, npm install ki zaroorat nahi.

## Kahan kya hai

- `public/js/game.js` — urna, dor, pecha, bots. Sab raftaar `AIR` mein hai.
- `public/js/ui.js` — buttons, camera, match ki screen. `front.js` — pehla page. `studio.js` — Tayyari. `more.js` — dukaan, Safar, missions.
- `public/js/kites.js` — har patang ka design (kaghaz, baans, patti, dum). `kite3d.js` — hawa mein kaghaz.
- `public/js/world.js` — aasman, shehr, chhat, roshni. `people.js` — log. `net.js` — online kamray. `audio.js` — awazein.
- `public/style.css` — poori look: rang aur font upar ki lines mein.
- `pictures/` — tayyar tasveerein: `kites-*.zip` patangein, `kite-light.zip` kaghaz par roshni (apni rangi hui patang ke liye), `roof-*.zip` har chhat ka aasman, shehr aur farsh, `people.zip` log.
- `tools/` — woh scripts jin se yeh tasveerein bani (Blender/Python aur Node). Patangein: `gen/kitegeo.js` (shakal), `gen/kitelight.py` (tana hua kaghaz aur roshni), `gen/tassel.py` (phumman), phir `mkkites.js`.

## Credits

- Logon ke jism: MakeHuman (CC0). Aasman: Poly Haven / HDRI Haven (CC0), `aframe-enviropacks` ke zariye.
- Fonts: Anek Latin, Shrikhand, Noto Nastaliq Urdu (SIL Open Font License).
- three.js (MIT), PeerJS (MIT).
