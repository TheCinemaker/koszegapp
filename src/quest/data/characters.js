export const INITIAL_CHARACTERS = [
  {
    id: 'char-archivist',
    name: 'A Levéltáros',
    role: 'Városi főlevéltáros és az ügy megbízója',
    portrait: '/images/quest/archivist.webp',
    trustState: 'megbízható',
    bio: 'Negyven éve gondozza a Lábasház és a kőszegi vár irattárát. Véletlenül bukkant rá egy viaszpecsétes 1532-es dossziéra, amelynek zárókódját három különböző városi nyomvonal őrzi.',
    secretMotivation:
      'Attól tart, hogy egy ismeretlen műkincskereső megelőzi a levéltárat, és eltünteti a Jurisics-féle kettős kódex eredeti lapját.',
    appearsInBranches: ['military', 'merchant', 'confession'],
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'char-varga',
    name: 'Dr. Varga Gábor',
    role: 'Hadtörténész és várostrom-kutató',
    portrait: '/images/quest/chronicler.webp',
    trustState: 'óvatos',
    bio: 'Az 1532-es ostrom elismert szakértője, aki kívülről ismeri a Zwinger bástya és a várfal minden lőrését. Gyakran keveri azonban a korabeli forrásokat a 19. századi romantikus legendákkal.',
    secretMotivation:
      'Már évekkel ezelőtt publikált egy cikket egy állítólagos vár alatti alagútról; nem szívesen ismeri be, ha a levéltári iratok cáfolják az elméletét.',
    appearsInBranches: ['military', 'confession'],
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'char-keller',
    name: 'Keller Anna',
    role: 'Kőszegi borkereskedő-dinasztia örököse',
    portrait: '/images/quest/merchant.webp',
    trustState: 'rejtőzködő',
    bio: 'Ősei a 17. századtól kezdve szállítottak bort a városi tanácsnak és a patikának. Birtokában vannak a családi számadáskönyvek, amelyekből kiderül, hová vándorolt a titkos boradó egy része.',
    secretMotivation:
      'Védeni akarja családja jó hírét: az 1711 körüli kincsjegyzékben szereplő adósságok és csempészett fűszer-tételsorok miatt csak részleteket árul el.',
    appearsInBranches: ['merchant', 'confession'],
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'char-mate',
    name: 'Horváth Máté',
    role: 'Pincér és titkos kapcsolattartó (Tesztállomás A)',
    portrait: '/images/gastro/ibrahim.jpg',
    trustState: 'semleges',
    bio: 'Az Íródeák Kávézó pultosa, aki kizárólag a pontos jelszót kimondó nyomozóknak adja át a pult alá rejtett tanúvallomást.',
    secretMotivation:
      'Szerepjátékos közreműködőként szigorúan betartja a Levéltárostól kapott szabályt: vásárlás nélkül is segít, de csak a jelszó elhangzása után.',
    appearsInBranches: ['merchant'],
    isSimulated: true,
    businessStationId: 'biz-cafe'
  },
  {
    id: 'char-kata',
    name: 'Sipos Katalin',
    role: 'Antikvárius és könyvrestaurátor (Tesztállomás C)',
    portrait: '/images/attractions/sgraffito_haz.jpg',
    trustState: 'megbízható',
    bio: 'A Jurisics Antikvárium vezetője, aki egy XVII. jelzésű kötet 42. oldalán és egy QR-táblán megőrizte a felekezeti egyezség széljegyzetét.',
    secretMotivation:
      'Felismerte, hogy a piacon keringő egyik Esterházy-leltár hamisítvány, ezért segít kiszűrni a téves nyomokat.',
    appearsInBranches: ['confession'],
    isSimulated: true,
    businessStationId: 'biz-bookshop'
  }
];

