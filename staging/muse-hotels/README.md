# Muse szállásexport — feldolgozási útmutató Claude-nak

Ez a mappa a visitkoszeg.hu szállásadatbázisának bővítését tartalmazza, Phoenix (Muse) gyűjtéséből, 2026-12-15.

## Fájlok
- `hotels-export.json` — `new_hotels`: új szállásrekordok a `public/data/hotels.json` sémájában; `corrections`: meglévő rekordok javításai {id, name, field, current, proposed, source_url} formában; `run`: futásjelzés.
- `images/<fájlnév>.webp.b64` — az új szállások képei base64 szövegként (a GitHub connector csak szöveget tud pusholni). Dekódolás után a `public/images/` alá kerülnek az `image` mezőben szereplő fájlnévvel.

## Feldolgozás
1. Az új rekordokat emeld be a `public/data/hotels.json`-ba (id-k folytatják a számozást: 102–119).
2. A képeket dekódold és másold a `public/images/` alá.
3. A javításokat id alapján alkalmazd; a `source_url` mező mutatja a forrást.
4. A „bizonytalan" jelölésű tételeket (a rekord `notes` mezőjében) emberi ellenőrzés után emeld be.
5. A Blues Ryokan (17) és Blues Ryokan II. (47) duplikátum-gyanús — összevonás javasolt.

A forrásadatok és az ellenőrzési jelentés Phoenix munkamappájában vannak (fb-ellenorzes.md); kérdések esetén a felhasználón keresztül egyeztess.
