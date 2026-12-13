// Dział IV: Grawitacja i elementy astronomii (zadania CKE z Mapy zadań, bez archiwum 2023–2024)
bundles.push(
  {
    section:"Grawitacja",title:"Prawo grawitacji, orbity kołowe i energia",code:"G1",icon:"F = GMm/r²",tag:"Siła grawitacji jako siła dośrodkowa",transfer:"",
    cke:{
      step:"czerwiec 2026",name:"Satelita małej planety",source:"Czerwiec 2026 · zadanie 6",sheet:S2606,
      intro:"Satelita S o masie m krąży po orbicie kołowej O wokół planety P jedynie pod wpływem siły grawitacji planety. Masa planety wynosi M = 4,0·10^{22} kg, jej promień R = 1000 km, a promień orbity r = 2000 km. Planeta ma sferycznie symetryczny rozkład masy; pomijamy wpływ innych ciał. Stała grawitacji G = 6,674·10^{−11} N·m²/kg².",
      tasks:[
        quiz("6.1","Siła grawitacji na orbicie","Oceń prawdziwość stwierdzeń.",[
          "Wartość siły grawitacji działającej na satelitę S na orbicie O jest cztery razy mniejsza od wartości siły grawitacji działającej na satelitę S na powierzchni planety P.",
          "Na ciała znajdujące się wewnątrz satelity krążącego po orbicie O nie działa siła grawitacji."
        ],["P","F"],1,[
          "Orbita ma promień r = 2R, a siła grawitacji jest odwrotnie proporcjonalna do kwadratu odległości od środka planety.",
          "Siła grawitacji działa na wszystkie ciała w satelicie. W niewielkim satelicie ciała i jego konstrukcja spadają swobodnie z praktycznie tym samym przyspieszeniem, więc nie wywierają nacisku na podporę; pomijamy efekty pływowe."
        ],"Odległości mierzy się od środka planety, a nie od jej powierzchni.","I.7, IV.1, IV.4, IV.8"),
        openTask("6.2","Okres obiegu satelity","Oblicz T – okres obiegu satelity S po orbicie kołowej O. Zapisz obliczenia.",[
          num("T",10880,"s",{"1731":"Policzono √(r³/(GM)) bez czynnika 2π.","3850":"Użyto promienia planety R zamiast promienia orbity r."},150,[{factor:1/3600,unit:"h"},{factor:1/60,unit:"min"}])],3,
          "Siła grawitacji jest siłą dośrodkową: m(2π/T)²r = GMm/r², więc T = 2π√(r³/(GM)) = 2π·√((2·10^6 m)³/(6,674·10^{−11}·4,0·10^{22})) ≈ 1,09·10^4 s (około 3 h).",
          ["Zapisałem warunek: siła grawitacji jest siłą dośrodkową.","Powiązałem prędkość z okresem: v = 2πr/T.","Podstawiłem promień orbity, a nie promień planety."],
          "Masa satelity skraca się, więc okres zależy tylko od masy planety i promienia orbity.","I.2, I.7, II.8, II.9, IV.4, IV.5"),
        openTask("6.3","Przyspieszenie na powierzchni planety","Oblicz g_P – wartość przyspieszenia grawitacyjnego na powierzchni planety P. Wynik podaj zaokrąglony do dwóch cyfr znaczących. Zapisz obliczenia.",[
          num("g_P",2.7,"m/s²",{"0.67":"Użyto promienia orbity. Na powierzchni odległość od środka wynosi R = 1000 km.","2.6696":"To wynik przed zaokrągleniem. Podaj go z dwiema cyframi znaczącymi.","2.67":"Wynik ma trzy cyfry znaczące. Zaokrąglij go do dwóch."},0)],2,
          "Dla ciała przy powierzchni mg_P = GMm/R², więc g_P = GM/R² = 6,674·10^{−11}·4,0·10^{22}/(10^6)² m/s² ≈ 2,7 m/s².",
          ["Z II zasady dynamiki zapisałem mg_P = GMm/R² dla ciała swobodnie spadającego przy powierzchni.","Wyraziłem promień planety w metrach."],
          "Przyspieszenie grawitacyjne na powierzchni zależy od masy planety i kwadratu jej promienia.","I.7, I.15, II.13, IV.1, IV.2")
      ]
    },
    cke2:{
      step:"Informator 5",name:"Orbity Wenus i Ziemi",source:"Informator CKE · zadanie 5",...links("INF",28,29),img:"g-inf5",
      alt:"Dwa współśrodkowe okręgi wokół Słońca: wewnętrzny – orbita Wenus, zewnętrzny – orbita Ziemi. Planety zaznaczone kropkami na swoich orbitach.",
      intro:"Wenus i Ziemia obiegają Słońce po orbitach, które z dobrym przybliżeniem możemy uznać za kołowe. Rysunek przedstawia położenie względne orbit obu planet z zachowaniem skali. Okres obiegu Ziemi wynosi T_Z = 1 rok, a każda z planet oddziałuje tylko ze Słońcem. W arkuszu dane odczytuje się linijką: zmierzone na wydruku średnice orbit wynoszą 8,7 cm (Wenus) i 12,0 cm (Ziemia).",
      tasks:[
        openTask("5.1","Okres obiegu Wenus","Oblicz okres obiegu Wenus dookoła Słońca. Wynik podaj w latach ziemskich, zaokrąglony do dwóch cyfr znaczących. Zapisz obliczenia.",[
          {...num("T_W",0.62,"rok",{"0.73":"To stosunek promieni orbit. Z III prawa Keplera okres zależy od promienia w potędze 3/2.","0.53":"To kwadrat stosunku promieni. W III prawie Keplera T² ∼ r³, więc T ∼ r^{3/2}.","0.85":"To pierwiastek ze stosunku promieni. Potrzebna jest potęga 3/2."},0.02),openRange:[0.6,0.64]}],2,
          "Z III prawa Keplera T_W²/r_W³ = T_Z²/r_Z³, więc T_W = (r_W/r_Z)^{3/2}·T_Z. Stosunek promieni równa się stosunkowi średnic: 8,7/12,0 = 0,725 (dla podanych pomiarów). T_W ≈ 0,725^{3/2}·1 rok ≈ 0,62 roku.",
          ["Zapisałem III prawo Keplera dla Wenus i Ziemi.","Stosunek promieni wyznaczyłem z pomiaru średnic na rysunku w skali."],
          "Na rysunku w skali stosunki długości są takie same jak w rzeczywistości.","I.7, I.15, IV.5"),
        openTask("5.2","Prędkość orbitalna Wenus","Prędkość orbitalna Ziemi wynosi ok. 30 km/s. Oblicz wartość prędkości liniowej Wenus w ruchu orbitalnym względem Słońca. Zapisz obliczenia.",[
          {...num("v_W",35,"km/s",{"41.4":"Prędkość orbitalna jest odwrotnie proporcjonalna do pierwiastka z promienia, a nie do promienia.","25.5":"Odwrócono stosunek: orbita Wenus jest mniejsza, więc Wenus porusza się szybciej.","21.8":"Pomnożono prędkość Ziemi przez r_W/r_Z, czyli przyjęto proporcjonalność prostą do promienia; prawidłowo v ∼ 1/√r."},1),openRange:[34,36]}],2,
          "Siła grawitacji jest siłą dośrodkową: mv²/r = GM_{S}m/r², więc v = √(GM_S/r) i v_W/v_Z = √(r_Z/r_W). v_W ≈ 30 km/s·√(12,0/8,7) ≈ 35 km/s.",
          ["Wyprowadziłem prędkość orbitalną z warunku: siła grawitacji jest siłą dośrodkową.","Użyłem stosunku promieni z rysunku."],
          "Im bliżej Słońca, tym silniejsza grawitacja i tym większa prędkość potrzebna do ruchu po okręgu.","I.7, I.15, IV.4")
      ]
    },
    cke3:{
      step:"grudzień 2024",name:"Satelity na dwóch orbitach kołowych",source:"Grudzień 2024 · zadanie 4",...links(2412,11,15),img:"g2412-4",
      alt:"Ziemia Z w środku kratkowanej siatki. Mała orbita kołowa O_A z satelitą S_A i duża orbita kołowa O_B z satelitą S_B, współśrodkowe; promień orbity O_B jest trzy razy większy od promienia O_A.",
      intro:"Satelity S_A oraz S_B poruszają się dookoła Ziemi po orbitach kołowych O_A i O_B jedynie pod wpływem siły grawitacji. Orbity leżą w jednej płaszczyźnie, a ich względne rozmiary przedstawiono na rysunku; bok kratki odpowiada umownej jednostce odległości. Masy satelitów są równe: m_A = m_B = m. Promienie orbit oznaczamy r_A i r_B.",
      tasks:[
        quiz("4.1","Orbity satelitów","Oceń prawdziwość stwierdzeń.",[
          "Iloraz T_B/T_A okresów obiegu dookoła Ziemi satelity S_B i satelity S_A jest równy √27.",
          "Przyspieszenie satelity S_B na orbicie O_B, określone w układzie inercjalnym, jest przyspieszeniem dośrodkowym.",
          "Prędkość orbitalna satelity S_B na orbicie O_B zależy od jego masy."
        ],["P","P","F"],2,[
          "Z rysunku r_B = 3r_A. Z III prawa Keplera T_B/T_A = (r_B/r_A)^{3/2} = 3^{3/2} = √27.",
          "Na satelitę działa tylko siła grawitacji skierowana do środka Ziemi, a ruch po okręgu jest jednostajny, więc przyspieszenie jest dośrodkowe.",
          "Z warunku mv²/r = GM_{Z}m/r² masa satelity się skraca: v = √(GM_Z/r)."
        ],"Odczytaj z siatki stosunek promieni orbit.","I.7, IV.4, IV.5"),
        pick(quiz("4.2","Siły grawitacji na dwóch orbitach","Poprawną zależność między wartościami sił grawitacji F_A i F_B działających na satelity określa równanie: A. F_A = F_B  B. F_A = 3F_B  C. F_A = 6F_B  D. F_A = 9F_B",["Wybierz odpowiedź"],["D"],1,[
          "Siła grawitacji jest odwrotnie proporcjonalna do kwadratu odległości. Masy satelitów są równe, a r_B = 3r_A, więc F_A/F_B = 3² = 9."
        ],"Siła grawitacji maleje z kwadratem odległości od środka Ziemi.","I.7, IV.1"),["A","B","C","D"]),
        openTask("4.3","Praca przy zmianie orbity","Pracę, jaką musi wykonać siła ciągu silników satelity S_A, aby przenieść go z orbity O_A na orbitę O_B (na której porusza się z wyłączonymi silnikami), oznaczamy W_{AB}. Pomiń zmianę masy satelity. Wyznacz W_{AB} w zależności tylko od r_A, m, M_Z i G. Zapisz równania i przekształcenia. Dla sprawdzenia wpisz iloraz W_{AB}/(GM_{Z}m/r_A).",[
          num("W_{AB} / (GM_{Z}m/r_A)",0.333,"",{"0.667":"To przyrost samej energii potencjalnej. Energia kinetyczna satelity na wyższej orbicie maleje – uwzględnij ją.","-0.333":"Silniki muszą zwiększyć energię mechaniczną satelity, więc praca jest dodatnia."},0.005)],4,
          "W_{AB} = E_B − E_A. Na orbicie kołowej mv²/r = GM_{Z}m/r², więc E_k = GM_{Z}m/(2r) i E = E_k + E_p = −GM_{Z}m/(2r). Przy r_B = 3r_A: W_{AB} = −GM_{Z}m/(6r_A) + GM_{Z}m/(2r_A) = GM_{Z}m/(3r_A).",
          ["Zapisałem pracę silników jako przyrost energii mechanicznej.","Wyznaczyłem kwadrat prędkości lub energię kinetyczną z warunku ruchu po okręgu.","Wyraziłem r_B przez r_A na podstawie rysunku.","Wyraziłem wynik wyłącznie przez r_A, m, M_Z i G."],
          "Energia mechaniczna satelity na orbicie kołowej jest ujemna i równa połowie jego energii potencjalnej.","II.20, IV.4, IV.7")
      ]
    },
    cke4:{
      step:"styczeń 2026",name:"Ucieczka sondy z pola Słońca",source:"Styczeń 2026 · zadanie 5",...links(2601,12,18),img:"g2601-5",
      alt:"Rysunek 1: sonda A na orbicie kołowej o promieniu r_A wokół Słońca S, z prędkością v_orA styczną do orbity. Rysunek 2: w tym samym punkcie do v_orA dodano styczny przyrost Δv_A, dając v_A; sonda oddala się po krzywej i daleko od Słońca ma prędkość v_∞A.",
      intro:"Sonda A krąży wokół Słońca po orbicie kołowej jedynie pod wpływem siły grawitacji Słońca. Na krótki czas włączono silniki, w wyniku czego prędkość sondy zwiększyła się o Δv_A (stycznie do orbity) do wartości v_A takiej, że po wyłączeniu silników sonda mogła uciec z pola grawitacyjnego Słońca i nieskończenie daleko od Słońca poruszać się z prędkością v_{∞A}. Prędkość sondy na orbicie kołowej oznaczamy v_{orA}, a jej odległość od środka Słońca r_A. Pomijamy wpływ innych ciał; silniki włączono, gdy sonda była jeszcze na orbicie kołowej.",
      tasks:[
        openTask("5","Przyrost prędkości sondy","Wyznacz Δv_A w zależności tylko od v_{orA} oraz v_{∞A}. Zapisz równania i przekształcenia. Dla sprawdzenia wpisz Δv_A dla v_{orA} = 8 km/s i v_{∞A} = 14 km/s.",[
          num("Δv_A dla v_{orA} = 8 km/s, v_{∞A} = 14 km/s",10,"km/s",{"3.31":"To przyrost do prędkości ucieczki (√2·v_{orA} − v_{orA}). Sonda ma jeszcze daleko od Słońca prędkość v_{∞A}.","18":"To prędkość v_A po włączeniu silników. Polecenie pyta o jej przyrost.","14":"Przyrost prędkości nie jest równy prędkości końcowej v_{∞A}: część energii zużywa się na wyjście z pola grawitacyjnego.","13.35":"Zamieniono role prędkości: pod pierwiastkiem jest 2v_{orA}² + v_{∞A}², a nie 2v_{∞A}² + v_{orA}²."},0.05)],4,
          "Zasada zachowania energii po wyłączeniu silników: mv_A²/2 − GM_{S}m/r_A = mv_{∞A}²/2. Na orbicie kołowej GM_S/r_A = v_{orA}². Stąd v_A² = v_{∞A}² + 2v_{orA}², a Δv_A = √(2v_{orA}² + v_{∞A}²) − v_{orA}. Dla danych kontrolnych: √(2·8² + 14²) − 8 = √324 − 8 = 10 km/s.",
          ["Zapisałem zasadę zachowania energii między punktem na orbicie a nieskończonością.","Wyraziłem GM_S/r_A przez v_{orA} z warunku ruchu po okręgu.","Zapisałem Δv_A jako różnicę v_A − v_{orA}."],
          "W nieskończoności energia potencjalna jest równa zeru, więc zostaje tylko energia kinetyczna.","IV.4, IV.7")
      ]
    }
  },
  {
    section:"Grawitacja",title:"Prawa Keplera i orbity eliptyczne",code:"G2",icon:"T² ∼ a³",tag:"Ruch po elipsie i zasady zachowania",transfer:"",
    cke:{
      step:"Informator 6",name:"Ruch po orbicie eliptycznej",source:"Informator CKE · zadanie 6",...links("INF",31,32),img:"g-inf6",
      alt:"Cztery rysunki tej samej wydłużonej elipsy z masą M w ognisku po lewej stronie. Kropki pokazują położenia ciała m w równych odstępach czasu. Rysunek 1: kropki rzadkie blisko M, gęste po przeciwnej stronie. Rysunek 2: kropki rozmieszczone równomiernie. Rysunek 3: kropki gęste blisko M, rzadkie po przeciwnej stronie. Rysunek 4: kropki rzadkie u góry, gęste u dołu elipsy.",
      intro:"Ciało niebieskie o masie m krąży po wydłużonej orbicie eliptycznej dookoła ciała o masie M. Środek masy układu przypada praktycznie w środku M. Rysunki przedstawiają położenia ciała w kolejnych chwilach, między którymi upływał ustalony odstęp czasu. Tylko na jednym z rysunków 1–4 prawidłowo zilustrowano ruch.",
      tasks:[
        {...quiz("6","Rozkład położeń na orbicie","Wybierz rysunek, który prawidłowo ilustruje ruch, i uzasadnij wybór, odwołując się do odpowiednich praw lub zasad.",[
          "Ruch po orbicie eliptycznej prawidłowo zilustrowano rysunkiem nr: 1, 2, 3 albo 4."
        ],["1"],2,[
          "W pobliżu perycentrum ciało ma największą prędkość, więc w krótkich równych odstępach czasu przebywa dłuższe łuki – kropki są rzadkie. Daleko od M prędkość jest najmniejsza – kropki są gęste. Wynika to z II prawa Keplera (zasady zachowania momentu pędu) lub z zasady zachowania energii."
        ],"Ustal, gdzie na orbicie prędkość ciała jest największa.","I.7, I.19, IV.3"),rowChoices:[["1","2","3","4"]]}
      ]
    },
    cke2:{
      step:"maj 2025",name:"Orbita Chirona",source:"Maj 2025 · zadanie 5",...links(2505,12,25),img:"g2505-5",
      alt:"Elipsa – orbita Chirona – z zaznaczonym położeniem Chirona. Na osi wielkiej punkty P (najbliżej Słońca) i A (najdalej); Słońce leży między nimi, bliżej P. Odcinki r_P i r_A od Słońca do P i A; półoś wielka a_C = |PA|/2.",
      intro:"Planetoida Chiron obiega Słońce po orbicie eliptycznej, a Ziemia po orbicie w przybliżeniu kołowej. Najmniejsza odległość Chirona od środka Słońca wynosi r_P = 8,5 au, największa r_A = 18,9 au. Odległość Ziemi od Słońca a_Z = 1,0 au, okres obiegu Ziemi T_Z = 1,00 rok. Pomijamy wpływ innych ciał.",
      tasks:[
        quiz("5.1","Własności orbity Chirona","Oceń prawdziwość stwierdzeń.",[
          "Wektor przyspieszenia Chirona jest zwrócony do środka Słońca.",
          "Orbita Chirona ma punkt wspólny z orbitą Ziemi.",
          "Okres obiegu Chirona dookoła Słońca jest mniejszy od okresu obiegu Ziemi dookoła Słońca."
        ],["P","F","F"],2,[
          "Jedyną siłą jest siła grawitacji Słońca, skierowana do jego środka; przyspieszenie ma ten sam kierunek i zwrot.",
          "Najmniejsza odległość Chirona od Słońca (8,5 au) jest dużo większa od promienia orbity Ziemi (1 au).",
          "Półoś wielka orbity Chirona jest większa od promienia orbity Ziemi, więc z III prawa Keplera jego okres jest dłuższy."
        ],"Przyspieszenie ma kierunek siły wypadkowej.","I.7, II.13, IV.1, IV.3, IV.5"),
        rows(quiz("5.2","Prędkości w peryhelium i aphelium","Dokończ zdanie. Wybierz A, B albo C oraz uzasadnienie 1, 2 albo 3.",[
          "Prawidłowy związek to: A – v_P = (18,9/8,5)·v_A, B – v_P = v_A, C – v_P = (8,5/18,9)·v_A,",
          "ponieważ w ruchu Chirona wokół Słońca nie zmienia się jego: 1 – pęd, 2 – moment pędu, 3 – energia kinetyczna."
        ],["A","2"],1,[
          "W punktach P i A prędkość jest prostopadła do promienia wodzącego, więc mv_{P}r_P = mv_{A}r_A, czyli v_P = (r_A/r_P)·v_A.",
          "Siła grawitacji jest centralna, jej moment względem Słońca jest zerowy, więc moment pędu jest zachowany. Pęd i energia kinetyczna się zmieniają."
        ],"Siła grawitacji jest skierowana do Słońca. Ustal, która wielkość jest wtedy zachowana.","I.7, III.6, III.7, IV.6"),[["A","B","C"],["1","2","3"]]),
        openTask("5.3","Okres obiegu Chirona","Oblicz okres obiegu Chirona wokół Słońca. Wynik podaj w latach ziemskich. Zapisz obliczenia.",[
          num("T_C",51,"lat",{"82.2":"Użyto największej odległości r_A. W III prawie Keplera występuje półoś wielka a = (r_P + r_A)/2.","24.8":"Użyto najmniejszej odległości r_P. W III prawie Keplera występuje półoś wielka.","13.7":"To półoś wielka w au. Okres to a^{3/2} lat."},1)],3,
          "Półoś wielka: a_C = (r_P + r_A)/2 = (8,5 + 18,9)/2 au = 13,7 au. Z III prawa Keplera T_C²/a_C³ = T_Z²/a_Z³, więc T_C = (13,7)^{3/2}·1 rok ≈ 51 lat.",
          ["Wyznaczyłem półoś wielką orbity z r_P i r_A.","Zastosowałem III prawo Keplera dla Chirona i Ziemi."],
          "Dla orbity eliptycznej III prawo Keplera stosuje się do półosi wielkiej.","I.2, I.7, IV.5")
      ]
    },
    cke3:{
      step:"maj 2026",name:"Orbita planetoidy przecinająca orbitę Ziemi",source:"Maj 2026 · zadanie 5",...links(2605,15,24),img:"g2605-5",
      alt:"Elipsa – orbita planetoidy R – ze środkiem O; na osi wielkiej punkt P blisko Słońca S i punkt A po przeciwnej stronie. Mniejszy okrąg – orbita Ziemi wokół S – przecina elipsę. Planetoida R zaznaczona na górnej części elipsy, Ziemia na swojej orbicie.",
      intro:"Planetoida R krąży wokół Słońca po orbicie eliptycznej jedynie pod wpływem siły grawitacji Słońca. Orbita leży w płaszczyźnie orbity Ziemi i przecina ją w dwóch punktach. Największą odległość planetoidy od środka S Słońca oznaczamy r_A = |SA|; najmniejsza wynosi r_P = |SP| = 0,81 au. Długość osi wielkiej |PA| = 5,62 au. Prędkość planetoidy w punkcie P wynosi v_P = 43,29 km/s, w punkcie A oznaczamy ją v_A. Środek orbity oznaczamy O. Orbita Ziemi jest kołowa, r_Z = 1,0 au, T_Z = 1,00 rok; pomijamy wpływ innych ciał.",
      tasks:[
        sketchTask(openTask("5.1","Siła grawitacji Słońca","Narysuj wektor siły F, z jaką Słońce działa na planetoidę R w oznaczonym położeniu na orbicie. Zachowaj kierunek, zwrot i punkt zaczepienia (długość dowolna). Opisz krótko narysowany wektor.",[],1,
          "Wektor F jest zaczepiony w punkcie R i skierowany wzdłuż odcinka RS do środka Słońca S – nie do środka elipsy O.",
          ["Zaczepiłem wektor w planetoidzie.","Skierowałem go do środka Słońca, a nie do środka orbity O."],
          "Siła grawitacji działa wzdłuż prostej łączącej oba ciała.","I.6, IV.1, IV.3")),
        openTask("5.2","Okres obiegu planetoidy","Oblicz T_R – okres obiegu planetoidy wokół Słońca. Wynik podaj w latach ziemskich. Zapisz obliczenia.",[
          num("T_R",4.71,"roku",{"13.3":"Użyto długości osi wielkiej |PA|. W III prawie Keplera występuje półoś wielka a = |PA|/2.","2.81":"To półoś wielka w au. Okres to a^{3/2} lat.","10.5":"Użyto r_A. W III prawie Keplera występuje półoś wielka."},0.05)],2,
          "Półoś wielka a_R = |PA|/2 = 2,81 au. Z III prawa Keplera T_R = (a_R/r_Z)^{3/2}·T_Z = 2,81^{3/2}·1 rok ≈ 4,7 roku.",
          ["Wyznaczyłem półoś wielką jako połowę osi wielkiej.","Zastosowałem III prawo Keplera dla planetoidy i Ziemi."],
          "Dla ustalonej dominującej masy centralnej okres zależy od półosi wielkiej, a nie od mimośrodu.","I.2, I.7, IV.5"),
        pick(quiz("5.3","Przyspieszenia w peryhelium i aphelium","Iloraz a_P/a_A przyspieszeń planetoidy w punktach P i A jest równy: A. |SA|/|SP|  B. |SP|/|SA|  C. (|SA|/|SP|)²  D. (|SP|/|SA|)²",["Wybierz odpowiedź"],["C"],1,[
          "Przyspieszenie wynika tylko z siły grawitacji: a = GM_S/r². Zatem a_P/a_A = (r_A/r_P)² = (|SA|/|SP|)²."
        ],"Przyspieszenie zależy od odległości od Słońca tak samo jak siła grawitacji.","I.6, II.13, IV.1"),["A","B","C","D"]),
        openTask("5.4","Prędkość w aphelium","Oblicz v_A – wartość prędkości planetoidy w punkcie A orbity. Zapisz obliczenia.",[
          num("v_A",7.29,"km/s",{"6.24":"Użyto |PA| jako odległości od Słońca. r_A = |PA| − r_P = 4,81 au.","257":"Odwrócono proporcję: w aphelium planetoida porusza się wolniej niż w peryhelium.","43.29":"Prędkość na orbicie eliptycznej nie jest stała."},0.05)],3,
          "r_A = |PA| − r_P = 5,62 au − 0,81 au = 4,81 au. Z zasady zachowania momentu pędu mv_{A}r_A = mv_{P}r_P: v_A = 43,29 km/s·0,81/4,81 ≈ 7,3 km/s.",
          ["Wyznaczyłem r_A z długości osi wielkiej.","Zastosowałem zasadę zachowania momentu pędu w punktach P i A."],
          "W punktach P i A prędkość jest prostopadła do promienia wodzącego, więc moment pędu to po prostu mvr.","I.7, III.6, III.7, IV.6")
      ]
    },
    cke4:{
      step:"czerwiec 2025",name:"Satelity na orbicie kołowej i eliptycznej",source:"Czerwiec 2025 · zadanie 4",sheet:S2506,img:"g2506-4",
      alt:"Ziemia Z w ognisku elipsy – orbity satelity S2 – oraz mniejsza orbita kołowa satelity S1. Obie orbity stykają się w punkcie P po lewej stronie Ziemi; po prawej punkt A elipsy. Odcinki r_P od Ziemi do P i r_A = 3r_P od Ziemi do A.",
      intro:"Satelity S1 oraz S2 poruszają się dookoła Ziemi jedynie pod wpływem grawitacji: S1 po orbicie kołowej, S2 po orbicie eliptycznej. Obie orbity leżą w jednej płaszczyźnie i mają wspólny punkt P, odległy od środka Ziemi o r_P = 15 000 km. Największą odległość satelity S2 od środka Ziemi oznaczamy r_A, przy czym r_A = 3r_P. Masa Ziemi M_Z = 5,97·10^{24} kg, G = 6,674·10^{−11} N·m²/kg².",
      tasks:[
        pick(quiz("4.1","Energia na orbicie kołowej","Energię potencjalną określamy względem nieskończoności: E_p(∞) = 0. Dla satelity w ruchu po orbicie kołowej iloraz E_p/E_k wynosi: A. −2  B. 0,5  C. 2  D. −0,5",["Wybierz odpowiedź"],["A"],1,[
          "Na orbicie kołowej mv²/r = GMm/r², więc E_k = GMm/(2r), a E_p = −GMm/r. Iloraz E_p/E_k = −2."
        ],"Wyraź energię kinetyczną przez G, M, m i r z warunku ruchu po okręgu.","IV.4, IV.7"),["A","B","C","D"]),
        {...openTask("4.2","Prędkość w punkcie wspólnym","Wartość prędkości jednego z satelitów w punkcie P jest równa 6,3 km/s. Ustal, który z satelitów – S1 czy S2 – ma w punkcie P taką prędkość. Wykonaj obliczenia i zapisz odpowiedź. Do sprawdzenia liczbowego wystarczy wpisać wynik dla jednego satelity. W toku rozumowania zapisz, który satelita ma zadaną prędkość, i uzasadnij wybór.",[
          num("Prędkość satelity S1",5.15,"km/s",{"26.6":"To kwadrat prędkości w (km/s)². Wyciągnij pierwiastek."},0.06),
          num("Prędkość satelity S2 w punkcie P",6.31,"km/s",{"5.15":"To prędkość na orbicie kołowej. Satelita S2 ma w perygeum większą prędkość.","2.1":"To prędkość S2 w apogeum A (v_{2P}/3); w P prędkość jest większa."},0.06)],3,
          "Sposób z S1: v_1 = √(GM_Z/r_P) = √(3,985·10^{14}/1,5·10^7) m/s ≈ 5,15 km/s ≠ 6,3 km/s. Sposób z S2: z zasad zachowania energii i momentu pędu v_{2P} = √(2GM_{Z}r_A/((r_A + r_P)r_P)) ≈ 6,3 km/s (kontrola: v_{2A} = v_{2P}r_P/r_A). W obu sposobach wniosek jest ten sam: prędkość 6,3 km/s ma w punkcie P satelita S2.",
          ["Uzasadniłem wynik dla co najmniej jednego satelity: warunkiem ruchu kołowego dla S1 albo zachowaniem energii i momentu pędu dla S2.","Porównałem wynik z 6,3 km/s i wskazałem właściwego satelitę."],
          "W punkcie wspólnym obu orbit satelita na elipsie wychodzącej dalej od Ziemi musi mieć większą prędkość niż satelita na okręgu.","IV.3, IV.4"),anyField:true},
        openTask("4.3","Stosunek okresów obiegu","Okres obiegu satelity S1 oznaczamy T_1, a satelity S2 – T_2. Oblicz iloraz T_1/T_2. Zapisz obliczenia.",[
          num("T_1/T_2",0.354,"",{"2.83":"To iloraz T_2/T_1. Polecenie pyta o T_1/T_2.","0.5":"To stosunek półosi orbit. Okresy są w stosunku tych długości do potęgi 3/2.","0.192":"Użyto r_A zamiast półosi wielkiej a_2 = (r_P + r_A)/2 = 2r_P."},0.005)],3,
          "Półoś wielka orbity S2: a_2 = (r_P + r_A)/2 = 2r_P; promień orbity S1 to r_P. Z III prawa Keplera T_1/T_2 = (r_P/a_2)^{3/2} = (1/2)^{3/2} ≈ 0,35.",
          ["Wyznaczyłem półoś wielką orbity eliptycznej.","Zastosowałem III prawo Keplera dla obu satelitów krążących wokół Ziemi."],
          "III prawo Keplera łączy orbity kołowe i eliptyczne wokół tego samego ciała: dla okręgu półoś wielka to promień.","I.2, I.7, IV.5")
      ]
    },
    cke5:{
      step:"Informator 7",name:"Orbita Eris",source:"Informator CKE · zadanie 7",...links("INF",34,35),img:"g-inf7",
      alt:"Elipsa z zaznaczonymi punktami: P (najbliżej centrum grawitacyjnego), ognisko F z centrum grawitacyjnym, środek elipsy S i A (najdalej). Odcinki: c od F do S, a od S do A, r_P od P do F, r_A od F do A. Relacje: r_A + r_P = 2a, r_A − r_P = 2c; mimośród e = c/a.",
      intro:"Planeta karłowata Eris obiega Słońce po orbicie eliptycznej w czasie około 557 lat ziemskich. Prędkość planety w peryhelium wynosi v_P = 5,81 km/s, a w aphelium v_A = 2,25 km/s. Wektory prędkości w aphelium i peryhelium są prostopadłe do promienia wodzącego. III prawo Keplera dla orbit eliptycznych ma postać T²/a³ = const, gdzie a jest półosią wielką. Kształt orbity opisuje mimośród e = c/a; zachodzi r_A + r_P = 2a oraz r_A − r_P = 2c.",
      tasks:[
        openTask("7.1","Mimośród orbity Eris","Oblicz mimośród orbity Eris. Wykorzystaj podane informacje o elipsie oraz odpowiednie zasady fizyczne. Wynik podaj zaokrąglony do dwóch cyfr znaczących.",[
          num("e",0.44,"",{"0.39":"To stosunek prędkości v_A/v_P. Mimośród to (1 − v_A/v_P)/(1 + v_A/v_P).","2.58":"To stosunek v_P/v_A. Mimośród orbity jest mniejszy od 1.","0.442":"Wynik ma trzy cyfry znaczące. Zaokrąglij go do dwóch."},0)],3,
          "e = c/a = (r_A − r_P)/(r_A + r_P) = (1 − r_P/r_A)/(1 + r_P/r_A). Z zasady zachowania momentu pędu mv_{P}r_P = mv_{A}r_A, więc r_P/r_A = v_A/v_P = 2,25/5,81 ≈ 0,387. e ≈ 0,613/1,387 ≈ 0,44.",
          ["Wyraziłem mimośród przez r_P i r_A.","Zastąpiłem stosunek odległości stosunkiem prędkości z zasady zachowania momentu pędu."],
          "Stosunek odległości w peryhelium i aphelium jest odwrotnością stosunku prędkości w tych punktach.","I.7, I.15, I.19, III.6, III.7, IV.6"),
        openTask("7.2","Półoś wielka orbity Eris","Oblicz długość półosi wielkiej a orbity Eris. Wynik podaj w jednostkach astronomicznych, zaokrąglony do trzech cyfr znaczących. Zapisz obliczenia.",[
          num("a_E",67.7,"au",{"23.6":"To pierwiastek kwadratowy z 557. Z III prawa Keplera a = T^{2/3}.","8.23":"To pierwiastek sześcienny z 557. Najpierw podnieś okres do kwadratu.","67.697":"Zaokrąglij obliczoną półoś wielką do trzech cyfr znaczących."},0)],2,
          "Z III prawa Keplera dla Eris i Ziemi: a_E³/T_E² = a_Z³/T_Z². a_E = (557)^{2/3}·1 au ≈ 67,7 au.",
          ["Zapisałem III prawo Keplera dla Eris i Ziemi.","Użyłem T_Z = 1 rok i a_Z = 1 au."],
          "Dla ciał o pomijalnej masie krążących wokół Słońca zachodzi w przybliżeniu T²/(1 rok)² = a³/(1 au)³.","I.7, I.15, I.19, IV.5"),
        openTask("7.3","Prędkości w peryhelium i aphelium","Wyprowadź wzory pozwalające wyznaczyć prędkości planety w peryhelium i aphelium za pomocą parametrów orbity, masy Słońca M i stałej grawitacji G: v_P = √(GM·r_A/(a·r_P)), v_A = √(GM·r_P/(a·r_A)). Zapisz zależności i przekształcenia.",[],3,
          "Moment pędu: mv_{P}r_P = mv_{A}r_A. Energia: mv_P²/2 − GMm/r_P = mv_A²/2 − GMm/r_A. Po podstawieniu v_P = v_{A}r_A/r_P: (v_A²/2)(r_A² − r_P²)/r_P² = GM(r_A − r_P)/(r_{A}r_P), więc v_A² = 2GM·r_P/(r_A(r_A + r_P)) = GM·r_P/(a·r_A), bo r_A + r_P = 2a. Z zachowania momentu pędu v_P² = v_A²·r_A²/r_P² = GM·r_A/(a·r_P); obie prędkości są dodatnimi pierwiastkami.",
          ["Zapisałem zasadę zachowania momentu pędu i energii mechanicznej dla punktów P i A.","Wyeliminowałem jedną prędkość i skorzystałem z różnicy kwadratów.","Użyłem r_A + r_P = 2a."],
          "Grawitacja jest siłą centralną i zachowawczą, więc zachowane są jednocześnie moment pędu i energia mechaniczna.","I.7, I.19, III.7, IV.6, IV.7")
      ]
    }
  },
  {
    section:"Grawitacja",title:"Rozszerzanie się Wszechświata",code:"G3",icon:"v = Hd",tag:"Prawo Hubble’a i przesunięcie ku czerwieni",transfer:"",
    cke:{
      step:"grudzień 2024",name:"Galaktyki w rozszerzającym się Wszechświecie",source:"Grudzień 2024 · zadanie 8",...links(2412,20,31),img:"g2412-8a",
      alt:"Diagram 1: siatka kwadratowa. Obserwator O w punkcie kratowym; galaktyka α 6 kratek nad O, galaktyka β 9 kratek na prawo od O.",
      intro:"Diagram 1 przedstawia aktualne położenie względne obserwatora O i dwóch galaktyk α oraz β; odległości są rzędu dziesiątek milionów lat świetlnych, a bok kratki odpowiada umownej jednostce odległości. Prędkości oddalania się galaktyk od obserwatora wynikają jedynie z rozszerzania się Wszechświata (pomijamy ruchy lokalne). Wszechświat rozszerza się tak samo we wszystkich kierunkach, a przestrzeń ma geometrię euklidesową.",
      tasks:[
        {...sketchTask(openTask("8.1","Wektor prędkości galaktyki β","Na diagramie 2 narysowano prędkość v_α galaktyki α względem O; bok kratki odpowiada umownej jednostce prędkości. Narysuj wektor aktualnej prędkości v_β galaktyki β względem O z odpowiednim kierunkiem, zwrotem i długością. Wpisz długość wektora v_β w kratkach.",[
          num("v_β",6,"jedn.",{"9":"To odległość β od O w jednostkach odległości. Prędkość wyznacz z proporcji v_β/v_α = d_β/d_α.","2.67":"Odwrócono proporcję: dalsza galaktyka oddala się szybciej.","4":"To prędkość galaktyki α. Galaktyka β jest dalej od obserwatora."},0.01)],2,
          "Z prawa Hubble’a v_β/v_α = d_β/d_α = 9/6, więc v_β = 4·1,5 = 6 jednostek. Rozszerzanie jest jednakowe we wszystkich kierunkach, więc v_β leży na prostej Oβ i jest zwrócony od O – poziomo w prawo, zaczepiony w β.",
          ["Zastosowałem proporcjonalność prędkości do odległości.","Narysowałem wektor zaczepiony w β, poziomo w prawo, długości 6 kratek."],
          "Każda galaktyka oddala się od obserwatora wzdłuż łączącej ich prostej, z prędkością proporcjonalną do odległości.","I.6, IV.10")),extra:"g2412-8b",extraAlt:"Diagram 2: wektor v_α długości 4 kratek, zaczepiony w α, skierowany pionowo w górę. Poniżej punkt O i punkt β z kratkowaną siatką na prawo od β."},
        {...sketchTask(openTask("8.2","Położenie galaktyki β w przeszłości","Diagram 3 przedstawia położenie galaktyki α w chwili t_p odległej przeszłości (bok kratki – ta sama jednostka co na diagramie 1). Oznacz kropką położenie β(t_p) galaktyki β w chwili t_p; leży ono w punkcie kratowym. Wpisz jego odległość od O w kratkach.",[
          num("|Oβ(t_p)|",6,"kratek",{"9":"To dzisiejsza odległość β. W przeszłości wszystkie odległości były proporcjonalnie mniejsze.","4":"Sprawdź skalę: α była w odległości 4 kratek zamiast 6, więc wszystkie odległości zmalały w stosunku 4 : 6."},0.01)],1,
          "Przy jednorodnym rozszerzaniu kierunki i stosunki odległości są zachowane: d_β(t_p)/d_α(t_p) = 9/6. Na diagramie 3 α jest 4 kratki nad O, więc β(t_p) leży 6 kratek poziomo w prawo od O.",
          ["Zachowałem stosunek odległości galaktyk od obserwatora.","Zachowałem kierunek od O do β."],
          "Rozszerzanie się Wszechświata zmienia skalę odległości, ale nie zmienia kształtu układu galaktyk.","I.6, IV.10")),extra:"g2412-8c",extraAlt:"Diagram 3: siatka z punktem O i punktem α(t_p) 4 kratki nad O."}
      ]
    },
    cke2:{
      step:"Informator 8",name:"Trzy galaktyki",source:"Informator CKE · zadanie 8",...links("INF",40,41),img:"g-inf8",
      alt:"Siatka kwadratowa z trzema galaktykami: α 4 kratki nad β; γ 3 kratki na prawo od β, na tej samej wysokości.",
      intro:"Rysunek przedstawia położenie względem siebie trzech galaktyk α, β, γ; odległości między nimi są rzędu dziesiątek milionów lat świetlnych. Siatka ukazuje stosunki odległości, a bok kratki odpowiada umownej jednostce odległości. Prędkości względne galaktyk wynikają jedynie z rozszerzania się Wszechświata.",
      tasks:[
        openTask("8.1","Iloraz prędkości względnych","Prędkość względną galaktyk α i β oznaczamy v_{αβ}, a galaktyk β i γ – v_{βγ}. Oblicz iloraz v_{αβ}/v_{βγ}. Zapisz obliczenia.",[
          num("v_{αβ}/v_{βγ}",1.333,"",{"0.75":"Odwrócono iloraz: polecenie pyta o v_{αβ}/v_{βγ}.","1.78":"Prędkość jest proporcjonalna do odległości, a nie do jej kwadratu."},0.01)],2,
          "Z prawa Hubble’a v = Hd, więc v_{αβ}/v_{βγ} = d_{αβ}/d_{βγ}. Z siatki d_{αβ} = 4 jednostki, d_{βγ} = 3 jednostki, iloraz wynosi 4/3.",
          ["Zastosowałem prawo Hubble’a do par galaktyk.","Odczytałem odległości z siatki w tych samych jednostkach."],
          "Prawo Hubble’a obowiązuje dla każdej pary dalekich galaktyk, nie tylko względem Ziemi.","IV.9, IV.10"),
        pick(quiz("8.2","Układ galaktyk po długim czasie","Na którym rysunku (A–D) prawidłowo przedstawiono możliwe położenia galaktyk po bardzo długim czasie (rzędu setek milionów lat)? Bok kratki odpowiada tej samej jednostce co we wstępie.",["Wybierz rysunek"],["B"],1,[
          "Rozszerzanie się Wszechświata zwiększa wszystkie odległości w tym samym stosunku i nie zmienia kształtu układu. Na rysunku B odległości α–β i β–γ wzrosły w tym samym stosunku, a kąt prosty przy β został zachowany."
        ],"Sprawdź, na którym rysunku stosunek odległości α–β do β–γ pozostał taki sam, a wszystkie odległości wzrosły.","IV.10"),["A","B","C","D"],"g-inf8d","Cztery siatki A–D z różnymi możliwymi położeniami galaktyk α, β, γ.")
      ]
    },
    cke3:{
      step:"Informator 9",name:"Przesunięcie widma ku czerwieni",source:"Informator CKE · zadanie 9",...links("INF",42,43),img:"g-inf9",
      alt:"Rysunek 1: widmo zarejestrowane przez detektor, skala λ od 410 nm do 530 nm; linie L_3 przy 447 nm, L_2 przy 473 nm, L_1 przy 530 nm. Rysunek 2: widmo wodoru w spoczynku, skala λ_Z; linie L_{3Z} przy 410 nm, L_{2Z} przy 434 nm, L_{1Z} przy 486 nm.",
      intro:"Źródło w przestrzeni kosmicznej wyemitowało promieniowanie elektromagnetyczne, którego fragment widma zarejestrowano w innym miejscu Wszechświata (rysunek 1). Między źródłem a detektorem promieniowanie z niczym nie oddziaływało. Promieniowanie pochodzi prawdopodobnie od wzbudzonych atomów wodoru; widmo wodoru w spoczynku przedstawia rysunek 2. Długości fal na rysunku 1 są wprost proporcjonalne do tych na rysunku 2 (pary L_1 i L_{1Z}, L_2 i L_{2Z}, L_3 i L_{3Z}). Gdy źródło porusza się względem obserwatora wzdłuż łączącej ich prostej z prędkością v, obserwator odbiera częstotliwość f = f_Z·√((1 + v/c)/(1 − v/c)) przy zbliżaniu się źródła albo f = f_Z·√((1 − v/c)/(1 + v/c)) przy oddalaniu się, gdzie f_Z jest częstotliwością w układzie źródła; c = 3·10^8 m/s.",
      tasks:[
        {...quiz("9.1","Kierunek ruchu źródła","Na podstawie rysunków 1 i 2 wykaż, że źródło oddala się od detektora. Powołaj się na odpowiednie prawa lub zależności.",[
          "Długości fal zarejestrowanych linii są: A – większe, B – mniejsze od długości fal odpowiadających linii wodoru w spoczynku,",
          "więc źródło: 1 – oddala się od detektora, 2 – zbliża się do detektora."
        ],["A","1"],1,[
          "Np. λ_1 = 530 nm > λ_{1Z} = 486 nm; każda linia jest przesunięta o czynnik około 1,09.",
          "Z c = λf większa długość fali oznacza mniejszą częstotliwość, f < f_Z. Według wzorów Dopplera f < f_Z zachodzi, gdy źródło się oddala."
        ],"Porównaj długości fal odpowiadających sobie linii i przejdź do częstotliwości przez c = λf.","I.7, X.12"),rowChoices:[["A","B"],["1","2"]]},
        openTask("9.2","Prędkość oddalania się źródła","Oblicz prędkość oddalania się źródła promieniowania od detektora. Zapisz obliczenia.",[
          num("v",2.59e7,"m/s",{"27160000":"To przybliżenie v = c·Δλ/λ_Z, słuszne dla v ≪ c. Polecenie podaje dokładny wzór Dopplera."},5e5,[{factor:1/1000,unit:"km/s"},{factor:1/3e8,unit:"jednostkach prędkości światła"}])],3,
          "Z f = f_Z√((1 − v/c)/(1 + v/c)) i c = λf: λ = λ_Z√((1 + v/c)/(1 − v/c)). Stąd v = c(λ² − λ_Z²)/(λ² + λ_Z²). Dla L_1: v = 3·10^8·(530² − 486²)/(530² + 486²) m/s ≈ 2,6·10^7 m/s.",
          ["Przekształciłem wzór Dopplera z częstotliwości na długości fal.","Wyznaczyłem v z równania.","Odczytałem długości fal jednej pary linii z rysunków."],
          "Każda para linii daje około 2,6·10^7 m/s. Niewielkie różnice wynikają z zaokrąglenia odczytów długości fal.","I.7, I.15, X.12"),
        openTask("9.3","Odległość źródła","Inne źródło oddala się od obserwatora z prędkością około 26 000 km/s, a ruch względny wynika tylko z rozszerzania się Wszechświata. Oblicz odległość źródła od detektora. Przyjmij stałą Hubble’a H = 70 km/(s·Mpc). Wynik podaj zaokrąglony do dwóch cyfr znaczących.",[
          num("d",370,"Mpc",{"0.0027":"Odwrócono iloraz: d = v/H.","1820000":"Pomnożono v przez H. Z prawa Hubble’a d = v/H.","371.4":"Zaokrąglij obliczoną odległość do dwóch cyfr znaczących."},0)],2,
          "Z prawa Hubble’a v = Hd, więc d = v/H = 26 000 km/s / 70 km/(s·Mpc) ≈ 370 Mpc.",
          ["Zastosowałem prawo Hubble’a d = v/H.","Zachowałem zgodność jednostek: km/s i km/(s·Mpc)."],
          "Stała Hubble’a mówi, o ile szybciej oddala się galaktyka na każdy megaparsek odległości.","I.2, I.15, IV.10")
      ]
    }
  }
);
Object.assign(bundles.find(b=>b.code==="G1"),{
  transfer:"W CKE oblicza się parametry orbit na podstawie mas i odległości oraz pracę zmiany orbity, a w wiązce fizLOGOS wyznacza się pole z pomiaru ruchu i wykorzystuje je do obliczeń energii oraz ucieczki.",
  own:{
    name:"Parametry orbity planety",source:"fizLOGOS · wiązka G01",img:"g01",
    alt:"Modelowa planeta o promieniu 2000 km; współśrodkowe orbity A i B o promieniach 4000 i 8000 km. Próbnik na A ma prędkość 4 km/s, skierowaną stycznie, i przyspieszenie skierowane ku planecie.",
    intro:"Próbnik o masie 50 kg obiega nieobracającą się, sferycznie symetryczną planetę o promieniu R = 2000 km. Na kołowej orbicie A o promieniu r_A = 4000 km zmierzono prędkość próbnika v_A = 4 km/s. Druga kołowa orbita B ma promień r_B = 8000 km. Poza krótkimi manewrami na próbnik działa wyłącznie grawitacja planety. Pomijamy zmiany masy próbnika.",
    tasks:[
      openTask("1.1","Przyspieszenia grawitacyjne","Oblicz przyspieszenie grawitacyjne na orbicie A oraz przy powierzchni planety.",[
        num("g_A",4,"m/s²",{"8":"W mianowniku użyto promienia planety zamiast promienia orbity przy obliczaniu v_A²/r_A.","1":"Obliczono pole na orbicie B zamiast na orbicie A."},0.02),
        num("g(R)",16,"m/s²",{"4":"To przyspieszenie na orbicie A, a nie na powierzchni.","8":"Przyjęto odwrotną proporcjonalność do promienia zamiast jego kwadratu."},0.05)],2,
        "g_A = v_A²/r_A = 4000²/(4·10^{6}) = 4 m/s². GM = g_{A}r_A². Zatem g(R) = g_A·(r_A/R)² = 4·(4000/2000)² = 16 m/s².",
        [],"Połącz przyspieszenie dośrodkowe z polem grawitacyjnym. Następnie porównaj odległości od środka planety.","II.9, IV.1, IV.2, IV.4"),
      openTask("1.2","Okres obiegu próbnika","Oblicz okres obiegu próbnika po orbicie A. Wynik podaj w sekundach, zaokrąglony do całych sekund.",[
        num("T_A",6283,"s",{"1000":"Podzielono promień przez prędkość; droga w pełnym obiegu to 2πr.","3142":"Użyto promienia planety zamiast promienia orbity.","12566":"Użyto średnicy zamiast promienia we wzorze 2πr."},0.5)],1,
        "T_A = 2πr_A/v_A = 2π·4·10^{6}/4000 s = 2000π s ≈ 6283 s.",
        [],"Podczas pełnego obiegu próbnik pokonuje drogę równą obwodowi okręgu.","II.8, II.9, IV.4, I.15"),
      openTask("1.3","Energia zmiany orbity i prędkość ucieczki","Próbnik przeniesiono z orbity A na B. Oblicz pracę netto siły ciągu w MJ. Następnie oblicz prędkość ucieczki z odległości r_B w km/s (prędkość całkowitą, nie jej przyrost).",[
        num("W",200,"MJ",{"400":"Obliczono wyłącznie wzrost energii potencjalnej, bez zmiany energii kinetycznej.","-200":"Odwrócono kolejność energii końcowej i początkowej."},0.5),
        num("v_esc",4,"km/s",{"2.828":"To prędkość kołowa na orbicie B, nie prędkość ucieczki.","5.657":"Prędkość ucieczki obliczono dla promienia orbity A, a nie B."},0.02)],2,
        "GM = v_A²·r_A = 6,4·10^{13} m³/s². E_A = −GMm/(2r_A) = −400 MJ, E_B = −GMm/(2r_B) = −200 MJ. W = E_B−E_A = 200 MJ. Dla ucieczki z B energia graniczna wynosi zero, więc v_esc = √(2GM/r_B) = 4000 m/s = 4 km/s.",
        [],"Oblicz energię mechaniczną próbnika na obu orbitach kołowych, a warunek ucieczki zapisz dla zerowej energii całkowitej.","II.20, IV.4, IV.7")
    ]
  }
});
Object.assign(bundles.find(b=>b.code==="G2"),{
  transfer:"W zadaniach CKE porównuje się prędkości i okresy na różnych orbitach oraz wyprowadza wzory z zasad zachowania, a w wiązce fizLOGOS odtwarza się geometrię i parametry elipsy na podstawie mimośrodu, orbity odniesienia i pomiaru prędkości.",
  own:{
    name:"Orbita eliptyczna próbnika",source:"fizLOGOS · wiązka G02",img:"g02",
    alt:"Elipsa o półosi wielkiej 10 000 km i mimośrodzie 0,6; planeta w lewym ognisku. Kołowa orbita odniesienia ma promień 2500 km. W perycentrum próbnik porusza się z prędkością 4 km/s.",
    intro:"Dwa automatyczne próbniki obiegają tę samą modelową planetę o promieniu 1500 km. Pierwszy porusza się po orbicie kołowej o promieniu 2500 km, drugi po elipsie o półosi wielkiej a = 10 000 km i mimośrodzie e = 0,60. W punkcie P położonym najbliżej planety prędkość drugiego próbnika wynosi v_P = 4,0 km/s. Punkt A jest najdalszym punktem elipsy. Planeta znajduje się w jednym z ognisk, a jedyną siłą działającą na każdy próbnik jest grawitacja planety.",
    tasks:[
      openTask("2.1","Odległości skrajne","Oblicz odległości r_P i r_A od środka planety w punktach P i A. Wyniki podaj w kilometrach.",[
        num("r_P",4000,"km",{"6000":"To odległość ogniska od środka elipsy, c = ae, a nie odległość perycentrum od planety.","10000":"Półoś wielka jest mierzona od środka elipsy, a nie od ogniska."},1),
        num("r_A",16000,"km",{"20000":"Podano całą długość osi wielkiej; planeta nie leży na jej końcu.","10000":"Nie uwzględniono przesunięcia ogniska względem środka elipsy."},1)],2,
        "c = ae = 6000 km. r_P = a−c = 4000 km, r_A = a+c = 16000 km.",
        [],"Najpierw oblicz odległość ogniska od środka elipsy.","I.7, IV.3, I.19"),
      openTask("2.2","Prędkość w apocentrum","Oblicz prędkość drugiego próbnika w punkcie A w km/s.",[
        num("v_A",1,"km/s",{"16":"Odwrócono stosunek odległości; próbnik zwalnia podczas oddalania.","4":"Założono stałą wartość prędkości na elipsie.","1.6":"W mianowniku użyto półosi wielkiej zamiast odległości r_A."},0.02)],1,
        "Moment siły grawitacji względem planety jest zerowy. W P i A prędkość jest prostopadła do promienia, więc v_{P}r_P = v_{A}r_A. v_A = 4·4000/16000 = 1 km/s.",
        [],"Porównaj moment pędu tego samego próbnika w dwóch skrajnych punktach.","III.6, III.7, IV.6"),
      openTask("2.3","Stosunek okresów obiegu","Oblicz, ile razy okres obiegu próbnika na elipsie jest większy od okresu obiegu próbnika na okręgu.",[
        num("T_el/T_kol",8,"",{"4":"Podano sam stosunek półosi, bez potęgi wynikającej z III prawa Keplera.","16":"Stosunek półosi podniesiono do kwadratu zamiast do potęgi 3/2.","0.125":"Odwrócono iloraz okresów."},0.02)],1,
        "Półoś wielka elipsy to 10000 km, promień okręgu wynosi 2500 km. Dla tej samej masy centralnej T_el/T_kol = (10000/2500)^{3/2} = 4^{3/2} = 8.",
        [],"Ustal odpowiednik półosi wielkiej dla orbity kołowej i zastosuj III prawo Keplera.","IV.4, IV.5")
    ]
  }
});
Object.assign(bundles.find(b=>b.code==="G3"),{
  transfer:"W CKE odczytuje się proporcje na siatkach i wykorzystuje przesunięcie widma do obliczeń recesji, a w wiązce fizLOGOS wyznacza się stałą ekspansji z pomiaru, odtwarza skalę układu i porównuje dwa modele przesunięcia Dopplera.",
  own:{
    name:"Ekspansja i widmo galaktyk",source:"fizLOGOS · wiązka G03",img:"g03",
    alt:"Diagram trzech galaktyk K, L, M w modelowej przestrzeni; K=(0,0), L=(30,40), M=(90,40) w Mpc. Wektor recesji L względem K skierowany wzdłuż KL. Osobny diagram modelowej linii widmowej przy 500 i 505 nm.",
    intro:"Trzy modelowe galaktyki K, L i M mają obecnie współrzędne K=(0,0), L=(30,40) i M=(90,40) w Mpc. Pomiar prędkości oddalania L względem K dał 3000 km/s. Przyjmujemy jednorodną ekspansję i pomijamy ruchy lokalne. Niezależne źródło światła N oddala się radialnie od detektora w modelu Dopplera; długość fali odpowiadającej linii widmowej źródła w spoczynku wynosi λ_emit = 500 nm, a obserwowana długość fali λ_obs = 505 nm. Przyjmij c = 300 000 km/s.",
    tasks:[
      openTask("3.1","Parametr Hubble’a i prędkość względna","Wyznacz H w km/(s·Mpc) z pomiaru dla K i L, a następnie oblicz prędkość oddalania M względem L w km/s.",[
        num("H",60,"km/(s·Mpc)",{"100":"Wzięto jedynie poziomą współrzędną L zamiast długości KL.","75":"Wzięto jedynie pionową współrzędną L zamiast długości KL."},0.1),
        num("v_LM",3600,"km/s",{"3000":"Skopiowano zmierzoną prędkość innej pary galaktyk.","5400":"Użyto współrzędnej x galaktyki M zamiast odległości między L a M."},1)],2,
        "d_KL = √(30²+40²) = 50 Mpc. H = 3000/50 = 60 km/(s·Mpc). d_LM = 90−30 = 60 Mpc; v_LM = 60·60 = 3600 km/s.",
        [],"Odległość to długość odcinka między galaktykami, a nie dowolna współrzędna.","I.7, IV.10"),
      openTask("3.2","Zmiana skali odległości","W późniejszej epoce czynnik skali przestrzeni jest 1,2 raza większy niż obecnie. Oblicz wtedy odległości KL i LM w Mpc.",[
        num("d_KL",60,"Mpc",{"50":"Nie uwzględniono ekspansji.","41.667":"Podzielono przez czynnik skali zamiast przez niego pomnożyć."},0.1),
        num("d_LM",72,"Mpc",{"60":"To obecna odległość.","50":"Podzielono obecną odległość przez czynnik skali."},0.1)],2,
        "Każda względna odległość wzrasta w tym samym stosunku. d_KL = 1,2·50 = 60 Mpc, d_LM = 1,2·60 = 72 Mpc.",
        [],"W późniejszej epoce wszystkie odległości zwiększają się w tym samym stosunku.","I.19, IV.10"),
      openTask("3.3","Przesunięcie widma i prędkość źródła","Dla źródła N oblicz z oraz dokładną radialną prędkość oddalania w km/s. Użyj zależności λ_obs/λ_emit = √((1+β)/(1−β)), gdzie β = v/c. Prędkość zaokrąglij do całych km/s.",[
        num("z",0.01,"",{"1.01":"Podano stosunek długości fal, czyli 1+z, zamiast z.","0.009901":"Różnicę długości fal podzielono przez długość obserwowaną zamiast emitowanej."},0.00002),
        num("v",2985,"km/s",{"3000":"Zastosowano przybliżenie v ≈ cz; zadanie wymaga dokładnego wzoru.","1492.5":"W dokładnym wzorze błędnie wprowadzono dodatkowy czynnik 1/2.","-2985":"Odwrócono znak: źródło oddala się od detektora."},0.5)],2,
        "z = (505−500)/500 = 0,01. Po podniesieniu równania Dopplera do kwadratu i wyznaczeniu β: v = c·(λ_obs²−λ_emit²)/(λ_obs²+λ_emit²) = 300000·(505²−500²)/(505²+500²) km/s ≈ 2985 km/s. Przybliżenie daje 3000 km/s, czyli około 0,5% więcej.",
        [],"Po obliczeniu z przekształć dokładny wzór Dopplera; pamiętaj, że wielkość β jest bezwymiarowa.","I.15, X.12")
    ]
  }
});
