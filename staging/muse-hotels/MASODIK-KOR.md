# Második kör — tisztázott szállások (2026-12-15)

A `hotels-export-2.json` a 6 függő tétel tisztázott rekordjait tartalmazza. Mind beemelhető.

- Hermina Apartman (103): igazolt kőszegi szállás (NTAK MA24094312), Hermina utca 29, +36 20 620 1834, coords pótolva.
- St. Donát Apartman (111): külön szállás, nem azonos a Várfallal (ugyanaz az épület, Várkör 58, másik üzemeltető).
- Várfal Apartman (120): ÚJ rekord, Várkör 58. fsz. 3, +36 30 914 3553. Képe még pótlandó (a szallas.hu blokkolta a letöltést; Phoenix pótolja).
- Blues Ryokan (17): összevonva — a 47-es (Blues Ryokan II.) törlendő, duplikátum. A 17-es rekord coords/értékelés frissítve. A `merges` mező tartalmazza a műveletet.
- Hanna 3 Apartman (115): Liszt Ferenc utca 4, coords pótolva.
- Boros Apartman (116): Űrhajósok utcája 13/B, coords pótolva. (A Boros Vendégház, Temető u. 14 külön szállás — későbbi kör jelöltje.)
- Sábi Prána Vendégház (110): Ciklámen tér 13, coords pótolva.
- Korzó Apartman (107): mindkét telefonszám hivatalos (saját kapcsolati oldal), mindkettő a rekordban.

Notes-szabály alkalmazva: a `notes` mezőben csak publikus, látogatóknak szóló infó van; a belső jegyzetek `_muse_notes` mezőben szerepelnek (nem publikálandó).
