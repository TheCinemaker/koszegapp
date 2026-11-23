export const DIFFICULTY_LEVELS = {
  felfedezo: {
    id: 'felfedezo',
    label: 'Felfedező',
    subtitle: 'Családbarát és vizuális tájékozódás',
    description:
      'Lépésenkénti iránymutatás, térképes zónajelölés, előre kitöltött rejtjel-segédlet és alacsonyabb nyomozói nehézség.',
    showMapTargetZone: true,
    showDecoyWarnings: true,
    hintPenaltyPoints: 0,
    estimatedTimeMultiplier: 0.85
  },
  nyomozo: {
    id: 'nyomozo',
    label: 'Nyomozó',
    subtitle: 'Kiegyensúlyozott történelmi nyomozás',
    description:
      'Valódi megfigyelésre és levéltári dokumentumok összevetésére építő kihívás mérsékelt segítségekkel.',
    showMapTargetZone: false,
    showDecoyWarnings: false,
    hintPenaltyPoints: 10,
    estimatedTimeMultiplier: 1.0
  },
  mester: {
    id: 'mester',
    label: 'Mesterdetektív',
    subtitle: 'Minimális támpontok, éles téves nyomok',
    description:
      'Zavaró csalikkal nehezített rejtvények, előre megadott kódtöredék-jelölés nélkül, tapasztalt városi nyomozóknak.',
    showMapTargetZone: false,
    showDecoyWarnings: false,
    hintPenaltyPoints: 25,
    estimatedTimeMultiplier: 1.25
  }
};

export const SEASONAL_CHALLENGES = [
  {
    id: 'seas-spring',
    season: 'spring',
    title: 'Tavaszi Kódex – Rügyfakadás a téren',
    monthsLabel: 'Március – Május',
    locationId: 'loc-jurisics-ter',
    puzzleId: 'puz-seas-spring',
    rewardEvidenceId: 'ev-seas-spring',
    summary:
      'Az 1740 óta vezetett Szőlő Jövésének Könyvéhez kapcsolódó tavaszi nyomozás a szőlőhegyi és belvárosi hagyományok találkozásánál.',
    digitalAlternativeNote:
      'Esős időben vagy ünnepnapon kívül a digitális rajzlap segítségével bárhonnan teljesíthető.'
  },
  {
    id: 'seas-summer',
    season: 'summer',
    title: 'Nyári Kódex – A 11 órai árnyék',
    monthsLabel: 'Június – Augusztus',
    locationId: 'loc-foter',
    puzzleId: 'puz-seas-summer',
    rewardEvidenceId: 'ev-seas-summer',
    summary:
      'A nyári ostromnapok emlékét őrző napóra- és harangszó-kihívás a Fő tér tengelyében.',
    digitalAlternativeNote:
      'Felhős időben az alkalmazás beépített árnyékszimulátora adja meg az adatokat.'
  },
  {
    id: 'seas-autumn',
    season: 'autumn',
    title: 'Őszi Kódex – A szüreti dézsma rovása',
    monthsLabel: 'Szeptember – November',
    locationId: 'loc-var',
    puzzleId: 'puz-seas-autumn',
    rewardEvidenceId: 'ev-seas-autumn',
    summary:
      'A kőszegi szüret történelmi borszámadásának rejtjele a várkapu egykori dézsmamérő gerendáján.',
    digitalAlternativeNote:
      'A vár zárva tartása esetén a külső kapu előtti tábla és a digitális krónika segítségével megoldható.'
  },
  {
    id: 'seas-winter',
    season: 'winter',
    title: 'Téli Kódex – Adventi visszhang',
    monthsLabel: 'December – Február',
    locationId: 'loc-jakab',
    puzzleId: 'puz-seas-winter',
    rewardEvidenceId: 'ev-seas-winter',
    summary:
      'Téli esti akusztikai és építészettörténeti nyomozás a gótikus torony árnyékában.',
    digitalAlternativeNote:
      'Hideg időben a külső térről vagy beltéri digitális hangmintával is teljesíthető.'
  }
];

