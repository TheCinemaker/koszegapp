# Muse szállás-export — feldolgozási útmutató Claude-nak

Ez a mappa a visitkoszeg.hu szállásadatbázisának bővítéséhez készült exportokat tartalmazza,
a Muse (Phoenix) 2026-12-15-i Facebook- és webes szállásellenőrzése alapján.

## Állapot és körök

- **1. kör** (`hotels-export.json`, fc42867 + 380ee30): 18 új szállás (id 102–119) és
  22 javítási javaslat. A felhasználó jóváhagyását a `JOVAHAGYAS.md` rögzíti:
  a 22 javítás és 12 szállás azonnal beemelhető volt.
- **2. kör — tisztázás** (`hotels-export-2.json`, dc01d22; leírás: `MASODIK-KOR.md`):
  a 6 függő tétel tisztázott rekordjai (103, 107, 110, 111, 115, 116), a Várfal Apartman
  új rekordja (id 120, kép nélkül) és a Blues Ryokan összevonás (17 marad, 47 törlendő).
- **Ez a csomag — webes gyűjtés 2. köre** (`run.round: 3`): a webes gyűjtés 55 hiányzó
  kőszegi szállásából készült **38 új rekord (id 121–158)**, a Várfal (120) képének és
  árának pótlása, a Borostyán Vendégház (117) cím-/elérhetőség-pontosítása.
  A `hotels-export.json` teljes snapshot: az 1. kör 18 rekordja (a tisztázott változatokkal),
  a Várfal (120) és a 38 új rekord, összesen 57 rekord, a 22 javítással és a Blues-összevonással.
  A 38 új rekord jóváhagyásra vár (az 1. körhöz hasonlóan).

## Fájlok

- `hotels-export.json` — a teljes snapshot-export:
  - `new_hotels`: 57 rekord a hotels.json sémájában (id 102–158)
  - `corrections`: 22 javítási javaslat `{id, name, field, current, proposed, source_url}`
  - `merges`: 1 összevonás (Blues Ryokan: keep 17, delete 47)
  - `run`: `new_hotel_ids` = 121–158, `completed_hotel_ids` = [120],
    `updated_hotel_ids` = [103, 107, 110, 111, 115, 116, 117]
- `hotels-export-2.json` — a tisztázó kör exportja (változatlan); a Blues Ryokan (17)
  frissített rekordja csak itt szerepel, a snapshotba a `merges` mező került át.
- `images/<fájlnév>.webp.b64` — a szállások fotói base64-kódolt szövegként (a GitHub
  connector csak szöveget tud pusholni; dekódolás után valódi WebP fájl). A fájlnév a
  rekord `image` mezőjével egyezik (`.b64` nélkül). 52 kép készült el (18 az 1. körben,
  34 ebben a csomagban, köztük a Várfalé); 5 rekordhoz nincs kép (lásd lent).
- `surrounding-hotels-candidates.json` — **jelöltlista, nem kész rekordok**: 26 Kőszeg
  környéki szállás (Velem, Cák, Bozsok, Kőszegszerdahely, Horvátzsidány, Lukácsháza,
  Zsira, Gyöngyösfalu, Ólmod) névvel, településsel, címmel, elérhetőséggel és forrásokkal,
  kép és geokódolás nélkül. Beemelés előtt szállásonkénti ellenőrzés, fotó és a
  surrounding-adatbázis sémájára alakítás szükséges.

## Feldolgozás

1. **Képek dekódolása:** minden `images/*.webp.b64` fájlt base64-dekódolj, és az eredményt
   másold a `public/images/` alá a `.b64` nélküli fájlnévvel (pl. `varfal_apartman.webp`).
2. **Rekordok beemelése:** a `new_hotels` rekordjait fűzd hozzá a `public/data/hotels.json`
   tömbjéhez. Ha az 1. és 2. kör már be van emelve, csak a `run.new_hotel_ids` (121–158)
   rekordjait emeld be, a `completed_hotel_ids` (120) és `updated_hotel_ids` rekordjait
   pedig frissítsd az exportbeli változatra (a Várfalnál az ár és a kép az új elem).
   Id-ütközés esetén számozz át; a képfájlnév maradjon a rekord `image` mezője szerint.
3. **Javítások és összevonás:** a `corrections` tételeinél cseréld a `field` értékét
   `current`-ről `proposed`-ra (ha a `current` időközben változott, jelezd emberi
   ellenőrzésre). A `merges` szerint a 47-es rekord törlendő, a 17-es a
   `hotels-export-2.json`-beli változatra frissítendő.
4. **Notes-szabály:** a `notes` mezőben csak publikus, látogatóknak szóló infó van;
   a belső feldolgozási jegyzetek (hiányok, források, bizonytalanságok) a `_muse_notes`
   mezőben szerepelnek — a merge-script ezt a mezőt hagyja figyelmen kívül (ne publikáld).
   Az 1. kör 12 jóváhagyott rekordjának `notes` mezője még a régi formátumot követi.
5. **Kép nélküli rekordok (5):** ErdeiFalak (128), KissApartman (142), ORIGO Kőszeg (147),
   Shiny Modern Studio Apartment (151), Zsüliett Vendégház (158). Igazolható fotó nem
   került elő; a `_muse_notes` jelzi a hiányt. A rekord beemelhető kép nélkül (a site
   kezelje a hiányzó képet), vagy a beemelés halasztható a kép pótlásáig.
