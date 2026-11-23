export const INITIAL_PUZZLES = [
  // =========================================================================
  // BRANCH 1: MILITARY ('Az ostrom elveszett futára')
  // =========================================================================
  {
    id: 'puz-mil-1',
    type: 'caesar',
    title: 'A várkapitány viaszpecsétes parancsa',
    storyContext:
      'A Jurisics-vár belső udvarán előkerült 1532-es parancs margóján egy ötbetűs, eltolással védett kódszó szerepel: NXOFV. A várkapitány az ABC-ben minden betűt hármasával léptetett előre.',
    prompt: 'Fejtsd meg a NXOFV kódszót (-3 betűeltolással az angol ábécében)!',
    interactiveData: {
      cipherText: 'NXOFV',
      shift: 3,
      direction: 'backward',
      alphabet: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      examplePair: 'D -> A, E -> B'
    },
    acceptableAnswers: ['KULCS', 'kulcs'],
    hints: [
      'Gondold végig: ha kódoláskor +3 betűt léptek előre az ábécében, a visszafejtéshez visszafelé kell lépned.',
      'Vegyük az első betűt: az N előtti harmadik betű az ábécében az M, L, K — tehát K.',
      'A megfejtett magyar főnév ötbetűs, és pontosan azt jelenti, ami egy zárat kinyit: K U _ C S.'
    ],
    solutionDisplay: 'KULCS',
    explanation:
      'A Caesar-eltolás +3 lépést használt (K->N, U->X, L->O, C->F, S->V). Hárommal visszalépve az eredmény a KULCS szó, amely az 1532-es védelmi parancs első kódját jelöli.',
    simplifiedAlternative: {
      prompt: 'Melyik ötbetűs szó rejtőzik az NXOFV mögött, ha N = K és F = C?',
      options: ['KULCS', 'KAPUK', 'TOROK', 'VARAK'],
      answer: 'KULCS',
      explanation: 'Az N->K, X->U, O->L, F->C, V->S helyettesítéssel a KULCS szót kapjuk.'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-01',
    falseClueNote:
      'Vigyázat: Dr. Varga említhet egy vár alatti győri alagutat, de ez 19. századi legenda (téves nyom). A valódi út a külső várfal délnyugati sarka felé vezet.',
    difficultyConfig: {
      felfedezo: { showShiftDial: true, prefilledLetters: ['K', 'S'], decoyLetters: 0 },
      nyomozo: { showShiftDial: true, prefilledLetters: [], decoyLetters: 0 },
      mester: { showShiftDial: false, prefilledLetters: [], decoyLetters: 2 }
    }
  },
  {
    id: 'puz-mil-2',
    type: 'map_coordinate',
    title: 'A kilencszögletű bástya háromszögelése',
    storyContext:
      'A középkori városfal délnyugati sarkán álló bástya formája rendhagyó: egyenes falai pontos szögben törik meg az ostromágyúk tüzét. A távolságmérő vázlat két koordináta-adatot és a bástya oldalainak számát kéri a pont beazonosításához.',
    prompt: 'Hány szögletű (hány oldalú) ez a középkori sarokbástya, és melyik égtáj felőli sarkát védte a városfalnak?',
    interactiveData: {
      targetCoords: { lat: 47.3881338, lng: 16.5395646 },
      radiusMeters: 45,
      mapCenter: { lat: 47.3885, lng: 16.5402 },
      polygons: [
        { id: 'poly-6', label: 'Hatszögletű (6)', sides: 6, quadrant: 'Északkelet' },
        { id: 'poly-8', label: 'Nyolcszögletű (8)', sides: 8, quadrant: 'Délkelet' },
        { id: 'poly-9', label: 'Kilencszögletű (9)', sides: 9, quadrant: 'Délnyugat' },
        { id: 'poly-12', label: 'Tizenkétszögletű (12)', sides: 12, quadrant: 'Északnyugat' }
      ],
      requiredSelectionId: 'poly-9'
    },
    acceptableAnswers: ['9', 'kilenc', 'kilencszögletű', 'poly-9', '9 délnyugat'],
    hints: [
      'A bástya alaprajza páratlan számú oldalból áll, nem a megszokott nyolcszög.',
      'Kőszeg történelmi leírásaiban különleges, egy számjegyű sokszögként említik a délnyugati sarkon.',
      'A helyes szám 8 és 10 között van: pontosan 9 szögletű a falazat.'
    ],
    solutionDisplay: '9 (Kilencszögletű, Délnyugat)',
    explanation:
      'A 13–15. századi sarokbástya kilencszögletű (9 oldalú) alaprajzával védte a városfal délnyugati sarkát.',
    simplifiedAlternative: {
      prompt: 'Válaszd ki a városfal délnyugati sarokbástyájának helyes formáját!',
      options: ['Kilencszögletű (9)', 'Négyzet alakú (4)', 'Hatszögletű (6)', 'Kör alakú'],
      answer: 'Kilencszögletű (9)',
      explanation: 'A délnyugati sarokbástya egyedülálló kilencszögletű kőtorony.'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-02',
    falseClueNote:
      'Ne tévesszen meg a 18. századi átalakításokról szóló jegyzet: a falazat alaprajza ma is az eredeti kilencszögletű törést mutatja.',
    difficultyConfig: {
      felfedezo: { showGridOverlay: true, highlightTargetZone: true },
      nyomozo: { showGridOverlay: true, highlightTargetZone: false },
      mester: { showGridOverlay: false, highlightTargetZone: false }
    }
  },
  {
    id: 'puz-mil-3',
    type: 'architecture_observe',
    title: 'A négyszáz éves emlékív számai',
    storyContext:
      'A déli kaputorony 1932-ben épült az 1880-ban lebontott középkori Alsó-kaputorony helyén. Homlokzata és díszítése az 1532-es ostrom jubileumát hirdeti.',
    prompt: 'Hányadik évfordulóra épült a kaputorony (1932 mínusz 1532), azaz mekkora a két évszám közötti jubileumi szám?',
    interactiveData: {
      observationChecklist: [
        'Keresd meg a kaputorony homlokzatán az 1532-es ostromra utaló emlékjeleket.',
        'Olvasd le a torony átadásának évét: 1932.',
        'Vond ki az ostrom évét az emlékmű építési évéből!'
      ],
      visualMarkers: [
        { label: 'Ostrom éve', value: '1532' },
        { label: 'Torony építése', value: '1932' },
        { label: 'Torony magassága', value: '27 m' }
      ],
      inputUnit: 'évforduló'
    },
    acceptableAnswers: ['400', 'négyszáz', '400.', '400 éves'],
    hints: [
      'A választ az épület két fő történelmi évszámának különbsége adja meg.',
      'Vond ki 1932-ből az 1532-es ostrom évét.',
      'A jubileumi évszám egy kerek százas: 4__.'
    ],
    solutionDisplay: '400',
    explanation:
      'A Hősök kapuja pontosan az 1532-es török ostrom 400. évfordulójára, 1932-ben készült el.',
    simplifiedAlternative: {
      prompt: 'Melyik kerek évfordulóra épült a Hősök kapuja 1932-ben?',
      options: ['400. évforduló', '300. évforduló', '500. évforduló', '250. évforduló'],
      answer: '400. évforduló',
      explanation: '1932 - 1532 = 400 év.'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-03',
    falseClueNote:
      'A torony 27 méteres magassága valós építészeti adat, de a katonai kódhoz a két történelmi évszám különbsége kell.',
    difficultyConfig: {
      felfedezo: { showCalculationHint: true, decoyMarkers: 0 },
      nyomozo: { showCalculationHint: false, decoyMarkers: 1 },
      mester: { showCalculationHint: false, decoyMarkers: 2 }
    }
  },
  {
    id: 'puz-mil-4',
    type: 'timeline_order',
    title: 'A huszonöt napos védelem időrendje',
    storyContext:
      'A Tábornokház hadtörténeti kiállításának iratai összekeveredtek az 1532-es ostromtól az Esterházy-korszakon át a 20. századi emlékévig. Állítsd helyes időrendbe a négy fordulópontot!',
    prompt: 'Rendezd növekvő időrendi sorrendbe a kőszegi katonai védelem négy eseményét!',
    interactiveData: {
      items: [
        { id: 'tl-1', label: 'A török ostrom kezdete és 25 napos védelme (Jurisics Miklós)', yearHint: '1532' },
        { id: 'tl-2', label: 'A katonai parancsnoki épület barokk kiépítése a téren', yearHint: '17. század' },
        { id: 'tl-3', label: 'Az Esterházy család birtokba veszi a kőszegi várat', yearHint: '1695' },
        { id: 'tl-4', label: 'A 400. évfordulós kaputorony felavatása', yearHint: '1932' }
      ],
      correctOrder: ['tl-1', 'tl-2', 'tl-3', 'tl-4']
    },
    acceptableAnswers: ['tl-1,tl-2,tl-3,tl-4', '1532-17sz-1695-1932', '1-2-3-4'],
    hints: [
      'Kezdd a legkorábbi eseménnyel: a 16. századi török ostrommal.',
      'A 17. század eleji-közepi barokk építkezés megelőzi az 1695-ös birtokváltást.',
      'A helyes sorrend: 1532 -> 17. századi épület -> 1695 Esterházy -> 1932 kaputorony.'
    ],
    solutionDisplay: '1532 -> 17. század -> 1695 -> 1932',
    explanation:
      'Az időrend: 1532-es ostrom (25 nap), 17. századi Tábornokház, 1695-től Esterházy-birtok, majd 1932-es emlékév.',
    simplifiedAlternative: {
      prompt: 'Hány napon át tartotta Jurisics Miklós a kőszegi várat 1532 augusztusában?',
      options: ['25 nap', '12 nap', '40 nap', '7 nap'],
      answer: '25 nap',
      explanation: 'A hétszáz védő 25 napon keresztül állt ellen Szulejmán túlerejének.'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-04',
    falseClueNote:
      'Ne téveszd össze a 17. századi épületkort a 18. századi Esterházy-korszakkal — az épület már 1695 előtt állt.',
    difficultyConfig: {
      felfedezo: { showYearHints: true },
      nyomozo: { showYearHints: false },
      mester: { showYearHints: false }
    }
  },
  {
    id: 'puz-mil-5',
    type: 'final_vault_lock',
    title: 'A Lábasház Katonai Páncélzára',
    storyContext:
      'Elérkeztél a dupla árkádos városi levéltárhoz. A páncélkazetta három számtárcsája az összegyűjtött katonai bizonyítékok töredékeit kéri: az ostrom évét, a bástya oldalainak számát és a kaputorony jubileumi számát.',
    prompt: 'Add meg a katonai páncélzár háromrészes kódját (kötőjellel vagy egymás után)!',
    interactiveData: {
      dials: [
        { id: 'dial-1', label: 'Ostrom éve (ev-01)', placeholder: '1532', expected: '1532' },
        { id: 'dial-2', label: 'Bástya oldalai (ev-02)', placeholder: '9', expected: '9' },
        { id: 'dial-3', label: 'Jubileumi különbség (ev-03)', placeholder: '400', expected: '400' }
      ],
      separator: '-'
    },
    acceptableAnswers: ['1532-9-400', '1532-09-400', '15329400', '1532 9 400'],
    hints: [
      'Nyisd meg a Dossziédban az ev-01, ev-02 és ev-03 tárgyak kódtöredékeit.',
      'Az első tárcsa négyjegyű évszám (1532), a második egyjegyű szám, a harmadik egy kerek százas.',
      'A pontos sorrend: 1532 - 9 - 400.'
    ],
    solutionDisplay: '1532-9-400',
    explanation:
      'A három bizonyíték kódtöredéke (1532, 9, 400) kinyitotta a Lábasház katonai páncélzárát, igazolva a futár valódi felszíni útvonalát.',
    simplifiedAlternative: {
      prompt: 'Melyik kombináció egyesíti helyesen az ostrom évét, a Zwinger oldalait és a Hősök kapuja évfordulóját?',
      options: ['1532-9-400', '1711-6-300', '1532-4-200', '1695-9-500'],
      answer: '1532-9-400',
      explanation: '1532 az ostrom éve, 9 a Zwinger oldalainak száma, 400 pedig az 1932-es jubileum.'
    },
    allowSkip: true,
    rewardEvidenceId: null,
    falseClueNote:
      'A 25 napos ostrom az időrendi iratban szerepel, de a páncélzár tárcsái az ev-01, ev-02 és ev-03 töredékeit kérik.',
    difficultyConfig: {
      felfedezo: { showLinkedEvidenceChips: true },
      nyomozo: { showLinkedEvidenceChips: true },
      mester: { showLinkedEvidenceChips: false }
    }
  },

  // =========================================================================
  // BRANCH 2: MERCHANT ('A csempészett bor és a patika titka')
  // =========================================================================
  {
    id: 'puz-mer-1',
    type: 'number_letter',
    title: 'A régi vámsor számkódja',
    storyContext:
      'A Fő tér egykori vámsorának számadáskönyvében egy öt számból álló sorozatot találtál: 3 - 21 - 11 - 15 - 18. A kulcs az egyszerű A=1, B=2, C=3 ... Z=26 ábécés megfeleltetés.',
    prompt: 'Fejtsd meg a 3-21-11-15-18 számsort betűkké alakítva (A=1..Z=26)!',
    interactiveData: {
      numbers: [3, 21, 11, 15, 18],
      alphabetType: 'A=1..Z=26',
      delimiter: '-',
      referenceTableSample: 'A=1, C=3, K=11, O=15, R=18, U=21'
    },
    acceptableAnswers: ['CUKOR', 'cukor'],
    hints: [
      'Minden szám az angol ábécé (A–Z) sorszámának felel meg: 1=A, 2=B, 3=C...',
      'A 3-as a C, a 21-es az U, a 11-es a K betű.',
      'A megfejtett édes szó öt betűből áll, és a teázóban lesz rá szükséged: C U K _ R.'
    ],
    solutionDisplay: 'CUKOR',
    explanation:
      'A 3=C, 21=U, 11=K, 15=O, 18=R számok a CUKOR szót adják ki — ez vezeti el a nyomozót a kávézói jelszóhoz.',
    simplifiedAlternative: {
      prompt: 'Melyik ötbetűs szót adja ki a 3-21-11-15-18 számsor, ha 3=C és 11=K?',
      options: ['CUKOR', 'BOROK', 'EZUST', 'PATIK'],
      answer: 'CUKOR',
      explanation: 'A C-U-K-O-R betűk sorszáma pontosan 3, 21, 11, 15, 18.'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-05',
    falseClueNote:
      'Ne a 742-es iktatószámot próbáld betűkké alakítani — az majd a végső zár egyik száma lesz.',
    difficultyConfig: {
      felfedezo: { showFullAlphabetHelper: true },
      nyomozo: { showFullAlphabetHelper: false },
      mester: { showFullAlphabetHelper: false }
    }
  },
  {
    id: 'puz-mer-2',
    type: 'logic_deduction',
    title: 'Az Íródeák Kávézó titkos rendelése (Tesztállomás A)',
    storyContext:
      'Megérkeztél a szimulált A-szintű partnerállomásra, az Íródeák Kávézóba. Horváth Máté pincér csak annak adja ki a pult alatti nyugtát, aki a pontos jelszó-rendelést mondja vagy választja ki.',
    prompt: 'Állítsd össze vagy válaszd ki a pontos titkos jelszót a pincér számára (vásárlásra nincs szükség)!',
    interactiveData: {
      isSimulatedStation: true,
      businessStationId: 'biz-cafe',
      expectedPhrase: 'Egy teát kérek tejjel, hat cukorral.',
      clues: [
        'Az ital nem kávé és nem bor, hanem főzet (tea).',
        'Fehér adalékkal kérik, amely a viaszpecsét színére utal (tejjel).',
        'A cukrok száma annyi, ahány betűs a KŐSZEG szó (6 = hat cukorral).'
      ],
      choices: [
        'Egy feketét kérek két cukorral.',
        'Egy teát kérek tejjel, hat cukorral.',
        'Egy forró csokit kérek tejszínhabbal.',
        'Egy teát kérek citrommal, négy cukorral.'
      ]
    },
    acceptableAnswers: [
      'Egy teát kérek tejjel, hat cukorral.',
      'egy teat kerek tejjel hat cukorral',
      'hat cukorral'
    ],
    hints: [
      'Olvasd el az állomás leírását és a Fő téren kapott CUKOR nyomot.',
      'A jelszó egy tearendelés tejjel és pontosan annyi cukorral, ahány betűből áll Kőszeg neve (6).',
      'A teljes mondat: "Egy teát kérek tejjel, hat cukorral."'
    ],
    solutionDisplay: 'Egy teát kérek tejjel, hat cukorral.',
    explanation:
      'Horváth Máté a pontos jelszó hallatán azonnal átadta a pult alatti 6-os kóddal jelölt tanúnyugtát.',
    simplifiedAlternative: {
      prompt: 'Hány kockacukorral kéri a futár a teát a jelszó szerint?',
      options: ['6 (hat cukorral)', '2 (két cukorral)', '4 (négy cukorral)', '0 (cukor nélkül)'],
      answer: '6 (hat cukorral)',
      explanation: 'A pontos jelszó: "Egy teát kérek tejjel, hat cukorral."'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-06',
    falseClueNote:
      'Tesztállomás A szabály: valódi rendelés leadása vagy vásárlás egyáltalán nem szükséges, a digitális párbeszéd önmagában is teljes értékű.',
    difficultyConfig: {
      felfedezo: { showKeywordHighlights: true },
      nyomozo: { showKeywordHighlights: false },
      mester: { showKeywordHighlights: false }
    }
  },
  {
    id: 'puz-mer-3',
    type: 'merchant_ledger',
    title: 'A jezsuita patika gyógynövény-főkönyve',
    storyContext:
      'Az Arany Egyszarvú Patikamúzeumban előkerült a 18. századi officina számlakönyve. A gyógynövények ára és a Keller-féle borszállítás összege között pontos hiány mutatkozik — ez az összeg a szegénykórházi alapítványba vándorolt, és a patika alapítási évét rejti.',
    prompt: 'Ellenőrizd a főkönyvi tételeket: melyik évben nyílt meg a jezsuita patika, és mennyi az eltérés (rejtett ezüsttallér) a könyvelésben?',
    interactiveData: {
      ledgerRows: [
        { item: 'Kamilla és zsálya szárítmány (drogpadlás)', debit: 420, credit: 420 },
        { item: 'Keller-féle gyógybor-szállítmány', debit: 850, credit: 850 },
        { item: 'Ismeretlen gyógyalapítványi tétel', debit: 1743, credit: 0 }
      ],
      questionType: 'balance_sum',
      expectedTotalMissing: 1743
    },
    acceptableAnswers: ['1743', '1743 tallér', '1743-ban'],
    hints: [
      'Nézd meg a számlakönyv jobb és bal oldala (tartozik / követel) közötti különbséget.',
      'Az első két sor nullára egyenlítődik ki, csak a harmadik sorban maradt fedezetlen összeg.',
      'Ez az összeg megegyezik a jezsuita patika megnyitásának évével: 174_.'
    ],
    solutionDisplay: '1743',
    explanation:
      'A könyvelésben pontosan 1743 ezüsttallérnyi fedezetlen tétel mutatott rá a jezsuita patika 1743-as alapítási évére.',
    simplifiedAlternative: {
      prompt: 'Melyik évben nyílt meg a jezsuita rendházban az Arany Egyszarvú patika?',
      options: ['1743', '1665', '1880', '1932'],
      answer: '1743',
      explanation: 'A patika 1743-ban nyílt meg a jezsuita rendházban (1777-ben költözött mai helyére).'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-07',
    falseClueNote:
      'Bár a házban 1665 és 1983 között folyt gyógyítás, a főkönyvi kódtöredék a jezsuita officina 1743-as megnyitási éve.',
    difficultyConfig: {
      felfedezo: { showRowSubtotals: true },
      nyomozo: { showRowSubtotals: false },
      mester: { showRowSubtotals: false }
    }
  },
  {
    id: 'puz-mer-4',
    type: 'symbol_pattern',
    title: 'A háromszínű pecsételő kód (Tesztállomás B)',
    storyContext:
      'Az Arany Cukrászdában (Tesztállomás B) őrzött lezárt borítékon három viaszpecsét sorakozik egymás mellett: egy Arany kehely, egy Bordó szőlőfürt és egy Kék pajzs. Állítsd be a pecsétek helyes sorrendjét a szimbólum-zárban!',
    prompt: 'Válaszd ki a három viaszpecsét pontos sorrendjét (kezdőbetűk: A-B-K)!',
    interactiveData: {
      isSimulatedStation: true,
      businessStationId: 'biz-pastry',
      symbols: [
        { id: 'sym-arany', label: 'Arany Kehely', code: 'A', colorHex: '#d4bc85' },
        { id: 'sym-bordo', label: 'Bordó Szőlő', code: 'B', colorHex: '#8b2635' },
        { id: 'sym-kek', label: 'Kék Pajzs', code: 'K', colorHex: '#1e4e79' },
        { id: 'sym-zold', label: 'Zöld Levél (csali)', code: 'Z', colorHex: '#2e6f40' }
      ],
      expectedSequence: ['sym-arany', 'sym-bordo', 'sym-kek'],
      expectedCode: 'ABK'
    },
    acceptableAnswers: ['ABK', 'A-B-K', 'arany-bordo-kek', 'arany bordó kék', 'sym-arany,sym-bordo,sym-kek'],
    hints: [
      'A zöld levél nem tartozik a hivatalos háromszínű pecséthez — csak az Arany, Bordó és Kék kell.',
      'Kezdj a céh nevéhez illő Arany színnel, majd jöjjön a kőszegi bor színe (Bordó), végül a városi Kék.',
      'A három betű egymás után: A - B - K.'
    ],
    solutionDisplay: 'ABK (Arany - Bordó - Kék)',
    explanation:
      'A háromszínű pecsét (Arany - Bordó - Kék) feltörése igazolta a Tesztállomás B borítékjának eredetiségét.',
    simplifiedAlternative: {
      prompt: 'Melyik három szín sorrendje nyitja a B-állomás borítékját?',
      options: ['Arany - Bordó - Kék (ABK)', 'Zöld - Kék - Arany (ZKA)', 'Bordó - Zöld - Kék (BZK)', 'Kék - Arany - Zöld (KAZ)'],
      answer: 'Arany - Bordó - Kék (ABK)',
      explanation: 'A pecsételő kód az Arany, Bordó és Kék sorrendje (ABK).'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-08',
    falseClueNote:
      'A zöld levél pecsét egy téves minta a kirakatban; a boríték három színe az Arany, a Bordó és a Kék.',
    difficultyConfig: {
      felfedezo: { hideDecoySymbol: true },
      nyomozo: { hideDecoySymbol: false },
      mester: { hideDecoySymbol: false }
    }
  },
  {
    id: 'puz-mer-5',
    type: 'final_vault_lock',
    title: 'A Városkúti Kereskedő-széf',
    storyContext:
      'A Városháza előtti 1766-os copf díszkút peremén találkoznak Kellerék kereskedelmi nyomai. A díszkút alatti kis bronzkazetta három adatot kér a dossziédból: a Fő téri iktatószámot, a kávézói cukorszámot és a patika alapítási évét.',
    prompt: 'Üsd be a kereskedő-széf kombinációját (iktatószám - cukorszám - patika éve)!',
    interactiveData: {
      dials: [
        { id: 'dial-1', label: 'Iktatószám (ev-05)', placeholder: '742', expected: '742' },
        { id: 'dial-2', label: 'Cukorszám (ev-06)', placeholder: '6', expected: '6' },
        { id: 'dial-3', label: 'Patika éve (ev-07)', placeholder: '1743', expected: '1743' }
      ],
      separator: '-'
    },
    acceptableAnswers: ['742-6-1743', '742-06-1743', '74261743', '742 6 1743'],
    hints: [
      'Nézd meg a dossziédban az ev-05, ev-06 és ev-07 tárgyak kódtöredékeit.',
      'Az első szám háromjegyű (742), a második egyjegyű, a harmadik a jezsuita patika alapítási éve.',
      'A pontos kombináció: 742 - 6 - 1743.'
    ],
    solutionDisplay: '742-6-1743',
    explanation:
      'A 742-6-1743 kód feltárta Keller Anna családjának titkát: az elrejtett ezüstöt valójában a patikán keresztül jótékony városi célra fordították.',
    simplifiedAlternative: {
      prompt: 'Melyik kombináció nyitja a Városkúti kereskedő-széfet?',
      options: ['742-6-1743', '1766-4-1532', '742-2-1665', '500-6-1880'],
      answer: '742-6-1743',
      explanation: '742 az iktatószám, 6 a cukrok száma, 1743 pedig a jezsuita patika nyitási éve.'
    },
    allowSkip: true,
    rewardEvidenceId: null,
    falseClueNote:
      'A Városkút 1766-ban épült, de a kazetta zárja a kereskedelmi lánc korábbi három kódtöredékét kéri.',
    difficultyConfig: {
      felfedezo: { showLinkedEvidenceChips: true },
      nyomozo: { showLinkedEvidenceChips: true },
      mester: { showLinkedEvidenceChips: false }
    }
  },

  // =========================================================================
  // BRANCH 3: CONFESSION ('A harangok és a gyóntatópecsét')
  // =========================================================================
  {
    id: 'puz-con-1',
    type: 'image_match',
    title: 'A tizenegy órai harang és a gótikus freskó',
    storyContext:
      'A Szent Jakab-templomban 1937-ben tárták fel a 15. századi középkori freskókat, tornyában pedig Magyarországon egyedülálló módon minden nap 11 órakor szól a harang az 1532-es ostrom emlékére.',
    prompt: 'Párosítsd a helyes történelmi képet és add meg, hány órakor szólal meg itt a híres emlékharang!',
    interactiveData: {
      galleryOptions: [
        {
          id: 'img-jakab',
          label: '14. századi gótikus harangtorony (11 órai harangszó)',
          image: '/images/attractions/Jakab2.jpg',
          detail: 'Szent Kristóf freskó és Garai zárókő'
        },
        {
          id: 'img-jezus',
          label: '1894-es neogótikus főtemplom (57 m torony)',
          image: '/images/jezus_szive_templom.jpg',
          detail: 'Ludwig Schöne tervei alapján'
        },
        {
          id: 'img-varoskut',
          label: '1766-os copf díszkút Mária-szoborral',
          image: '/images/attractions/varoskut.jpg',
          detail: 'Városháza előtti kút'
        }
      ],
      expectedImageId: 'img-jakab',
      expectedHour: '11'
    },
    acceptableAnswers: ['11', '11 óra', '11:00', 'tizenegy', 'img-jakab'],
    hints: [
      'A török elvonulásának emlékére itt nem délben, hanem egy órával korábban húzzák meg a harangot.',
      'A képek közül a középkori, alacsonyabb tornyú gótikus templom képe tartozik ide.',
      'A keresett óraszám a 11 (tizenegy óra).'
    ],
    solutionDisplay: '11 (Szent Jakab-templom)',
    explanation:
      'A Szent Jakab-templom tornyában 1532 óta minden nap 11 órakor szólal meg a harang a török elvonulásának órájában.',
    simplifiedAlternative: {
      prompt: 'Hány órakor szólal meg Kőszegen minden nap a híres ostrom-emlékező harangszó?',
      options: ['11:00-kor', '12:00-kor', '15:00-kor', '09:00-kor'],
      answer: '11:00-kor',
      explanation: 'Kőszegen egyedülálló módon délelőtt 11 órakor szólal meg a harang.'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-09',
    falseClueNote:
      'Ne téveszd össze a 19. századi hatalmas neogótikus templommal a Fő téren — a harangszó hagyománya a régi, 14. századi templomhoz kötődik.',
    difficultyConfig: {
      felfedezo: { showImageCaptions: true },
      nyomozo: { showImageCaptions: false },
      mester: { showImageCaptions: false }
    }
  },
  {
    id: 'puz-con-2',
    type: 'encrypted_letter',
    title: 'A boradós templom titkos levele',
    storyContext:
      'A Szent Imre-templom 1615-ben épülni kezdő falai között a protestáns és katolikus közösség lelkészei egy helyettesítéses kódlevélben hagytak hátra egy kulcsszót: X M Q X R K X M.',
    prompt: 'Fejtsd meg a helyettesítéses kódszót (X=E, M=G, R=Z)!',
    interactiveData: {
      cipherMessage: 'X M Q X R K X M',
      substitutionHints: [
        { cipher: 'X', plain: 'E' },
        { cipher: 'M', plain: 'G' },
        { cipher: 'R', plain: 'Z' }
      ],
      hintNote: 'A 8 betűs magyar szó azt jelenti: két fél békés megállapodása (ékezet nélkül).'
    },
    acceptableAnswers: ['EGYEZSEG', 'EGYEZSÉG', 'egyezseg', 'egyezség'],
    hints: [
      'Írd be az ismert betűket: E G _ E Z _ E G.',
      'A két hiányzó betű (Q és K) egy ismert magyar főnévvé egészíti ki a mintát.',
      'A megoldás a békés megállapodás szava: EGYEZSEG (Egyezség).'
    ],
    solutionDisplay: 'EGYEZSÉG',
    explanation:
      'A X=E, M=G, Q=Y, R=Z, K=S helyettesítéssel az EGYEZSÉG szó áll össze, amely az 1615–1673 közötti felekezeti átmenet békés megőrzését jelképezi.',
    simplifiedAlternative: {
      prompt: 'Melyik magyar szó adja ki az E G _ E Z _ E G mintát?',
      options: ['EGYEZSÉG', 'ELRENDEL', 'EREDETEK', 'EMLÉKEK'],
      answer: 'EGYEZSÉG',
      explanation: 'Az E-G-Y-E-Z-S-É-G szó illeszkedik pontosan a nyolcbetűs mintába.'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-10',
    falseClueNote:
      'A 1673-as átadási dátum fontos történelmi tény, de a kódlevél szöveges jelszava az EGYEZSÉG.',
    difficultyConfig: {
      felfedezo: { prefillVowels: true },
      nyomozo: { prefillVowels: false },
      mester: { prefillVowels: false }
    }
  },
  {
    id: 'puz-con-3',
    type: 'evidence_link',
    title: 'A 42. oldal és a hamis leltár összevetése (Tesztállomás C)',
    storyContext:
      'A Jurisics Antikváriumban (Tesztállomás C) Sipos Katalin egy digitális könyvoldal-kivonatot és egy gyanús 1711-es Esterházy-leltárt tett eléd. Csak egyetlen adatpár bizonyítja egyértelműen, melyik irat a valódi és hányadik oldalon található a kulcs!',
    prompt: 'Válaszd ki az összetartozó valódi bizonyíték-párt (és add meg a könyvoldal számát)!',
    interactiveData: {
      isSimulatedStation: true,
      businessStationId: 'biz-bookshop',
      cards: [
        { id: 'card-a', title: 'XVII. polc – 42. oldal széljegyzete', tag: 'Valódi nyom' },
        { id: 'card-b', title: '1711-es gépi papíros Esterházy-leltár', tag: 'Gyanús irat' },
        { id: 'card-c', title: 'Vár alatti győri alagút-vázlat', tag: 'Legenda' },
        { id: 'card-d', title: '1615-ös boradós templomi megegyezés', tag: 'Valódi nyom' }
      ],
      correctPair: ['card-a', 'card-d'],
      expectedPageNumber: '42'
    },
    acceptableAnswers: ['42', '42. oldal', 'card-a,card-d', 'XVII-42'],
    hints: [
      'Szűrd ki a két hamis vagy legendán alapuló iratot (1711-es hamis leltár és a győri alagút).',
      'Az antikvárius üzenete szerint a kulcs a XVII. polcon, egy kétjegyű oldalszámon van.',
      'A keresett oldalszám: 42.'
    ],
    solutionDisplay: '42 (XVII. polc – 42. oldal + 1615-ös egyezség)',
    explanation:
      'Az 1711-es leltár papírja 1840 utáni hamisítvány volt; a 42. oldal jegyzete és az 1615-ös irat együtt igazolta a valódi nyomot.',
    simplifiedAlternative: {
      prompt: 'Hányadik oldalon található a valódi széljegyzet a Jurisics Antikvárium kiemelt kötetében?',
      options: ['42. oldal', '11. oldal', '99. oldal', '17. oldal'],
      answer: '42. oldal',
      explanation: 'A kiemelt kötet 42. oldala őrzi az egyházi-polgári pecsét hivatkozását.'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-11',
    falseClueNote:
      'Az 1711-es Esterházy-arany leltár (ev-rh-2) szándékos hamisítvány — jelöld téves nyomként a dossziédban!',
    difficultyConfig: {
      felfedezo: { showTagHints: true },
      nyomozo: { showTagHints: false },
      mester: { showTagHints: false }
    }
  },
  {
    id: 'puz-con-4',
    type: 'architecture_observe',
    title: 'A neogótikus torony mérete',
    storyContext:
      'A Fő téren magasodó Jézus Szíve-templom 1892 és 1894 között épült Ludwig Schöne tervei alapján. Tornya messziről látszik, színes üvegablakai pedig helyi mecénás családok nevét őrzik.',
    prompt: 'Hány méter magas a Jézus Szíve-templom neogótikus főtornya?',
    interactiveData: {
      observationChecklist: [
        'Állj meg a Fő téri bélletes neogótikus főkapu előtt.',
        'Tekints fel a csúcsíves toronysisak csúcsára.',
        'Olvasd le a toronymagasságot a helyszíni ismertetőből vagy építészeti adatokból.'
      ],
      visualMarkers: [
        { label: 'Építés évei', value: '1892–1894' },
        { label: 'Építész', value: 'Ludwig Schöne' },
        { label: 'Toronymagasság', value: '57 m' }
      ],
      inputUnit: 'méter'
    },
    acceptableAnswers: ['57', '57 m', '57 méter', 'ötvenhét'],
    hints: [
      'A torony 50 és 60 méter közötti magasságával Vas vármegye második legnagyobb temploma.',
      'A két számjegy összege 12 (5 + 7).',
      'A pontos toronymagasság: 57 méter.'
    ],
    solutionDisplay: '57 méter',
    explanation:
      'A Jézus Szíve-templom pontosan 57 méter magas tornya zárja le az építészeti megfigyelési sort.',
    simplifiedAlternative: {
      prompt: 'Milyen magas a Jézus Szíve-templom tornya?',
      options: ['57 méter', '27 méter', '82 méter', '35 méter'],
      answer: '57 méter',
      explanation: 'A neogótikus főtemplom tornya 57 méter magas (míg a Hősök kapuja 27 méter).'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-12',
    falseClueNote:
      'A 27 méter a Hősök kapujának magassága, ne keverd össze a 57 méteres főtemplommal!',
    difficultyConfig: {
      felfedezo: { showHeightRange: true },
      nyomozo: { showHeightRange: false },
      mester: { showHeightRange: false }
    }
  },
  {
    id: 'puz-con-5',
    type: 'final_vault_lock',
    title: 'A Szentháromság-oszlop Gyóntatózára',
    storyContext:
      'A Jurisics tér közepén álló 1713-as Szentháromság-szobornál egyesül a három egyházi-polgári kulcs: a Szent Jakab-harangszó órája, az antikváriusi könyvoldal száma és a Jézus Szíve-templom toronymagassága.',
    prompt: 'Add meg a gyóntatópecsét végső háromrészes kódját (harangóra - könyvoldal - toronymagasság)!',
    interactiveData: {
      dials: [
        { id: 'dial-1', label: 'Harangszó órája (ev-09)', placeholder: '11', expected: '11' },
        { id: 'dial-2', label: 'Könyvoldal (ev-11)', placeholder: '42', expected: '42' },
        { id: 'dial-3', label: 'Toronymagasság (ev-12)', placeholder: '57', expected: '57' }
      ],
      separator: '-'
    },
    acceptableAnswers: ['11-42-57', '114257', '11 42 57'],
    hints: [
      'Keresd ki a Dossziédban az ev-09, ev-11 és ev-12 bizonyítékok kódtöredékeit.',
      'Mindhárom szám pontosan kétjegyű.',
      'A helyes sorrend: 11 - 42 - 57.'
    ],
    solutionDisplay: '11-42-57',
    explanation:
      'A 11-42-57 kód felnyitotta a gyóntatópecsét kazettáját, felfedve, hogy a város felekezetei közösen őrizték meg Kőszeg szellemi örökségét.',
    simplifiedAlternative: {
      prompt: 'Melyik kombináció egyesíti a 11 órai harangszót, a 42. könyvoldalt és az 57 méteres tornyot?',
      options: ['11-42-57', '12-17-27', '11-16-94', '15-32-11'],
      answer: '11-42-57',
      explanation: '11 óra, 42. oldal, 57 méter.'
    },
    allowSkip: true,
    rewardEvidenceId: null,
    falseClueNote:
      'Az 1615-ös évszám az egyezség dátuma, a végső háromtárcsás zár azonban a három kétjegyű számot (11, 42, 57) kéri.',
    difficultyConfig: {
      felfedezo: { showLinkedEvidenceChips: true },
      nyomozo: { showLinkedEvidenceChips: true },
      mester: { showLinkedEvidenceChips: false }
    }
  },

  // =========================================================================
  // SEASONAL CHALLENGES (4 seasons: spring, summer, autumn, winter)
  // =========================================================================
  {
    id: 'puz-seas-spring',
    type: 'seasonal_challenge',
    season: 'spring',
    title: 'Tavaszi Kódex: A Szőlő Jövésének Könyve',
    storyContext:
      'Kőszegen 1740 óta minden tavasszal, Szent György napján (április 24.) rajzolják be az új szőlőhajtásokat a városi könyvbe. A tavaszi archívum pecsétje az áprilisi napot kérdezi.',
    prompt: 'Melyik hónapban (hónapszám) és hányadikán ünneplik Kőszegen a Szőlő Jövésének napját? (Add meg a 0424 vagy 24 számot!)',
    interactiveData: {
      season: 'spring',
      locationId: 'loc-jurisics-ter',
      digitalAlternativeNote: 'Esős időben vagy ünnepnapon kívül a digitális rajzlapról is leolvasható.',
      options: ['04-24 (Április 24.)', '05-01 (Május 1.)', '03-15 (Március 15.)', '06-21 (Június 21.)']
    },
    acceptableAnswers: ['04-24', '0424', '24', 'április 24', '04-24 (Április 24.)'],
    hints: [
      'Szent György napja tavasz közepére, a negyedik hónapba esik.',
      'Április huszonnegyedike a kőszegi szőlősgazdák jeles napja 1740 óta.',
      'A helyes kód: 04-24.'
    ],
    solutionDisplay: '04-24 (Április 24.)',
    explanation:
      'A Szőlő Jövésének Könyve 1740 óta őrzi az április 24-én bemutatott szőlőhajtások rajzait.',
    simplifiedAlternative: {
      prompt: 'Melyik napon rajzolják be a szőlőhajtásokat a kőszegi Szőlő Jövésének Könyvébe?',
      options: ['Április 24.', 'Május 15.', 'Március 1.', 'Június 10.'],
      answer: 'Április 24.',
      explanation: 'Szent György napján, április 24-én tartják a történelmi szőlőmustrát.'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-seas-spring',
    falseClueNote: 'Az 1740-es év a könyv alapítási éve, a szezonális kód pedig a naptári dátumot kéri.',
    difficultyConfig: {
      felfedezo: { showSeasonDateHint: true },
      nyomozo: { showSeasonDateHint: false },
      mester: { showSeasonDateHint: false }
    }
  },
  {
    id: 'puz-seas-summer',
    type: 'seasonal_challenge',
    season: 'summer',
    title: 'Nyári Kódex: A Fő Téri Napóra Árnyéka',
    storyContext:
      'Nyári délelőttökön a Fő tér kövezetén a Jézus Szíve-templom tornyának árnyéka pontosan a harangszó pillanatában metszi a régi vámsor vonalát.',
    prompt: 'Hány órakor találkozik a kőszegi harangszó hangja a nyári délelőtti árnyéktáblával?',
    interactiveData: {
      season: 'summer',
      locationId: 'loc-foter',
      digitalAlternativeNote: 'Felhős időben az interaktív árnyékszimulátorral is megoldható.',
      options: ['11:00', '12:00', '14:00', '09:00']
    },
    acceptableAnswers: ['11', '11:00', 'tizenegy'],
    hints: [
      'Ugyanaz a kőszegi óraszám, amely 1532 óta a város védjegye.',
      'Nem délben, hanem egy órával előtte szól a harang.',
      'A nyári árnyékkód: 11:00.'
    ],
    solutionDisplay: '11:00',
    explanation:
      'A 11 órai harangszó a nyári szabadtéri játékok során is a város fő időjelzője.',
    simplifiedAlternative: {
      prompt: 'Melyik délelőtti órában szólal meg Kőszeg történelmi harangja?',
      options: ['11:00', '12:00', '10:00', '13:00'],
      answer: '11:00',
      explanation: 'A kőszegi 11 órai harangszó egész évben 11:00-kor emlékeztet 1532-re.'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-seas-summer',
    falseClueNote: 'A szökőkút zenéje óránként változhat, de a toronyharang történelmi időpontja állandó.',
    difficultyConfig: {
      felfedezo: { showClockMarker: true },
      nyomozo: { showClockMarker: false },
      mester: { showClockMarker: false }
    }
  },
  {
    id: 'puz-seas-autumn',
    type: 'seasonal_challenge',
    season: 'autumn',
    title: 'Őszi Kódex: A Várkapu Szüreti Dézsmája',
    storyContext:
      'Az őszi Kőszegi Szüret idején a Jurisics-vár kapuján behozott must minden tizedik akója után rovásjel került a fagerendára. Hány százalékot jelent a régi dézsma?',
    prompt: 'Hány százalékos adót jelentett történelmileg a dézsma (tized)?',
    interactiveData: {
      season: 'autumn',
      locationId: 'loc-var',
      digitalAlternativeNote: 'A várudvar zárása után a külső kapuzat mellett lévő leírásból is megoldható.',
      options: ['10%', '20%', '5%', '25%']
    },
    acceptableAnswers: ['10', '10%', 'tíz', 'tíz százalék'],
    hints: [
      'A "dézsma" szó jelentése: tizedrész.',
      'Ha tíz hordóból egyet kell leadni, az pontosan hány százalék?',
      'A megoldás: 10%.'
    ],
    solutionDisplay: '10%',
    explanation:
      'A dézsma (tized) 10%-os terményadót jelentett, amely Kőszeg szőlőművelő hagyományainak is alapja volt.',
    simplifiedAlternative: {
      prompt: 'Mit jelent a dézsma kifejezés a régi szüreti számadásokban?',
      options: ['10% (tizedrész)', '50% (fele)', '2% (ötvened)', '33% (harmad)'],
      answer: '10% (tizedrész)',
      explanation: 'A dézsma minden tizedik egységnyi termény (10%) beszolgáltatását jelentette.'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-seas-autumn',
    falseClueNote: 'A boradó és a dézsma nem ugyanaz: a dézsma mindig pontosan egy tizedet (10%) jelöl.',
    difficultyConfig: {
      felfedezo: { showFractionHint: true },
      nyomozo: { showFractionHint: false },
      mester: { showFractionHint: false }
    }
  },
  {
    id: 'puz-seas-winter',
    type: 'seasonal_challenge',
    season: 'winter',
    title: 'Téli Kódex: Adventi Visszhang a Toronyból',
    storyContext:
      'A decemberi hóesésben a Szent Jakab-templom körüli szűk utcák visszaverik a harangok hangját. Hányadik hónaphoz kötődik az adventi kódex?',
    prompt: 'Add meg a téli adventi kódex hónapszámát (1–12 között)!',
    interactiveData: {
      season: 'winter',
      locationId: 'loc-jakab',
      digitalAlternativeNote: 'Hideg téli estéken a telefonos audio- és levéltári kártyáról kintről is teljesíthető.',
      options: ['12 (December)', '11 (November)', '01 (Január)', '02 (Február)']
    },
    acceptableAnswers: ['12', 'december', '12 (December)'],
    hints: [
      'Az év utolsó hónapjáról van szó.',
      'A tizenkettedik hónap őrzi a téli adventi visszhangot.',
      'A keresett szám: 12.'
    ],
    solutionDisplay: '12 (December)',
    explanation:
      'A 12. hónap (december) adventi visszhangja zárja le a négyévszakos kőszegi archívumot.',
    simplifiedAlternative: {
      prompt: 'Hányadik hónap az évben december?',
      options: ['12.', '11.', '10.', '1.'],
      answer: '12.',
      explanation: 'December az év 12. hónapja.'
    },
    allowSkip: true,
    rewardEvidenceId: 'ev-seas-winter',
    falseClueNote: 'Bár az advent november végén is elkezdődhet, a téli kódex az év utolsó hónapjához (12) kötődik.',
    difficultyConfig: {
      felfedezo: { showMonthHint: true },
      nyomozo: { showMonthHint: false },
      mester: { showMonthHint: false }
    }
  }
];