export const BUSINESS_STATIONS = [
  {
    id: 'biz-cafe',
    level: 'A',
    typeLabel: 'Szint A – Aktív szerepjátékos állomás',
    name: 'Íródeák Kávézó (Tesztállomás A)',
    locationId: 'loc-biz-cafe',
    characterId: 'char-mate',
    passphrase: 'Egy teát kérek tejjel, hat cukorral.',
    instruction:
      'Mondd ki a pincérnek a titkos rendelést, vagy válaszd ki a digitális párbeszédben. A pult alól előkerülő tanúnyugta tartalmazza a következő láncszemet.',
    digitalFallback:
      'A karakter-üzenőfelületen közvetlenül lejátszható Horváth Máté párbeszéde.',
    isSimulated: true,
    noPurchaseRequired: true
  },
  {
    id: 'biz-pastry',
    level: 'B',
    typeLabel: 'Szint B – Bizonyítékőrző állomás',
    name: 'Arany Cukrászda és Manufaktúra (Tesztállomás B)',
    locationId: 'loc-biz-pastry',
    characterId: null,
    sealCode: 'ABK',
    sealColors: ['Arany', 'Bordó', 'Kék'],
    instruction:
      'Kérd el a pultnál a háromszínű pecséttel lezárt borítékot (vagy használd a digitális pecsétszimulátort), és állítsd be a viaszpecsétek sorrendjét.',
    digitalFallback:
      'A szimbólum-zár modulban az Arany-Bordó-Kék sorrend megadásával azonnal felnyitható.',
    isSimulated: true,
    noPurchaseRequired: true
  },
  {
    id: 'biz-bookshop',
    level: 'C',
    typeLabel: 'Szint C – Digitális QR és könyvoldal-állomás',
    name: 'Jurisics Antikvárium és Könyvtár (Tesztállomás C)',
    locationId: 'loc-biz-bookshop',
    characterId: 'char-kata',
    bookReference: 'XVII. polc, 42. oldal',
    qrPayload: 'KOSZEG-QUEST-BOOK-42-XVII',
    instruction:
      'Olvasd be a kihelyezett QR-táblát vagy lapozz a XVII. polc kiemelt kötetének 42. oldalára, és vesd össze a széljegyzetet a gyanús Esterházy-irattal.',
    digitalFallback:
      'A bizonyíték-összekapcsoló felületen a könyvoldal teljes kivonata elérhető.',
    isSimulated: true,
    noPurchaseRequired: true
  }
];