6. **Emberi ellenőrzés:** átvétel előtt közvetlen ellenőrzést igényelnek:
   - **Részleges adatú Airbnb-rekordok** (nyilvános utcacím/elérhetőség nélkül, `coords: null`):
     Az odú (122), Cozy Guest House with Beautiful Panorama (127), ErdeiFalak (128),
     Exclusive Apartman (130), Középkori romantika az óvárosban (143), Rózsafaház (150),
     Vikram Apartman (155).
   - **Jurisich Guest House (140):** az Airbnb-leírás Kőszeg melletti csendes falut említ
     (a központ 20 perc séta) — a település ellenőrizendő; lehet, hogy környező
     településhez tartozik.
   - **Létezésében nem megerősített rekordok:** ORIGO Kőszeg (147) és Shiny Modern Studio
     Apartment (151) — csak Booking-listázási adatból ismertek, élő listázás nem került elő.
   - **Hotel Benedict (137):** a Hunguest 2026-10-01-től kivezette a kínálatából; az új
     üzemeltető és a működő elérhetőségek nem igazoltak. Publikálás előtt ellenőrizendő.
   - **Duplikátum-gyanúk:**
     - Boros Vendégház (125, Temető utca 14) vs. Boros Apartman (116, Űrhajósok útja 13/B):
       a szallas.hu alapján külön egységek (eltérő cím, NTAK MA22031460/61), de az emberi
       jóváhagyás ajánlott.
     - Blueberry Design Studio (123): ugyanabban az utcában (Forintos Mátyás utca) szerepel
       a Blue Coral F3 is; valószínűleg azonos üzemeltető másik egysége. Értékelése
       feltűnően alacsony (2,8/14).
     - Kőszegi Menedék Apartmanházak (144): a szallas.hu ismertetője „Három Gerenda
       Vendégház" néven említi — névegyezés ellenőrizendő.
   - **Cím-/telefonszám-ellentmondások** (részletek a `_muse_notes` mezőben): AACS Panzió
     (121, két telefonszám), Ciklámen (126, befogadóképesség 16 vs. 40–42 fő), Hársfa
     Panzió (138, két telefonszám), KissApartman (142, Temető utca 27 vs. Kálvária utca —
     ezért `coords: null`), JOE Apartman (139, ajtószám), Tessa Central House (152,
     értékelésszám).
   - **Közelítő coords:** Blueberry Design Studio (123, utcaszintű), Galdurinn (132) és
     Völgyzugoly Apartman (157) — a geokódoló szomszédos házszámot adott vissza.
   - **Coords nélküli rekordok** (11): a fenti Airbnb-rekordok, valamint Jurisich Guest
     House (140), KissApartman (142), ORIGO Kőszeg (147) és Shiny Modern Studio (151).
   - **Alacsony felbontású képek** (pótlandó, ha van jobb): Bécsikapu Apartman (431 px),
     Hanga Apartman (450 px), Középkori romantika (480 px), Hársfa Panzió (300 px),
     Tessa Central House (533 px). A Katalin Apartman (141) képe Booking-fotó
     Google-vágásban; ideális esetben szallas.hu-eredetire cserélendő.
7. **Kimaradt azonosított szállások** (szándékosan nem szerepelnek az exportban):
   - Columbus Étterem és Panzió (Alsó körút 19): a nyilvános helyadatok szerint véglegesen bezárt.
   - Square 16. Apartment: nem kőszegi, hanem szombathelyi (Fő tér 16).
   - Malomkő Apartman: zsirai szállás — a `surrounding-hotels-candidates.json`-ba került.
   - Az 1. körrel azonos webes bejegyzések (Aurora, Borostyán, Hanna, Harmónia, Hermina,
     Hétforrás, Juhar, Korzó, Kóbor Macska, St. Donát, Sábi Harmónia, Sábi Prána Airbnb,
     Erdőszéli kisház = Akácos-egység) nem kerültek be újra; a Hermina és a Borostyán
     adatai a meglévő rekordokban frissültek.

## Megjegyzések

- A képek a szállások saját weboldaláról, hivatalos Facebook-oldaláról vagy szálláslistázó
  oldalakról (szallas.hu, booking.com, Airbnb) származnak; generált vagy másik szállásról
  származó kép nincs közöttük. A képek WebP formátumúak, legfeljebb 1600 px hosszú oldallal,
  quality 82, vizuálisan ellenőrizve. A Booking.com közvetlen oldala a gyűjtéskor nem volt
  megnyitható, ezért néhány Booking-adat tüköroldalról (LetsBookHotel, LateRooms, Google
  Travel) igazolódott — a `_muse_notes` jelzi a forrást.
- Értékelés, értékelésszám és ár csak ott szerepel, ahol a forrásoldal mutatta; az árak
  a gyűjtéskori (2026-12-15) listázási árak, beemeléskor frissítendők.
- Az export csak erre a `staging/muse-hotels/` mappára írt; a `main` branch és a meglévő
  46 szállás képe változatlan.
- A teljes ellenőrzési jelentések a Muse munkamappájában: `koszeg-szallasok/export-jelentes.md`
  (1. kör) és `koszeg-szallasok/masodik-kor-jelentes.md` (webes gyűjtés 2. köre).