export const INITIAL_MESSAGES = [
  {
    id: 'msg-intro-archivist',
    characterId: 'char-archivist',
    branchId: 'all',
    stepTrigger: 0,
    timestampLabel: '08:40 - Első levéltári sürgöny',
    subject: 'Üdvözlet a dosszié mellett',
    body: 'Nyomozó, köszönöm, hogy elfogadta a megbízást. A Lábasház páncélszekrényében talált kódex borítéka három önálló városi nyomvonalra mutat. Figyeljen a tanúkra: nem mindenki mondja el a teljes igazságot elsőre, és két hamisított irat is kikerült a városba.',
    isHalfTruth: false,
    replyOptions: [
      {
        id: 'rep-intro-1',
        label: 'Hogyan különítsem el a hamis nyomokat?',
        replyText: 'Figyelje az évszámok és a pecsétek összhangját. Ha egy irat ellentmond az épületek tényleges korának, rögtön jelölje téves nyomként.',
        trustDelta: 1
      },
      {
        id: 'rep-intro-2',
        label: 'Minden szereplő együttműködik majd?',
        replyText: 'Dr. Varga lelkes, de néha legendákra alapoz. Keller Anna pedig csak akkor nyílik meg, ha érzi, hogy nem a családja ellen nyomoz.',
        trustDelta: 0
      }
    ]
  },
  {
    id: 'msg-mil-step1',
    characterId: 'char-varga',
    branchId: 'military',
    stepTrigger: 1,
    timestampLabel: '09:15 - Hadtörténészi jegyzet',
    subject: 'Az 1532-es futár és a titkos járat',
    body: 'Üdvözlöm a várudvarban! A krónikák szerint Jurisics az ostrom 25. napján egyetlen megbízható futárt indított el a délnyugati falak felé. Én biztos vagyok benne, hogy a futár a vár alatti titkos győri alagúton szökött meg – az egyik térképtöredékem is erre utal.',
    isHalfTruth: true,
    replyOptions: [
      {
        id: 'rep-mil1-1',
        label: 'Biztos az alagút létezésében? Kérem a térképet.',
        replyText: 'Nos, a 19. századi feljegyzések említik... Elküldöm a dossziéjába az alagút-térképet, de vesse össze a városfal tényleges köveivel is.',
        trustDelta: 0,
        unlocksEvidenceId: 'ev-rh-1'
      },
      {
        id: 'rep-mil1-2',
        label: 'Inkabb a városfal külső bástyájánál ellenőrzöm.',
        replyText: 'Bölcs óvatosság. A vár délnyugati sarkán álló kilencszögletű bástya kövei nem hazudnak, ellentétben néhány későbbi krónikással.',
        trustDelta: 1
      }
    ]
  },
  {
    id: 'msg-mil-step3',
    characterId: 'char-archivist',
    branchId: 'military',
    stepTrigger: 3,
    timestampLabel: '10:05 - Levéltári kiegészítés',
    subject: 'A négyszáz éves emlékjel',
    body: 'A bástya után figyelje meg a déli kaputorony homlokzatát. Bár maga a mai torony az ostrom négyszázadik évfordulóján épült, kőfaragói beleillesztették az eredeti őrség titkos számjelét.',
    isHalfTruth: false,
    replyOptions: [
      {
        id: 'rep-mil3-1',
        label: 'A római vagy az arab számokat keressem?',
        replyText: 'Mindkettő számít: az 1532 és 1932 közötti különbség adja az emlékezés kulcsszámát.',
        trustDelta: 1
      }
    ]
  },
  {
    id: 'msg-mil-step5',
    characterId: 'char-varga',
    branchId: 'military',
    stepTrigger: 5,
    timestampLabel: '11:00 - Harangszó idején',
    subject: 'A lábasházi páncélzár előtt',
    body: 'El kell ismernem, a győri alagút valóban csak későbbi legenda volt. A futár valójában a felszínen, a bástyától a kaputornyon át vitte a hírt a városi tanácsházára. A Tábornokház és a Lábasház összeillesztett számai nyitják a katonai zárat.',
    isHalfTruth: false,
    replyOptions: [
      {
        id: 'rep-mil5-1',
        label: 'Köszönöm az őszinte pontosítást, Doktor úr.',
        replyText: 'A történelem pontosabb, mint a legendák. Sok sikert a páncélzár felnyitásához!',
        trustDelta: 2
      }
    ]
  },
  {
    id: 'msg-mer-step1',
    characterId: 'char-keller',
    branchId: 'merchant',
    stepTrigger: 1,
    timestampLabel: '09:30 - Üzenet a Fő tér széléről',
    subject: 'A vámhatár régi számadása',
    body: 'Ha a családom régi kereskedőkönyvét keresi, tudnia kell: az őseim sosem titkoltak el árut a városi vám elől. Minden hordó bor pontosan be volt jegyezve, a patikának szállított fűszerek pedig csak közönséges gyógyfüvek voltak.',
    isHalfTruth: true,
    replyOptions: [
      {
        id: 'rep-mer1-1',
        label: 'Akkor miért szerepel kódolt tétel a könyvben?',
        replyText: 'Halkabban, kérem... Nem a várostól loptunk, hanem a vesztegzár idején rejtettük el az ezüstöt a betegek megsegítésére. Kérdezze meg Horváth Mátét a kávézóban!',
        trustDelta: 1
      },
      {
        id: 'rep-mer1-2',
        label: 'Csak a száraz tények érdekelnek.',
        replyText: 'Akkor nézze meg a Fő téri számkódot, és döntsön a saját szeme alapján.',
        trustDelta: -1
      }
    ]
  },
  {
    id: 'msg-mer-step2',
    characterId: 'char-mate',
    branchId: 'merchant',
    stepTrigger: 2,
    timestampLabel: '09:50 - Tesztállomás A jelentkezés',
    subject: 'Pult alatti feljegyzés',
    body: 'Üdvözlöm az Íródeák Kávézóban! Ez egy szimulált partnerállomás, vásárlásra nincs szükség. Ha tudja a pontos jelszót, súgja meg nekem, vagy válassza ki a digitális párbeszédben, és máris átadom Kellerék elrejtett teáskódját.',
    isHalfTruth: false,
    replyOptions: [
      {
        id: 'rep-mer2-1',
        label: 'Egy teát kérek tejjel, hat cukorral.',
        replyText: 'Pontosan ez a jelszó! Parancsoljon a pult alatti nyugta: a 6-os szám és a tejfehér viaszpecsét jelzi az utat a patikába.',
        trustDelta: 2
      },
      {
        id: 'rep-mer2-2',
        label: 'Egy feketét kérek cukor nélkül.',
        replyText: 'Sajnálom, ez nem a várt rendelés. Próbálja újra, vagy nézze meg a Levéltárostól kapott jegyzetet!',
        trustDelta: 0
      }
    ]
  },
  {
    id: 'msg-mer-step4',
    characterId: 'char-archivist',
    branchId: 'merchant',
    stepTrigger: 4,
    timestampLabel: '10:35 - Szimulált B állomás',
    subject: 'Háromszínű pecsételő az Arany Cukrászdában',
    body: 'A patikából kivezető nyom a B-szintű szimulált állomásra, az Arany Cukrászdába vezet. Ott egy háromszínű pecséttel zárt boríték várja — a színek sorrendje a városkúti zárószámot készíti elő.',
    isHalfTruth: false,
    replyOptions: [
      {
        id: 'rep-mer4-1',
        label: 'Rendben, ellenőrzöm a háromszínű pecsétet.',
        replyText: 'Figyelje az Arany, Bordó és Kék viaszsorrendet.',
        trustDelta: 1
      }
    ]
  },
  {
    id: 'msg-con-step1',
    characterId: 'char-archivist',
    branchId: 'confession',
    stepTrigger: 1,
    timestampLabel: '09:10 - A tizenegy órai nyom',
    subject: 'Kőbe zárt harangszó',
    body: 'A harmadik ág a város legrégebbi templomának gótikus falai között indul. Figyelje meg a tornyot, ahonnan 1532 óta minden nap 11 órakor szól a harang, és vizsgálja meg az 1937-ben feltárt freskók záróköveit.',
    isHalfTruth: false,
    replyOptions: [
      {
        id: 'rep-con1-1',
        label: 'Miért fontos a Garai-címeres zárókő?',
        replyText: 'Mert a freskó és a kegyúri címer együtt igazolja, hogy a kincset nem katonák, hanem a város polgárai őrizték meg.',
        trustDelta: 1
      }
    ]
  },
  {
    id: 'msg-con-step2',
    characterId: 'char-varga',
    branchId: 'confession',
    stepTrigger: 2,
    timestampLabel: '09:45 - Felekezeti átmenet',
    subject: 'A boradóból épült szomszéd templom',
    body: 'A Szent Jakab mellett álló Szent Imre-templom különös titkot rejt: 1615 és 1640 között a protestáns polgárok építették boradóból, majd 1673-ban került a katolikusokhoz. A két felekezet lelkészei titkos betűcserével leveleztek a közös örökségről.',
    isHalfTruth: false,
    replyOptions: [
      {
        id: 'rep-con2-1',
        label: 'Milyen nyelven íródott a levél?',
        replyText: 'Magyarul írták, egyszerű eltolásos helyettesítéssel, hogy a városi hatóságok ne értsék.',
        trustDelta: 1
      }
    ]
  },
  {
    id: 'msg-con-step3',
    characterId: 'char-kata',
    branchId: 'confession',
    stepTrigger: 3,
    timestampLabel: '10:20 - Tesztállomás C riasztás',
    subject: 'Vigyázat: hamisított Esterházy-leltár!',
    body: 'Üdvözlöm az antikváriumban! Egy gyűjtő nemrég behozott egy 1711-es Esterházy-arany leltárt, de a papír vízjele és a dátum hibás — ez egy téves nyom! A valódi nyom a XVII. polcon, a kiemelt könyv 42. oldalán található.',
    isHalfTruth: false,
    replyOptions: [
      {
        id: 'rep-con3-1',
        label: 'Mutassa a hamisított leltárt, hogy összehasonlítsam!',
        replyText: 'Átküldöm a dossziéjába téves nyomként. Ha összeveti a 42. oldal jegyzetével, azonnal látja az ellentmondást.',
        trustDelta: 1,
        unlocksEvidenceId: 'ev-rh-2'
      },
      {
        id: 'rep-con3-2',
        label: 'Csak a 42. oldal valódi hivatkozását kérem.',
        replyText: 'Okos döntés: a XVII-es jelzés és a 42-es lapszám viszi tovább a Jézus Szíve-templom kapujához.',
        trustDelta: 1
      }
    ]
  },
  {
    id: 'msg-con-step5',
    characterId: 'char-keller',
    branchId: 'confession',
    stepTrigger: 5,
    timestampLabel: '11:10 - Végső vallomás',
    subject: 'A Szentháromság-szobor előtt',
    body: 'Most már mindent tud: az egyházi és polgári kód ugyanannak az éremnek a két oldala. Az 1713-as pestisoszlop lábánál állva egyesítse a harangszó, a boradó és a 42. oldal számait!',
    isHalfTruth: false,
    replyOptions: [
      {
        id: 'rep-con5-1',
        label: 'Összeállítom a végső kombinációt.',
        replyText: 'A Levéltáros várja a megoldást a páncélzárra.',
        trustDelta: 1
      }
    ]
  }
];
