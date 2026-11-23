export const INITIAL_LOCATIONS = [
  {
    id: 'loc-var',
    name: 'Jurisics-vár',
    address: '9730 Kőszeg, Rajnis utca 9.',
    coords: { lat: 47.389692, lng: 16.538482 },
    image: '/images/attractions/attraction-1/jurisics_var_sunset.jpg',
    type: 'landmark',
    environment: 'vegyes',
    accessibility: 'A várudvar és a földszinti kiállítóterek akadálymentesen megközelíthetők.',
    hours: 'Szept–Máj: K-V 10:00–17:00 | Jún–Aug: H-V 10:00–17:00',
    shortHistory:
      'A 13. században alapított erődítmény az 1532-es ostrom révén vált halhatatlanná: Jurisics Miklós mintegy hétszáz védővel huszonöt napon át tartotta fel Szulejmán szultán túlerejét. A belső udvar árkádjai és a nyugati torony ma is őrzik az ostrom és az Esterházy-korszak nyomait.',
    architecturalClue:
      'A belső udvar kapuzata feletti kőcímert és az árkádos körfolyosó boltíveit érdemes megfigyelni.',
    fallbackNote: 'A belső udvar és a várfal külső sétánya zárva tartáskor is megközelíthető.',
    isBusinessStation: false,
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'loc-jurisics-ter',
    name: 'Jurisics tér',
    address: '9730 Kőszeg, Jurisics tér',
    coords: { lat: 47.3880254, lng: 16.5415153 },
    image: '/images/attractions/jurisics_ter.jpg',
    type: 'landmark',
    environment: 'kültéri',
    accessibility: 'Teljesen akadálymentes, sík burkolatú történelmi főtér.',
    hours: '0–24',
    shortHistory:
      'Kőszeg középkori piactere és történelmi szíve, amelyet gótikus, reneszánsz és barokk polgárházak szegélyeznek. Közepén az 1713-as nagy pestisjárvány után hálából emelt barokk Szentháromság-szobor áll, amely a város fogadalmi emlékezete.',
    architecturalClue:
      'A pestisoszlop talapzatán látható védőszentek (Szent Sebestyén, Szent Rókus, Szent Flórián) és a római számok őrzik az építés évét.',
    fallbackNote: 'Mindig nyitott közterület.',
    isBusinessStation: false,
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'loc-hosok',
    name: 'Hősök kapuja',
    address: '9730 Kőszeg, Jurisics tér 2.',
    coords: { lat: 47.3886545, lng: 16.5411174 },
    image: '/images/hosok_tornya.jpg',
    type: 'landmark',
    environment: 'vegyes',
    accessibility: 'A kapu alatti átjáró akadálymentes, a 27 méteres torony panorámafolyosójára szűk lépcső vezet.',
    hours: 'K–V 10:00–17:00',
    shortHistory:
      'Az 1880-ban lebontott középkori Alsó-kaputorony helyén, az 1532-es török ostrom 400. évfordulójára, 1932-ben emelt eklektikus kaputorony. A várfal déli bejáratát őrző építmény homlokzata és címerei a négyszáz éves védelemnek állítanak emléket.',
    architecturalClue:
      'Figyeld meg a déli és északi homlokzaton látható évszámokat (1532–1932), valamint a kapuíven elhelyezett városi címert.',
    fallbackNote: 'A kapu alatti átjáró és a homlokzati feliratok 0–24 órában láthatók.',
    isBusinessStation: false,
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'loc-foter',
    name: 'Fő tér',
    address: '9730 Kőszeg, Fő tér',
    coords: { lat: 47.3883538, lng: 16.5421414 },
    image: '/images/fo_ter.jpg',
    type: 'landmark',
    environment: 'kültéri',
    accessibility: 'Sík, akadálymentes városi közterület.',
    hours: '0–24',
    shortHistory:
      'A városközpont tágas polgári tere a 19. század végén nyerte el mai képét a korábbi vámsor bontása után. Egykor itt húzódott a várfalon kívüli kereskedelmi zóna és a vámhatár, ahol a bor- és áruszállítók elszámoltak a város bíráival.',
    architecturalClue:
      'A tér tengelye és a környező polgárházak homlokzati szimmetriája a régi vámsor vonalát rajzolja ki.',
    fallbackNote: 'Mindig szabadon bejárható.',
    isBusinessStation: false,
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'loc-jakab',
    name: 'Szent Jakab-templom',
    address: '9730 Kőszeg, Rajnis utca 4.',
    coords: { lat: 47.3894462, lng: 16.5405413 },
    image: '/images/attractions/Jakab2.jpg',
    type: 'landmark',
    environment: 'beltéri/külső',
    accessibility: 'A bejáratnál gótikus kőküszöb található, korlátozottan akadálymentes.',
    hours: 'Miserend és napközbeni nyitvatartás',
    shortHistory:
      'Kőszeg legrégebbi, 14. századi gótikus temploma, amelynek falai között nyugszik Jurisics Miklós két gyermeke. Az 1937-es falkutatáskor tárták fel világhírű, 15. századi freskóit (Palástos Mária, Szent Kristóf), tornyában pedig 1532 óta minden nap 11 órakor szólal meg a harang.',
    architecturalClue:
      'A templom nyugati kapuzata és a Garai család címerét őrző gótikus zárókövek árulkodnak a középkori kegyurakról.',
    fallbackNote: 'A nyugati homlokzat és a templomtér kívülről is megfigyelhető.',
    isBusinessStation: false,
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'loc-imre',
    name: 'Szent Imre-templom',
    address: '9730 Kőszeg, Rajnis utca 2.',
    coords: { lat: 47.3892183, lng: 16.5406828 },
    image: '/images/attractions/imretemplom.jpg',
    type: 'landmark',
    environment: 'beltéri/külső',
    accessibility: 'Kívülről sík járdáról megközelíthető, belső bejárata lépcsős.',
    hours: 'Napközben / miserend szerint',
    shortHistory:
      'A Szent Jakab-templom közvetlen szomszédságában álló épületet 1615 és 1640 között a város boradójából építtették a protestánsok számára, majd 1673-ban a katolikus közösséghez került. Késő reneszánsz formái gótikus arányokkal párosulnak, évszázadokon át ez volt a magyar nyelvű plébánia.',
    architecturalClue:
      'A két szomszédos templom párkányainak szintbeli eltérése és a reneszánsz ablakkeretek árulják el az eltérő építési korszakot.',
    fallbackNote: 'A középkori párkányok és a harangtorony kívülről is tanulmányozhatók.',
    isBusinessStation: false,
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'loc-jezusszive',
    name: 'Jézus Szíve-templom',
    address: '9730 Kőszeg, Fő tér 1.',
    coords: { lat: 47.3877617, lng: 16.5407471 },
    image: '/images/jezus_szive_templom.jpg',
    type: 'landmark',
    environment: 'beltéri/külső',
    accessibility: 'A főbejárat és a belső hajó teljes mértékben akadálymentesített.',
    hours: 'Napközben látogatható',
    shortHistory:
      '1892 és 1894 között épült Ludwig Schöne bécsi építész tervei alapján. Ötvenhét méter magas neogótikus tornyával Vas vármegye második legnagyobb temploma; belső terét Otto Kott festményei és a kőszegi mecénás családok által adományozott színes üvegablakok díszítik.',
    architecturalClue:
      'A bélletes neogótikus főkapu feletti rózsaablak és az 57 méteres torony kőcsipkéi adnak támpontot a méréshez.',
    fallbackNote: 'A Fő téri kapuzat és az 57 méteres torony kintről is vizsgálható.',
    isBusinessStation: false,
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'loc-patika',
    name: 'Arany Egyszarvú Patikamúzeum',
    address: '9730 Kőszeg, Jurisics tér 11.',
    coords: { lat: 47.3893146, lng: 16.5410987 },
    image: '/images/attractions/patikamuz.jpg',
    type: 'landmark',
    environment: 'beltéri',
    accessibility: 'A földszinti officina kiállítótér akadálymentes, a drogpadlásra meredek falépcső vezet.',
    hours: 'K–V 9:00–17:00 (Hétfő zárva)',
    shortHistory:
      'A patika 1743-ban nyílt meg a jezsuita rendházban, majd 1777-ben költözött mai épületébe. Eredeti, 1737–1743 között faragott jezsuita officinabútorzata és gyógynövényszárító drogpadlása egyedülálló. Ebben a házban 1665 és 1983 között több mint három évszázadon át folyamatosan gyógyítottak.',
    architecturalClue:
      'Az aranyozott egyszarvú cégér és a homlokzati gyógyszerész-jelképek utalnak a tisztaság és a titkos receptúrák őrzőire.',
    fallbackNote: 'Zárva tartáskor az épület homlokzati cégére és a digitális patikalista használható.',
    isBusinessStation: false,
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'loc-tabornok',
    name: 'Tábornokház',
    address: '9730 Kőszeg, Jurisics tér 6.',
    coords: { lat: 47.388606, lng: 16.5409641 },
    image: '/images/tabornokhaz.jpg',
    type: 'landmark',
    environment: 'vegyes',
    accessibility: 'A külső homlokzat akadálymentesen megközelíthető, a belső kiállítótérben lépcső található.',
    hours: 'K–V 10:00–17:00',
    shortHistory:
      'A Hősök kapuja közvetlen szomszédságában álló 17. századi barokk épület egykor a városban állomásozó katonai parancsnokok szálláshelye és törzskari irodája volt. Ma a Városi Múzeum helytörténeti kiállításainak ad otthont.',
    architecturalClue:
      'A kaputoronyhoz csatlakozó emeleti ablaksor és a katonai múltat idéző emléktábla köti össze a helyszínt a várvédelemmel.',
    fallbackNote: 'A Hősök kapuja melletti külső homlokzat és emléktábla mindig olvasható.',
    isBusinessStation: false,
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'loc-varoskut',
    name: 'Városkút',
    address: '9730 Kőszeg, Jurisics tér (Városháza előtt)',
    coords: { lat: 47.3890546, lng: 16.5407924 },
    image: '/images/attractions/varoskut.jpg',
    type: 'landmark',
    environment: 'kültéri',
    accessibility: 'Szabadon körbejárható, sík kövezetű tér.',
    hours: '0–24',
    shortHistory:
      'A Városháza előtt álló, 1766-ban készült copf stílusú díszkút a Jurisics tér egyik legfontosabb találkozóhelye. A Mária-szoborral és Kőszeg város címerével díszített kút évszázadokon át látta el tiszta vízzel a belvárosi polgárokat és kereskedőket.',
    architecturalClue:
      'A kútmedence peremén lévő kőfaragások és a központi oszlop címerpajzsa adja meg a végső számjegyeket.',
    fallbackNote: 'Nyitott városi kút a Jurisics téren.',
    isBusinessStation: false,
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'loc-zwinger',
    name: 'Öregtorony (Zwinger) és Városfalak',
    address: '9730 Kőszeg, Chernel utca 16.',
    coords: { lat: 47.3881338, lng: 16.5395646 },
    image: '/images/zwinger_oregtorony.jpg',
    type: 'landmark',
    environment: 'kültéri',
    accessibility: 'A külső városfalsétány sík és kényelmesen bejárható.',
    hours: 'Kívülről 0–24 megközelíthető',
    shortHistory:
      'A középkori városfal délnyugati sarkán álló, különleges kilencszögletű sarokbástya gyökerei a 13. századig nyúlnak vissza, mai formáját a 15. században kapta. Története során volt őrtorony, raktár, éléskamra és tömlöc is; 1532-ben kulcsszerepet játszott a külső gyűrű védelmében.',
    architecturalClue:
      'A kilencszögletű falazat törésszögei és a lőrések tájolása mutatja a hajdani ostromágyúk irányát.',
    fallbackNote: 'A középkori városfal-szakasz kívülről folyamatosan bejárható.',
    isBusinessStation: false,
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'loc-labashaz',
    name: 'Lábasház (Levéltár)',
    address: '9730 Kőszeg, Jurisics tér 2.',
    coords: { lat: 47.388719, lng: 16.5412358 },
    image: '/images/labashaz.jpg',
    type: 'landmark',
    environment: 'vegyes',
    accessibility: 'Az árkádos gyalogos átjáró teljesen akadálymentes.',
    hours: 'Kívülről 0–24, hivatali időben belül',
    shortHistory:
      'A 18. században épült barokk épület Magyarország egyetlen dupla árkádos levéltára. Falai között őrzik a Magyar Nemzeti Levéltár Vas Vármegyei Levéltárának kőszegi részlegét: középkori kiváltságleveleket, céhes iratokat és az 1532-es ostrom utáni újjáépítés jegyzőkönyveit.',
    architecturalClue:
      'A dupla boltíves aluljáró pillérei és a homlokzati levéltári tábla az átkelés pillanatában adja ki a keresett jelet.',
    fallbackNote: 'Az árkádos aluljáró és az épület történelmi táblája zárás után is megtekinthető.',
    isBusinessStation: false,
    isSimulated: false,
    businessStationId: null
  },
  {
    id: 'loc-biz-cafe',
    name: 'Íródeák Kávézó (Tesztállomás A)',
    address: '9730 Kőszeg, Várkör 12. (Szimulált tesztállomás)',
    coords: { lat: 47.38849, lng: 16.54175 },
    image: '/images/gastro/ibrahim.jpg',
    type: 'business',
    environment: 'beltéri',
    accessibility: 'Utcaszinti bejárat, akadálymentes belső tér és digitális alternatíva.',
    hours: 'Szimulált tesztüzem: 08:00–20:00 (digitális mód 0–24)',
    shortHistory:
      'A Kőszeg Quest partnerprogram A-szintű szimulált tesztállomása. A történelmi belváros egykori kávéméréseinek mintájára berendezett állomáson a szerepjátékos felszolgáló titkos jelszóra adja ki a következő nyomot — vásárlási kötelezettség nélkül.',
    architecturalClue:
      'A pult feletti régi falióra és a kézzel írt itallap széljegyzete rejti a jelszó megerősítését.',
    fallbackNote: 'Szimulált tesztállomás: vásárlás nélkül, digitális párbeszéd-módban 0–24 órában teljesíthető.',
    isBusinessStation: true,
    isSimulated: true,
    businessStationId: 'biz-cafe'
  },
  {
    id: 'loc-biz-pastry',
    name: 'Arany Cukrászda és Manufaktúra (Tesztállomás B)',
    address: '9730 Kőszeg, Rákóczi Ferenc utca 4. (Szimulált tesztállomás)',
    coords: { lat: 47.38818, lng: 16.54192 },
    image: '/images/gastro/cukratzda.png',
    type: 'business',
    environment: 'beltéri',
    accessibility: 'Akadálymentes bejárat, digitális kirakat-kód opcióval.',
    hours: 'Szimulált tesztüzem: 09:00–18:00 (digitális mód 0–24)',
    shortHistory:
      'A B-szintű szimulált partnerállomás (Bizonyítékőrző típus). Az egykori kőszegi mézesbábos és cukrász céhek hagyományát idéző helyen a személyzet egy háromszínű pecséttel zárt borítékot őriz a nyomozók számára, teljesen díjmentesen.',
    architecturalClue:
      'A kirakat üvegén megjelenő háromszínű céhjegy sorrendje megegyezik a pecsételő kód sorrendjével.',
    fallbackNote: 'Szimulált tesztállomás: a háromszínű pecsétkód digitális szimulátorban is felnyitható.',
    isBusinessStation: true,
    isSimulated: true,
    businessStationId: 'biz-pastry'
  },
  {
    id: 'loc-biz-bookshop',
    name: 'Jurisics Antikvárium és Könyvtár (Tesztállomás C)',
    address: '9730 Kőszeg, Jurisics tér 7. udvar (Szimulált tesztállomás)',
    coords: { lat: 47.38912, lng: 16.54045 },
    image: '/images/attractions/sgraffito_haz.jpg',
    type: 'business',
    environment: 'beltéri',
    accessibility: 'Sík udvari megközelítés és azonnali digitális QR-kódos olvasó.',
    hours: 'Szimulált tesztüzem: K–Szo 10:00–17:00 (digitális mód 0–24)',
    shortHistory:
      'A C-szintű szimulált partnerállomás (Digitális QR- és könyvoldal-állomás). A régi polgári nyomtatványok között egy külön kiemelt kötet 42. oldalán és egy kihelyezett QR-táblán rejtették el a gyóntatópecsét kulcsszavát.',
    architecturalClue:
      'A könyvtári polc XVII. jelzésű rekesze és a 42. oldal margójele adja ki a keresett hivatkozást.',
    fallbackNote: 'Szimulált tesztállomás: a könyvoldal digitalizált mása bármikor megnyitható az alkalmazásban.',
    isBusinessStation: true,
    isSimulated: true,
    businessStationId: 'biz-bookshop'
  }
];