export const INITIAL_STORIES = [
  {
    id: 'military',
    campaignTitle: 'Az elveszett kód – A Jurisics-titok',
    title: 'Az ostrom elveszett futára',
    subtitle: '1532-es hadititok a várudvartól a lábasházi páncélzárig',
    themeColor: '#b3985e',
    startLocationId: 'loc-var',
    estimatedMinutes: 55,
    openingMessage:
      'A Levéltáros átadott egy 1532-es viaszpecsétes hadiparancsot. Vajon merre szökött ki Jurisics Miklós utolsó futára az ostromgyűrűből — a legendás földalatti alagúton vagy a városfal bástyáin át?',
    archivistIntro:
      'Katonai nyomvonal: Kövesd végig Kőszeg középkori védőrendszerét a vártól a bástyán és a kaputornyon át egészen a levéltári páncélszekrényig.',
    steps: [
      {
        stepIndex: 0,
        id: 'step-mil-1',
        title: 'A várkapitány kódja',
        locationId: 'loc-var',
        puzzleId: 'puz-mil-1',
        unlockMessageId: 'msg-mil-step1',
        historicalFact:
          'Jurisics Miklós mintegy 700 védővel 25 napon át tartotta fel Szulejmán szultán 80–120 ezres seregét 1532 augusztusában.',
        clueForNextStop:
          'Kövesd a külső fal vonalát délnyugat felé! Keresd a kilenc oldalra tört, vaskos sarokbástyát a Chernel utca vonalában.'
      },
      {
        stepIndex: 1,
        id: 'step-mil-2',
        title: 'A délnyugati töréspont',
        locationId: 'loc-zwinger',
        puzzleId: 'puz-mil-2',
        historicalFact:
          'A délnyugati sarokbástya kilencszögletű kialakítása szétoszlatta az ostromágyúk becsapódási energiáját, így kulcsszerepet játszott az 1532-es védelemben.',
        clueForNextStop:
          'Fordulj keletnek a belváros déli bejárata felé, ahol az 1932-es emlékévben emelt 27 méteres kapuív alatt halad el az út.'
      },
      {
        stepIndex: 2,
        id: 'step-mil-3',
        title: 'A négyszáz éves kapuív',
        locationId: 'loc-hosok',
        puzzleId: 'puz-mil-3',
        unlockMessageId: 'msg-mil-step3',
        historicalFact:
          'Az 1880-ban lebontott középkori Alsó-kaputorony helyén 1932-ben emelték a mai tornyot az ostrom 400. évfordulójára.',
        clueForNextStop:
          'Lépj át a kapuív alatt, és nézz közvetlenül a jobb oldaladon álló, 17. századi barokk katonai parancsnoki épület homlokzatára.'
      },
      {
        stepIndex: 3,
        id: 'step-mil-4',
        title: 'A parancsnoki időrend',
        locationId: 'loc-tabornok',
        puzzleId: 'puz-mil-4',
        historicalFact:
          'A 17. századi barokk parancsnoki épületben egykor a város katonai irányítása zajlott; falai őrzik a védők időrendi feljegyzéseit.',
        clueForNextStop:
          'Néhány lépésre innen egy dupla árkádos barokk épület áll a lábain: sétálj be a kettős boltív alá, ahol a város irattára őrzi a végső zárat.'
      },
      {
        stepIndex: 4,
        id: 'step-mil-5',
        title: 'A katonai páncélzár',
        locationId: 'loc-labashaz',
        puzzleId: 'puz-mil-5',
        unlockMessageId: 'msg-mil-step5',
        historicalFact:
          'A 18. századi dupla árkádos épület Magyarország egyetlen ilyen kialakítású levéltára, amely évszázadok városi iratait őrzi.',
        clueForNextStop: null
      }
    ],
    finalTheories: [
      {
        id: 'theory-mil-surface',
        title: 'A felszíni futárútvonal igazolása',
        thesis:
          'Jurisics futára nem földalatti alagúton, hanem a délnyugati kilencszögletű bástya és az Alsó-kapu külső vonalán át juttatta el a hírt.',
        epilogue:
          'Dr. Varga elismeri a bizonyítékok súlyát: a vár alatti győri alagút csupán 19. századi legenda volt. A lábasházi páncélkazetta feltárta az eredeti 1532-es futárjelentés pecsétjét.',
        requiresEvidenceIds: ['ev-01', 'ev-02', 'ev-03']
      },
      {
        id: 'theory-mil-archive',
        title: 'Katonai és polgári összefogás',
        thesis:
          'A 25 napos ostrom után a város katonai parancsnoksága tudatosan három helyszín köveibe és irataiba osztotta szét a védelem kulcskódját.',
        epilogue:
          'A Levéltáros szerint ez a megosztott kulcsrendszer védte meg Kőszeg legfontosabb iratait az évszázadok során — és a kódex első harmada máris a tiéd.',
        requiresEvidenceIds: ['ev-01', 'ev-04']
      }
    ],
    metaClueReveal:
      'Az 1532-9-400 katonai zárókód mellett egy aranyozott széljegyzet bukkan fel a páncélkazettában: „A kardot a boradó és a harangszó két másik pecsétje egészíti ki.”'
  },
  {
    id: 'merchant',
    campaignTitle: 'Az elveszett kód – A Jurisics-titok',
    title: 'A csempészett bor és a patika titka',
    subtitle: 'Kellerék kettős számadása a vámsortól a jezsuita drogpadlásig',
    themeColor: '#0b2740',
    startLocationId: 'loc-foter',
    estimatedMinutes: 60,
    openingMessage:
      'Keller Anna őseit évszázadok óta csempészettel gyanúsítják a régi városi számadáskönyvek miatt. Valóban meglopták a várost, vagy a patikán át rejtett ezüsttel más célt szolgáltak?',
    archivistIntro:
      'Kereskedői nyomvonal: Kövesd a régi vámsor, a titkos kávézói jelszó, a jezsuita patika és a céhpecsét útját (két szimulált partnerállomás érintésével, vásárlási kötelezettség nélkül).',
    steps: [
      {
        stepIndex: 0,
        id: 'step-mer-1',
        title: 'A vámsor számkódja',
        locationId: 'loc-foter',
        puzzleId: 'puz-mer-1',
        unlockMessageId: 'msg-mer-step1',
        historicalFact:
          'A Fő tér a 19. század végén nyerte el polgári formáját, miután elbontották a korábbi vámsor és vámhatár épületeit.',
        clueForNextStop:
          'Az édes kódszó a Várkör felé mutat, egy régi kávémérés mintájára berendezett tesztállomásra, ahol egy pincér várja a hat cukros jelszót.'
      },
      {
        stepIndex: 1,
        id: 'step-mer-2',
        title: 'A pult alatti jelszó',
        locationId: 'loc-biz-cafe',
        businessStationId: 'biz-cafe',
        puzzleId: 'puz-mer-2',
        unlockMessageId: 'msg-mer-step2',
        historicalFact:
          'A történelmi belváros kávémérései és fogadói a 18–19. században a kereskedők és hírvivők legfontosabb információs csomópontjai voltak.',
        clueForNextStop:
          'Térj vissza a középkori tér északi oldalára! Keresd az aranyozott egyszarvú cégért a 18. századi jezsuita gyógyszertár homlokzatán.'
      },
      {
        stepIndex: 2,
        id: 'step-mer-3',
        title: 'A drogpadlás főkönyve',
        locationId: 'loc-patika',
        puzzleId: 'puz-mer-3',
        historicalFact:
          'A patika 1743-ban nyílt meg a jezsuita rendházban; faragott tölgyfa officinabútorzata és gyógynövényszárító drogpadlása ma is eredeti formájában látható.',
        clueForNextStop:
          'Haladj délkelet felé a Rákóczi utcán egy szimulált édesség-manufaktúráig, amelynek pultján háromszínű viaszpecsét vár.'
      },
      {
        stepIndex: 3,
        id: 'step-mer-4',
        title: 'A háromszínű viaszpecsét',
        locationId: 'loc-biz-pastry',
        businessStationId: 'biz-pastry',
        puzzleId: 'puz-mer-4',
        unlockMessageId: 'msg-mer-step4',
        historicalFact:
          'Kőszeg céhei — köztük a mézesbábosok és patikusok — színkódolt viaszpecsétekkel hitelesítették a bizalmas szállítóleveleket.',
        clueForNextStop:
          'Térj vissza a városi tanácsháza elé, ahol az 1766-os copf díszkút Mária-szobra őrzi az utolsó bronzkazettát.'
      },
      {
        stepIndex: 4,
        id: 'step-mer-5',
        title: 'A díszkút bronzkazettája',
        locationId: 'loc-varoskut',
        puzzleId: 'puz-mer-5',
        historicalFact:
          'Az 1766-ban készült copf díszkút Kőszeg egyik legfontosabb köztéri találkozóhelye, amelyet a város címere és Mária-szobor díszít.',
        clueForNextStop: null
      }
    ],
    finalTheories: [
      {
        id: 'theory-mer-charity',
        title: 'A titkos szegénykórházi alapítvány',
        thesis:
          'Kellerék nem csempészek voltak: a vámsoron átvezetett borszállítmányok hasznát az 1743-as jezsuita patikán keresztül a városi betegek gyógyszereire fordították.',
        epilogue:
          'Keller Anna megkönnyebbülve adja át a családi pecsétgyűrű másolatát. A 742-6-1743-as kód tisztázta családja nevét a két évszázados vád alól.',
        requiresEvidenceIds: ['ev-05', 'ev-07', 'ev-08']
      },
      {
        id: 'theory-mer-guild',
        title: 'A céhek rejtett védelmi tartaléka',
        thesis:
          'A kávézó, a patika és a cukrászcéh hálózata egy közös válságpénztárat működtetett, amelyet háború és járvány idején bontottak fel.',
        epilogue:
          'A bronzkazetta iratai megerősítik: a város polgárai fegyelemben és szolidaritásban őrizték Kőszeg önállóságát.',
        requiresEvidenceIds: ['ev-06', 'ev-07']
      }
    ],
    metaClueReveal:
      'A kereskedő-széf alján egy bekarcolt szám sorakozik: „11 – 42 – 57”. Úgy tűnik, a polgári vagyon egy részét a templomok krónikásai bízták az utókorra.'
  },
  {
    id: 'confession',
    campaignTitle: 'Az elveszett kód – A Jurisics-titok',
    title: 'A harangok és a gyóntatópecsét',
    subtitle: 'Felekezeti egyezség és hamisított kincsjegyzék nyomában',
    themeColor: '#d4bc85',
    startLocationId: 'loc-jakab',
    estimatedMinutes: 55,
    openingMessage:
      'Egy 1711-es Esterházy-arany leltár sötét árnyékot vet Kőszeg egyházi múltjára. Valódi bűntényről van szó, vagy egy ügyes hamisítvány próbálja elterelni a figyelmet a valódi kőszegi örökségről?',
    archivistIntro:
      'Egyháztörténeti nyomvonal: Járd végig Kőszeg három ikonikus templomát és az antikvárium QR-állomását, hogy leleplezd a hamis leltárt.',
    steps: [
      {
        stepIndex: 0,
        id: 'step-con-1',
        title: 'A tizenegy órai harang',
        locationId: 'loc-jakab',
        puzzleId: 'puz-con-1',
        unlockMessageId: 'msg-con-step1',
        historicalFact:
          'A 14. századi templomban nyugszik Jurisics Miklós két gyermeke, tornyából pedig 1532 óta minden nap 11 órakor szól a harang.',
        clueForNextStop:
          'Lépj ki a gótikus főtemplomtól mindössze húsz métert a közvetlen szomszédjához: az 1615-ben boradóból építeni kezdett egykori protestáns, majd katolikus plébániatemplomhoz.'
      },
      {
        stepIndex: 1,
        id: 'step-con-2',
        title: 'A boradós templom levele',
        locationId: 'loc-imre',
        puzzleId: 'puz-con-2',
        unlockMessageId: 'msg-con-step2',
        historicalFact:
          'Az 1615 és 1640 között boradóból épült templom 1673-ban került a katolikusokhoz; késő reneszánsz és gótikus formái különleges ötvözetet alkotnak.',
        clueForNextStop:
          'Sétálj át a tér egyik reneszánsz polgárházának udvarába (Jurisics tér 7.), ahol régi könyvek XVII. polcán és egy QR-táblán vár a 42. oldal.'
      },
      {
        stepIndex: 2,
        id: 'step-con-3',
        title: 'A 42. oldal és a hamisítvány',
        locationId: 'loc-biz-bookshop',
        businessStationId: 'biz-bookshop',
        puzzleId: 'puz-con-3',
        unlockMessageId: 'msg-con-step3',
        historicalFact:
          'A Jurisics tér 7. alatti reneszánsz polgárház homlokzatának 1668-as latin idézete Ottlik Géza Iskola a határon című regényében is megjelenik.',
        clueForNextStop:
          'Hagyd el a középkori teret dél felé a kapuíven át, és állj meg a város legmagasabb, 57 méteres neogótikus templomtornya előtt.'
      },
      {
        stepIndex: 3,
        id: 'step-con-4',
        title: 'Az égbe törő neogótikus torony',
        locationId: 'loc-jezusszive',
        puzzleId: 'puz-con-4',
        historicalFact:
          'Ludwig Schöne bécsi építész tervei alapján 1892–1894 között épült; 57 méteres tornyával Vas vármegye második legnagyobb temploma.',
        clueForNextStop:
          'Térj vissza a belváros középkori szívébe, az 1713-as barokk pestisoszlop talapzatához, ahol a három nyomvonal összeér.'
      },
      {
        stepIndex: 4,
        id: 'step-con-5',
        title: 'A Szentháromság-oszlop pecsétje',
        locationId: 'loc-jurisics-ter',
        puzzleId: 'puz-con-5',
        unlockMessageId: 'msg-con-step5',
        historicalFact:
          'A tér közepén álló 1713-as barokk Szentháromság-szobrot a nagy pestisjárvány túlélése után hálából állították Kőszeg polgárai.',
        clueForNextStop: null
      }
    ],
    finalTheories: [
      {
        id: 'theory-con-forgery',
        title: 'A hamisított leltár leleplezése',
        thesis:
          'Az 1711-es Esterházy-arany leltár 19. századi hamisítvány; a valódi örökség a két szomszédos templom békés egyezsége és a közös emlékezet.',
        epilogue:
          'Sipos Katalin és a Levéltáros hitelesíti a 11-42-57 kódot. A gyóntatópecsét kazettája igazolja, hogy a kőszegi felekezetek közösen óvták a város kincseit.',
        requiresEvidenceIds: ['ev-09', 'ev-10', 'ev-11']
      },
      {
        id: 'theory-con-bells',
        title: 'A tornyok geometriai tengelye',
        thesis:
          'A 14. századi gótikus toronytól az 57 méteres neogótikus toronyig húzott tengely metszi a Szentháromság-oszlopot, kijelölve a város szellemi központját.',
        epilogue:
          'A három egyházi és polgári mérföldkő egyesítésével a Jurisics-kódex utolsó lapja is a helyére kerül.',
        requiresEvidenceIds: ['ev-09', 'ev-12']
      }
    ],
    metaClueReveal:
      'Mindhárom ág egyesülése után összeáll a teljes Kőszeg-kódex: az 1532-es katonai védelem, a polgári-patikai szolidaritás és az egyházi emlékezet együtt alkotják a város élő titkát.'
  }
];
