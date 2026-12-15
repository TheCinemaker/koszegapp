export const INITIAL_EVIDENCE = [
  {
    id: 'ev-01',
    title: 'Viaszpecsétes Várőrségi Parancs (1532/IV)',
    category: 'dokumentum',
    image: '/images/quest/wax_envelope.webp',
    isRedHerring: false,
    codeFragment: '1532',
    branchId: 'military',
    foundAtLocationId: 'loc-var',
    season: null,
    summary:
      'Jurisics Miklós saját kezű viaszpecséttel lezárt parancsa az ostrom idejéből. A margón az évszám és egy hárombetűs eltolásos rejtjel szerepel.',
    documentText:
      'Én, Jurisics Miklós kőszegi várkapitány, az Úr 1532. esztendejében rendelem, hogy a külső gyűrű védelmének kulcsát csak az kapja meg, aki a kilencszögletű bástya felől érkező jelet megfejti. Kód: NXOFV.',
    linkedEvidenceIds: ['ev-02', 'ev-04']
  },
  {
    id: 'ev-02',
    title: 'Kilencszögletű Bástya Távolságmérő Vázlata',
    category: 'tárgy',
    image: '/images/zwinger_oregtorony.jpg',
    isRedHerring: false,
    codeFragment: '9',
    branchId: 'military',
    foundAtLocationId: 'loc-zwinger',
    season: null,
    summary:
      'Középkori kőfaragói sablon és háromszögelési feljegyzés a délnyugati várfalsarokról. Kiemeli a bástya kilenc oldalát.',
    documentText:
      'A délnyugati sarokbástya kilenc szöglete töri meg az ágyútüzet. Az őrjárat jelentése szerint a kilences számjegy jelöli a külső kapuhoz vezető útvonal második láncszemét.',
    linkedEvidenceIds: ['ev-01', 'ev-03']
  },
  {
    id: 'ev-03',
    title: 'Kaputoronyi Négyszáz Éves Emlékrajz',
    category: 'tárgy',
    image: '/images/hosok_tornya.jpg',
    isRedHerring: false,
    codeFragment: '400',
    branchId: 'military',
    foundAtLocationId: 'loc-hosok',
    season: null,
    summary:
      'Az 1932-es építési tervrajz másolata, amely összeköti az 1532-es ostromot az újkori kaputorony kőbe vésett emléktáblájával.',
    documentText:
      'Az egykori Alsó-kaputorony helyén emelt 27 méteres torony homlokzata hirdeti: 1532 és 1932 között pontosan 400 esztendő telt el. Ez a különbség a harmadik katonai kulcs.',
    linkedEvidenceIds: ['ev-02', 'ev-04']
  },
  {
    id: 'ev-04',
    title: 'Tábornokházi Hadinapló-kivonat (25 Nap)',
    category: 'dokumentum',
    image: '/images/tabornokhaz.jpg',
    isRedHerring: false,
    codeFragment: '25',
    branchId: 'military',
    foundAtLocationId: 'loc-tabornok',
    season: null,
    summary:
      'A 17. századi katonai parancsnokságon őrzött időrendi kivonat az ostrom 25 napjáról és a Bécs felé küldött jelentésről.',
    documentText:
      'Augusztus 5-től augusztus 30-ig összesen 25 napon át állt ellen a mintegy hétszáz védő Szulejmán seregének. A lábasházi páncélszekrény hármas tárcsáját az évszám, a bástya oldalainak száma és a jubileumi szám nyitja: 1532-9-400.',
    linkedEvidenceIds: ['ev-01', 'ev-03']
  },
  {
    id: 'ev-05',
    title: 'Fő Téri Vámhatár Számadási Kódex',
    category: 'dokumentum',
    image: '/images/quest/secret_codex.webp',
    isRedHerring: false,
    codeFragment: '742',
    branchId: 'merchant',
    foundAtLocationId: 'loc-foter',
    season: null,
    summary:
      'A régi vámsor elbontása előtt rögzített pergamenlap, amely számpárokkal kódolja a kereskedőcéh első találkozóhelyét és a 742-es iktatószámot.',
    documentText:
      'Iktatószám: 742. A városkapu előtti vámsoron áthaladó borszállítmányok titkos elszámolása a Fő tér árkádjai alatt kezdődött. A számjegyek mögött a teázó pincér neve rejlik.',
    linkedEvidenceIds: ['ev-06', 'ev-08']
  },
  {
    id: 'ev-06',
    title: 'Pult Alatti Teás Nyugta (Íródeák Kávézó)',
    category: 'tanúvallomás',
    image: '/images/gastro/ibrahim.jpg',
    isRedHerring: false,
    codeFragment: '6',
    branchId: 'merchant',
    foundAtLocationId: 'loc-biz-cafe',
    season: null,
    summary:
      'Horváth Máté pincér által kiadott szimulált tanúnyugta, amely a hat cukorral kért teás jelszó elhangzása után került elő.',
    documentText:
      'Tanúvallomás (Tesztállomás A): A megfigyelt futár mindig hat kockacukorral és tejjel kérte a teát. A 6-os számot és a következő fűszer-szállítmányt az Arany Egyszarvú jelével ellátott patikusnak kellett átadni.',
    linkedEvidenceIds: ['ev-05', 'ev-07']
  },
  {
    id: 'ev-07',
    title: 'Jezsuita Drogpadlás Gyógynövény-leltára',
    category: 'dokumentum',
    image: '/images/attractions/patikamuz.jpg',
    isRedHerring: false,
    codeFragment: '1743',
    branchId: 'merchant',
    foundAtLocationId: 'loc-patika',
    season: null,
    summary:
      'Az 1743-ban megnyitott jezsuita patika hivatalos officina-főkönyve, amelyben a gyógynövények ára mögé rejtették az alapítványi ezüstöt.',
    documentText:
      'Anno 1743: A 80 féle gyógynövény és a faragott tölgyfa fiókok között rögzített tétel igazolja, hogy Kellerék nem magánhaszonra, hanem a városi szegénykórház és a védők számára tartalékolták az ezüstöt.',
    linkedEvidenceIds: ['ev-06', 'ev-08']
  },
  {
    id: 'ev-08',
    title: 'Háromszínű Céhpecsétes Boríték',
    category: 'tárgy',
    image: '/images/quest/wax_envelope.webp',
    isRedHerring: false,
    codeFragment: 'ABK',
    branchId: 'merchant',
    foundAtLocationId: 'loc-biz-pastry',
    season: null,
    summary:
      'Az Arany Cukrászda (Tesztállomás B) őrizetéből származó boríték, amelyet Arany, Bordó és Kék viaszpecsét zár le pontos sorrendben.',
    documentText:
      'Tesztállomás B igazolás: A háromszínű pecsét sorrendje (Arany – Bordó – Kék, azaz A-B-K) nyitja a Városkút mellett elhelyezett kereskedő-széf zárját a 742-es főkönyvi szám és az 1743-as patikai évszám társaságában.',
    linkedEvidenceIds: ['ev-05', 'ev-07']
  },
  {
    id: 'ev-09',
    title: 'Szent Jakab Zárókő- és Harangjegyzet',
    category: 'tárgy',
    image: '/images/attractions/Jakab2.jpg',
    isRedHerring: false,
    codeFragment: '11',
    branchId: 'confession',
    foundAtLocationId: 'loc-jakab',
    season: null,
    summary:
      'Az 1937-es falkutatás során dokumentált Szent Kristóf-freskó és a Garai-címeres zárókő leírása, a 11 órai harangszó számával.',
    documentText:
      'A 14. századi templom tornyából 1532 óta minden nap 11 órakor szólal meg a harang. Ez a szokatlan óraszám jelzi a gyóntatópecsét első kulcsát.',
    linkedEvidenceIds: ['ev-10', 'ev-12']
  },
  {
    id: 'ev-10',
    title: 'Boradós Templom Titkos Levele (1615)',
    category: 'dokumentum',
    image: '/images/attractions/imretemplom.jpg',
    isRedHerring: false,
    codeFragment: '1615',
    branchId: 'confession',
    foundAtLocationId: 'loc-imre',
    season: null,
    summary:
      'A Szent Imre-templom építésének kezdetéről, 1615-ből származó helyettesítéses kódlevél két kőszegi lelkész kézírásával.',
    documentText:
      'Anno 1615: A város boradójából emelt hajlék falai között egyeztünk meg arról, hogy az ostrom emlékezetét és a közös iratokat felekezeti vitán felül állóként őrizzük meg.',
    linkedEvidenceIds: ['ev-09', 'ev-11']
  },
  {
    id: 'ev-11',
    title: 'Antikváriusi 42. Oldalszámú Széljegyzet',
    category: 'tanúvallomás',
    image: '/images/attractions/sgraffito_haz.jpg',
    isRedHerring: false,
    codeFragment: '42',
    branchId: 'confession',
    foundAtLocationId: 'loc-biz-bookshop',
    season: null,
    summary:
      'Sipos Katalin antikvárius (Tesztállomás C) által hitelesített nyomtatvány-részlet a XVII. polc 42. oldaláról.',
    documentText:
      'Tesztállomás C digitális kivonat: A 42. oldal margóján szereplő pecsét bizonyítja, hogy az 1711-es Esterházy-arany leltár hamisítvány, a valódi vallomás pedig a Fő tér nagytemplomának tornyára mutat.',
    linkedEvidenceIds: ['ev-10', 'ev-12']
  },
  {
    id: 'ev-12',
    title: 'Neogótikus Torony Arányrajza (57 Méter)',
    category: 'tárgy',
    image: '/images/jezus_szive_templom.jpg',
    isRedHerring: false,
    codeFragment: '57',
    branchId: 'confession',
    foundAtLocationId: 'loc-jezusszive',
    season: null,
    summary:
      'Ludwig Schöne építész 1894-es méretezési táblázata a Jézus Szíve-templom 57 méteres tornyáról és az adományozó családok ablakairól.',
    documentText:
      'Az 57 méter magas torony tengelye a Jurisics téri Szentháromság-szobor felé néz. A végső egyházi zárat a 11 órai harangszó, a 42. könyvoldal és az 57 méteres torony száma nyitja: 11-42-57.',
    linkedEvidenceIds: ['ev-09', 'ev-11']
  },
  {
    id: 'ev-rh-1',
    title: 'Álhír: A Vár Alatti Győri Alagút Térképe',
    category: 'téves nyom',
    image: '/images/attractions/attraction-1/jurisics_var_sunset.jpg',
    isRedHerring: true,
    codeFragment: null,
    branchId: 'military',
    foundAtLocationId: 'loc-var',
    season: null,
    summary:
      'Késői, 19. századi romantikus vázlat, amely egy Győrig vezető földalatti lovasalagutat állít a vár alá. A geológiai és levéltári adatok egyértelműen cáfolják.',
    documentText:
      'TÉVES NYOM: A vázlat szerint a futár a vár kútja alatti alagúton menekült Győr irányába. A valódi rétegvíz és az 1532-es források azonban kizárják egy ilyen alagút létezését; a futár a felszíni bástyán távozott.',
    linkedEvidenceIds: []
  },
  {
    id: 'ev-rh-2',
    title: 'Hamisított Esterházy-arany Leltár (1711)',
    category: 'téves nyom',
    image: '/images/attractions/jurisics_ter.jpg',
    isRedHerring: true,
    codeFragment: null,
    branchId: 'confession',
    foundAtLocationId: 'loc-biz-bookshop',
    season: null,
    summary:
      'Modern kori papírra írt, anakronisztikus pecséttel ellátott kincsjegyzék, amely hamisan vádolja a Keller családot és az egyházközséget aranyeltüntetéssel.',
    documentText:
      'TÉVES NYOM: A dokumentum 1711-re hivatkozik, ám vízjele 1840 utáni gépi papírgyártásra utal, az említett templomtorony pedig akkor még nem is létezett. Sipos Katalin antikvárius kiszűrte a hamisítványt.',
    linkedEvidenceIds: []
  },
  {
    id: 'ev-seas-spring',
    title: 'Tavaszi Kódex: A Kőszegi Szőlővessző Pecsétje',
    category: 'szezonális',
    image: '/images/attractions/jurisics_ter.jpg',
    isRedHerring: false,
    codeFragment: 'TAVASZ-04',
    branchId: 'seasonal',
    foundAtLocationId: 'loc-jurisics-ter',
    season: 'spring',
    summary:
      'Az áprilisi Szőlő Jövésének Könyve hagyományához kapcsolódó tavaszi nyomozói pecsét, amely Szent György napjának rügyfakadását idézi.',
    documentText:
      '1740 óta minden év április 24-én berajzolják a friss szőlőhajtásokat a kőszegi könyvbe. A tavaszi kódex a 04-es hónap és a bimbózó vessző jelét őrzi.',
    linkedEvidenceIds: []
  },
  {
    id: 'ev-seas-summer',
    title: 'Nyári Kódex: A Fő Téri Napóra Árnyéka',
    category: 'szezonális',
    image: '/images/fo_ter.jpg',
    isRedHerring: false,
    codeFragment: 'NYAR-11',
    branchId: 'seasonal',
    foundAtLocationId: 'loc-foter',
    season: 'summer',
    summary:
      'A nyári ostromnapok és a júniusi-augusztusi délelőtti fények alapján összeállított árnyék-táblázat a Fő tér és a Jézus Szíve-templom között.',
    documentText:
      'Amikor a nyári nap 11 órakor a harangszóval egyszerre vet árnyékot a Fő tér kövezetére, a 11-es számjel mutatja a nyári archívumi kódot.',
    linkedEvidenceIds: []
  },
  {
    id: 'ev-seas-autumn',
    title: 'Őszi Kódex: Szüreti Dézsmalajstrom',
    category: 'szezonális',
    image: '/images/attractions/attraction-1/jurisics_var_sunset.jpg',
    isRedHerring: false,
    codeFragment: 'OSZ-09',
    branchId: 'seasonal',
    foundAtLocationId: 'loc-var',
    season: 'autumn',
    summary:
      'A szeptemberi Kőszegi Szüret idejére időzített szőlődézsma-számadás, amely a várkapun behozott must hordószámait rejtjelezi.',
    documentText:
      'Szeptember hava (09) a szüret és a borpincék elszámolásának ideje. Minden tizedik akó bor után egy rovásjel került a várkapu fagerendájára.',
    linkedEvidenceIds: []
  },
  {
    id: 'ev-seas-winter',
    title: 'Téli Kódex: Adventi Harangtorony-visszhang',
    category: 'szezonális',
    image: '/images/attractions/Jakab2.jpg',
    isRedHerring: false,
    codeFragment: 'TEL-12',
    branchId: 'seasonal',
    foundAtLocationId: 'loc-jakab',
    season: 'winter',
    summary:
      'A decemberi hóesésben és adventi esték csendjében feljegyzett akusztikai mérés a Szent Jakab-templom és a Jurisics tér között.',
    documentText:
      'A tizenkettedik hónap (12) hideg levegőjében a harangszó tisztán hallatszik a városfalon túlra is. Az adventi visszhang őrzi az év utolsó kódtöredékét.',
    linkedEvidenceIds: []
  }
];
