const quiz = (id, title, prompt, options, correct, max, explanations, hint, pp) =>
  ({id,title,prompt,options,correct,max,explanations,hint,pp});
const openTask = (id,title,prompt,fields,max,key,checks,hint,pp,note="") =>
  ({id,title,prompt,fields,max,key,checks,hint,pp,note});
const num = (label,expected,unit="",common={},tol=0.005,scales=[]) =>
  ({label,expected,unit,common,tol,scales});
const bundles = [
  {
    title:"Ciepło i topnienie",code:"01",icon:"T(t)",tag:"Interpretacja pomiaru temperatury",
    transfer:"Obie wiązki wymagają odróżnienia czasu topnienia od całkowitego czasu ogrzewania. W informatorze tempo dostarczania energii do próbki podano wprost. W zadaniu fizLOGOS trzeba najpierw uwzględnić straty mocy.",
    cke:{
      step:"Informator 21",name:"Ogrzewanie lodu",source:"Informator CKE · zadanie 21",img:"cke-2",
      alt:"Oficjalny wykres temperatury w kelwinach od czasu w minutach, z poziomym odcinkiem w temperaturze topnienia.",
      intro:"Ogrzewano 50,0 g lodu od 253 K przy stałym ciśnieniu. Po stopieniu lodu ogrzewano powstałą wodę. Próbka otrzymywała 1050 J energii w każdej minucie.",
      paper:"https://bip.cke.gov.pl/attachments/download/10000#page=87",
      key:"https://bip.cke.gov.pl/attachments/download/10000#page=88",
      tasks:[
        openTask("21.1","Ciepło topnienia lodu","Oblicz ciepło topnienia lodu, korzystając z wykresu i podanego tempa ogrzewania.",[num("Ciepło topnienia",336,"kJ/kg",{"378":"Użyłeś 18 min, czyli chwili końcowej. Odejmij chwilę początku topnienia od chwili końca."},0.005,[{factor:1000,unit:"J/kg",convert:true}])],2,
          "Topnienie trwa 18 − 2 = 16 min. Q = 1050 J/min × 16 min = 16 800 J. Dzieląc przez 0,0500 kg, uzyskujemy 336 kJ/kg.",
          ["Wybrałem poziomy odcinek wykresu.","Połączyłem Q = uΔt oraz Q = mL."],
          "Odczytaj oba końce poziomego odcinka. Temperatura jest w nim stała, ale energia nadal dopływa.","I.7, VI.3, VI.5–VI.6"),
        openTask("21.2","Stosunek ciepeł właściwych","Wyznacz stosunek ciepła właściwego wody do ciepła właściwego lodu.",[num("c wody / c lodu",2,"",{"0.5":"Ten wynik opisuje odwrotny stosunek. Porównaj czasy potrzebne na ten sam wzrost temperatury."},0.1)],2,
          "Dla tego samego przyrostu około 20 K lód ogrzewa się około 2 min, a woda około 4 min. Przy tej samej masie i mocy ciepło właściwe jest proporcjonalne do czasu ogrzewania, więc stosunek wynosi około 2.",
          ["Porównałem odcinki przed topnieniem i po nim.","Użyłem tej samej mocy i masy dla obu odcinków."],
          "Znajdź dwa nachylone fragmenty wykresu o tym samym przyroście temperatury.","I.7, VI.3, VI.5"),
        {...quiz("21.3","Wpływ masy na wykres ogrzewania","W powtórzeniu ogrzano dwukrotnie mniejszą masę lodu od tej samej temperatury początkowej i z tą samą mocą. Który wykres pokazuje poprawną zmianę?",["Wybierz wykres"],["D"],1,[
          "Przy połowie masy ogrzewanie o dany przyrost temperatury i topnienie trwają o połowę krócej. Temperatura topnienia jest taka sama."
        ],"Porównaj osobno długość poziomego odcinka i nachylenie obu odcinków ogrzewania.","I.7, VI.5–VI.6"),choices:["A","B","C","D"],extra:"cke-options",single:true,
          extraAlt:"Cztery wykresy temperatury od czasu. Fioletowa krzywa przedstawia powtórzenie, zielona próbę wyjściową. Poziome odcinki są na tej samej wysokości. A: fioletowe odcinki ogrzewania są bardziej strome, a poziomy odcinek jest dłuższy. B: odcinki ogrzewania są mniej strome, a poziomy odcinek jest krótszy. C: odcinki ogrzewania są mniej strome, a poziomy odcinek jest dłuższy. D: odcinki ogrzewania są bardziej strome, a poziomy odcinek jest krótszy."}
      ]
    },
    cke2:{
      step:"czerwiec 2025",name:"Lód wrzucony do wody",source:"Czerwiec 2025 · zadanie 6",sheet:"MFAP-R0-100-2506 · termin dodatkowy 2025",
      intro:"Naczynie zawierało wodę o masie M i temperaturze 40 °C. Wrzucono do niego kostki lodu o łącznej masie m i temperaturze −10 °C. Po pewnym czasie w naczyniu pozostała tylko ciekła woda w temperaturze 0 °C. Przyjmij: ciepło właściwe lodu c_l = 2050 J/(kg·K), ciepło topnienia lodu L = 334 000 J/kg, ciepło właściwe wody c_w = 4200 J/(kg·K). Pomiń parowanie wody oraz wymianę energii układu z naczyniem i otoczeniem.",
      tasks:[
        openTask("6","Stosunek masy lodu do masy wody","Oblicz iloraz m/M. Zapisz obliczenia.",[num("m / M",0.474,"",{"0.503":"Ten wynik pomija ogrzanie lodu od −10 °C do 0 °C. Lód najpierw się ogrzewa, a dopiero potem topnieje.","0.447":"Do ogrzania lodu użyto ciepła właściwego wody. Przed stopieniem ogrzewa się lód, więc potrzebne jest c_l.","2.11":"To odwrotny iloraz, M/m."},0.006)],4,
          "Woda oddaje ciepło, a lód je pobiera na ogrzanie i stopienie: M·c_w·40 K = m·(c_l·10 K + L). Stąd m/M = 4200·40 / (2050·10 + 334 000) = 168 000 / 354 500 ≈ 0,47.",
          ["Zapisałem bilans: ciepło oddane przez wodę = ciepło pobrane przez lód.","Uwzględniłem ogrzanie lodu i jego topnienie.","Użyłem właściwych ciepeł właściwych i zmian temperatury."],
          "Wypisz wszystkie etapy, w których lód pobiera energię, zanim stanie się wodą o temperaturze 0 °C.","VI.2, VI.3, VI.5")
      ]
    },
    own:{
      name:"Ogrzewanie próbki ze stratami energii",source:"fizLOGOS · wiązka T02",img:"own-2",
      alt:"Wykres zależności temperatury próbki w stopniach Celsjusza od czasu w sekundach. Odcinki łączą A: 0 s, 20 °C; B: 60 s, 30 °C; C: 260 s, 30 °C; D: 340 s, 40 °C.",
      intro:"Próbkę czystej substancji o masie 80,0 g ogrzewano grzałką o mocy 48,0 W. W każdej sekundzie 8,0 J energii trafiało do otoczenia, a resztę otrzymywała próbka.",
      tasks:[
        openTask("1.1","Czas topnienia","Wskaż odcinek topnienia i wyznacz jego czas trwania.",[num("Czas topnienia",200,"s",{"260":"Odczytałeś chwilę zakończenia topnienia. Zacznij liczyć od początku odcinka BC."},0.005,[{factor:1000,unit:"ms",convert:true}])],1,
          "Próbka topi się na odcinku BC. Δt = 260 − 60 = 200 s.",["Wskazałem odcinek BC i od chwili zakończenia topnienia odjąłem chwilę jego rozpoczęcia."],
          "W czasie topnienia temperatura pozostaje stała.","I.7, VI.5–VI.6"),
        openTask("1.2","Ciepło topnienia z uwzględnieniem strat","Oblicz ciepło topnienia substancji i zapisz bilans energii.",[num("Ciepło topnienia",100,"kJ/kg",{"120":"Użyłeś mocy całej grzałki. Odejmij moc odpowiadającą stratom energii, zanim obliczysz Q."},0.005,[{factor:1000,unit:"J/kg"}])],3,
          "P = 48 − 8 = 40 W. Podczas topnienia próbka pobiera 40 × 200 = 8000 J. L = 8000/0,0800 = 100 kJ/kg.",
          ["Ująłem w bilansie straty do otoczenia.","Czas dotyczy samego topnienia.","Podzieliłem pobraną energię przez masę próbki."],
          "Ile energii na sekundę rzeczywiście otrzymuje próbka?","VI.3, VI.5–VI.6"),
        openTask("1.3","Stosunek wartości ciepła właściwego w obu fazach","Oblicz stosunek ciepła właściwego cieczy do ciepła właściwego substancji w fazie stałej.",[num("c cieczy / c ciała stałego",4/3,"",{"0.75":"Odwróciłeś iloraz. Ogrzewanie substancji w fazie ciekłej o 10 °C trwa dłużej, więc ma większe ciepło właściwe."},0.035)],2,
          "Ogrzanie o 10 °C trwa 60 s w fazie stałej i 80 s w fazie ciekłej. Przy tej samej masie i mocy stosunek wynosi 80/60 = 4/3.",
          ["Porównałem odcinki AB i CD przy tym samym ΔT.","Powiązałem dłuższy czas z większym ciepłem właściwym."],
          "Zapisz Q = mcΔT oraz Q = PΔt dla AB i CD.","I.7, VI.3, VI.5")
      ]
    }
  },
  {
    title:"Praca i pierwsza zasada",code:"02",icon:"p(V)",tag:"I zasada termodynamiki",
    transfer:"W obu wiązkach pole pod wykresem daje pracę gazu, a stany końcowe pozwalają wyznaczyć ΔU. Dwie drogi w wiązce fizLOGOS pozwalają osobno porównać obie wielkości.",
    cke:{
      step:"maj 2026",name:"Rozprężanie gazu doskonałego",source:"Maj 2026 · zadanie 6",img:"cke-3",
      alt:"Oficjalny wykres ciśnienia od objętości; prosty odcinek od A do B, ze strzałką wskazującą rozprężanie.",
      intro:"Ustalona masa gazu doskonałego przechodzi od A do B po odcinku prostym. Ciepło molowe przy stałej objętości wynosi C_v = 3R/2.",
      paper:"https://egzaminy.gov.pl/pliki/5948/697b5fd85d09a542f44987a9a4da5def56779e3dcf2fadd8834faea04277d0ab#page=18",
      key:"https://egzaminy.gov.pl/pliki/5950/ee19cce509c3fffb17b0dd0d237a1ed12ccaf16f964fe3920fc4dee21e00c492#page=32",
      tasks:[
        quiz("6.1","Temperatura, objętość i ruch cząsteczek","Wybierz prawdę lub fałsz w każdym wierszu.",[
          "Wzdłuż AB temperatura bezwzględna jest proporcjonalna do V².","Średnia wartość prędkości cząsteczek wzrasta."
        ],["P","P"],1,[
          "Po przedłużeniu prostej AB przechodzi ona przez początek układu, więc p ∝ V. Z równania gazu T ∝ pV ∝ V².",
          "Temperatura rośnie wraz z objętością. Wzrost temperatury oznacza wzrost średniej wartości prędkości cząsteczek."
        ],"Sprawdź, czy prostą AB można przedłużyć do początku układu. Następnie zapisz pV = nRT.","I.7, VI.10–VI.12"),
        openTask("6.2","Stosunek temperatur","Podaj iloraz temperatur bezwzględnych T_B/T_A.",[num("T_B / T_A",6.25,"",{"2.5":"Ten wynik porównuje tylko jeden parametr. Temperatura jest proporcjonalna do iloczynu pV."})],1,
          "T_B/T_A = p_{B}V_B/(p_{A}V_A) = (5×25)/(2×10) = 6,25.",[],
          "Dla tej samej ilości gazu temperatura zmienia się jak iloczyn pV.","VI.11–VI.12"),
        openTask("6.3","Ciepło pobrane przez gaz","Oblicz ciepło pobrane podczas przejścia A → B. Zapisz obliczenia.",[num("Pobrane ciepło",2100,"J",{"525":"To poprawna praca gazu. Dodaj do niej przyrost energii wewnętrznej.","1575":"To poprawna zmiana energii wewnętrznej. Uwzględnij jeszcze pracę gazu.","2625":"Wzór Q = nC_pΔT dotyczy tylko przemiany izobarycznej, a tu ciśnienie rośnie. Policz osobno ΔU = nC_vΔT i pracę jako pole pod wykresem.","1050":"Odjąłeś pracę od ΔU. Rozprężający się gaz wykonuje pracę, więc pobrane ciepło pokrywa przyrost energii wewnętrznej i pracę gazu: Q = ΔU + W_g."},0.005,[{factor:0.001,unit:"kJ"}])],4,
          "ΔU = 3(p_{B}V_B − p_{A}V_A)/2 = 1575 J. Pole trapezu daje W_g = 525 J. Z I zasady Q = ΔU + W_g = 2100 J. Klucz CKE uznaje też metody oparte o cykl pomocniczy.",
          ["Zapisałem I zasadę z konsekwentną konwencją znaków.","Poprawnie wyznaczyłem zmianę energii wewnętrznej.","Obliczyłem pracę z wykresu lub metodą równoważną."],
          "Ciepło zasila dwa składniki bilansu. Zacznij od oddzielnego wyznaczenia ΔU i pracy.","I.2, VI.3, VI.8, VI.10–VI.13")
      ]
    },
    cke2:{
      step:"czerwiec 2025",name:"Rozprężanie adiabatyczne",source:"Czerwiec 2025 · zadanie 7",sheet:"MFAP-R0-100-2506 · termin dodatkowy 2025",img:"cke-2506",
      alt:"Oficjalny wykres ciśnienia w hektopaskalach od objętości w decymetrach sześciennych: malejąca krzywa od A (11,5 dm³; 2900 hPa) do B (20 dm³; 1150 hPa).",
      intro:"Jeden mol jednoatomowego gazu doskonałego został poddany rozprężaniu adiabatycznemu od stanu A do stanu B. Na wykresie przedstawiono zależność ciśnienia p od objętości V w przemianie A → B.",
      tasks:[
        quiz("7.1","Przemiana adiabatyczna","Oceń prawdziwość stwierdzeń.",[
          "Energia wewnętrzna gazu podczas przemiany A → B maleje.",
          "Temperatura gazu w stanie A jest mniejsza od temperatury w stanie B.",
          "W przemianie A → B gaz nie wymienia ciepła z otoczeniem."
        ],["P","F","P"],2,[
          "Q = 0, a gaz wykonuje pracę, więc ΔU < 0.",
          "Energia wewnętrzna maleje, więc temperatura maleje. Potwierdza to pV: w A 2900·11,5, w B 1150·20, czyli mniej.",
          "Tak definiuje się przemianę adiabatyczną."
        ],"Zapisz pierwszą zasadę termodynamiki dla przemiany, w której Q = 0.","I.7, VI.8, VI.11–VI.12"),
        openTask("7.2","Wykładnik adiabaty","W przemianie adiabatycznej zachodzi zależność pV^k = const. Oblicz k. Zapisz obliczenia. Jeśli a^c = b (a > 0, a ≠ 1, b > 0), to c = log_a b. Możesz skorzystać z wzoru log_a b = log_10 b / log_10 a.",[num("k",1.67,"",{"0.6":"Otrzymano odwrotność wykładnika k. W liczniku ilorazu logarytmów powinien znaleźć się log(pB/pA), a w mianowniku log(VA/VB)."},0.03)],3,
          "Z wykresu: A (11,5 dm³; 2900 hPa), B (20 dm³; 1150 hPa). Z 2900·11,5^k = 1150·20^k wynika (11,5/20)^k = 1150/2900, więc k = log 0,3966 / log 0,575 ≈ 1,67.",
          ["Zapisałem pV^k = const dla dwóch stanów.","Odczytałem współrzędne stanów z wykresu.","Wyznaczyłem k z logarytmów."],
          "Wybierz dwa stany, których współrzędne da się dokładnie odczytać, i zapisz dla nich równość pV^k.","I.4, I.7, VI.8, VI.11"),
        openTask("7.3","Zmiana temperatury gazu","Podczas rozprężania A → B siła parcia gazu wykonała pracę o wartości bezwzględnej |W_AB| = 1542 J. Ciepło molowe tego gazu przy stałej objętości wynosi C_v = 3R/2. Oblicz |ΔT_AB|. Zapisz obliczenia.",[num("|ΔT|",124,"K",{"74.2":"Użyto C_p = 5R/2. Zmianę energii wewnętrznej opisuje C_v.","185.6":"Pominięto czynnik 3/2. ΔU = n·C_v·ΔT, a C_v = 3R/2."},2)],3,
          "Z I zasady przy Q = 0 wynika ΔU = −|W_AB|. Z ΔU = n·C_v·ΔT otrzymujemy |ΔT| = 1542 J / (1,5 · 8,314 J/K) ≈ 124 K. Druga metoda korzysta z wykresu i równania stanu: |ΔT| = |p_B·V_B − p_A·V_A|/(nR) = 1035 J/(8,314 J/K) ≈ 124 K.",
          ["Użyłem I zasady z Q = 0 i związku ΔU = nC_vΔT lub wyznaczyłem różnicę temperatur z równania stanu.","Podałem wartość bezwzględną zmiany temperatury w kelwinach."],
          "W przemianie adiabatycznej cała praca gazu pochodzi z jego energii wewnętrznej.","I.7, VI.8, VI.10, VI.12")
      ]
    },
    own:{
      name:"Praca i ciepło w przemianach gazu",source:"fizLOGOS · wiązka T03",img:"own-3",
      alt:"Wykres zależności ciśnienia w kPa od objętości w dm³. Punkty A: 2 dm³, 100 kPa; C: 2 dm³, 200 kPa; B: 5 dm³, 200 kPa. Drogi od A do B biegną po odcinku AB i po łamanej ACB.",
      intro:"Gaz doskonały o C_v = 3R/2 może przejść z A do B po odcinku AB lub po łamanej ACB. W_g oznacza pracę wykonaną przez gaz.",
      tasks:[
        openTask("2.1","Stosunek temperatur","Oblicz T_B/T_A. Uzasadnij, czy ten stosunek zależy od drogi.",[num("T_B / T_A",5,"",{"6.25":"Zależność T ∝ V² obowiązuje tylko wtedy, gdy przedłużenie prostej przechodzi przez początek układu. Prosta AB przecina oś ciśnienia powyżej zera. Porównaj iloczyny pV.","2":"To stosunek ciśnień. Temperatura zależy od iloczynu pV.","2.5":"To stosunek objętości. Temperatura zależy od iloczynu pV."})],2,
          "T_B/T_A = (200×5)/(100×2) = 5. Wynik zależy wyłącznie od parametrów A i B.",
          ["Użyłem iloczynu pV w obu stanach.","Odniosłem wynik do tych samych stanów końcowych."],
          "Porównaj pV dla A i B. Stany końcowe są wspólne dla obu dróg.","VI.11–VI.12"),
        openTask("2.2","Praca gazu na drogach AB i ACB","Oblicz pracę wykonaną przez gaz na drogach AB i ACB.",[num("Praca na AB",450,"J",{},0.005,[{factor:0.001,unit:"kJ"}]),num("Praca na ACB",600,"J",{},0.005,[{factor:0.001,unit:"kJ"}])],2,
          "Pole pod odcinkiem AB ma kształt trapezu: (100 + 200)/2 × (5 − 2) = 450 J. Na AC objętość jest stała, a pole pod odcinkiem CB ma kształt prostokąta: 200 × 3 = 600 J. Jednostka kPa·dm³ jest równa J.",
          ["Policzyłem pole trapezu pod AB.","Pominąłem pracę na pionowym odcinku AC i obliczyłem pole prostokąta pod odcinkiem CB."],
          "Sprawdź pola pod dwiema drogami. Odcinek odpowiadający zmianie ciśnienia przy stałej objętości nie wyznacza pola pod wykresem.","VI.8, VI.11"),
        openTask("2.3","Ciepło na drogach AB i ACB","Oblicz ciepło pobrane na obu drogach. Wyjaśnij różnicę między wynikami.",[num("Ciepło na AB",1650,"J",{"450":"To praca. W bilansie uwzględnij także przyrost energii wewnętrznej.","1200":"To przyrost energii wewnętrznej. Na drodze AB gaz wykonuje też pracę."},0.005,[{factor:0.001,unit:"kJ"}]),num("Ciepło na ACB",1800,"J",{"600":"To praca. W bilansie uwzględnij także przyrost energii wewnętrznej.","1200":"To przyrost energii wewnętrznej. Na drodze ACB gaz wykonuje też pracę."},0.005,[{factor:0.001,unit:"kJ"}])],3,
          "ΔU = 3(200×5 − 100×2)/2 = 1200 J na obu drogach. Q_AB = 1650 J, Q_ACB = 1800 J. Nadwyżka 150 J odpowiada dodatkowej pracy gazu na drodze ACB.",
          ["Wyznaczyłem wspólny przyrost ΔU.","Połączyłem ΔU i pracę na każdej drodze.","Wyjaśniłem różnicę między ilościami pobranego ciepła różnicą między wykonanymi pracami."],
          "Najpierw ustal, który składnik bilansu jest wspólny. Potem dodaj do niego pracę na każdej drodze.","VI.3, VI.8, VI.10–VI.13")
      ]
    }
  },
  {
    title:"Cykl przemian gazu", code:"03", icon:"p(T)", tag:"Wykres p(T)",
    transfer:"Obie wiązki wymagają wnioskowania o objętości z ilorazu T/p. W arkuszu CKE odcinek izotermiczny jest rozprężaniem. W wiązce fizLOGOS gaz się na nim spręża, więc zmienia się znak pracy i ciepła.",
    cke:{
      step:"maj 2025",name:"Cykl trzech przemian", source:"Maj 2025 · zadanie 6", img:"cke-1",
      alt:"Oficjalny wykres p(T), zakres od 0 do ponad 3T_1. Stany A, B, C i X.",
      intro:"Ustalona ilość gazu doskonałego przechodzi cykl A → B → C → A. W stanie A parametry wynoszą T_1, p_1 i V_1. Ciepło molowe przy stałej objętości C_v = 3R/2.",
      paper:"https://egzaminy.gov.pl/pliki/6208/38289452ea93e53835578553c12713962139d41ce5d3942df1ab29fe6082c9ff#page=14",
      key:"https://egzaminy.gov.pl/pliki/6210/db0f149c45278a4c119bd79fd3ae9db6093c51dc75bf0e059774a50740ecb006#page=28",
      tasks:[
        quiz("6.1","Właściwości przemian gazowych","Wybierz prawdę lub fałsz w każdym wierszu.",[
          "W A → B energia wewnętrzna gazu wzrasta.",
          "Podczas C → A gaz pobiera ciepło.",
          "W B → C ilość pobranego ciepła jest równa wartości pracy gazu."
        ],["P","F","P"],2,[
          "Temperatura rośnie, więc rośnie energia wewnętrzna gazu.",
          "Przy stałym ciśnieniu maleją temperatura i objętość. Zmiana energii wewnętrznej ΔU oraz praca gazu W_g są ujemne. Z Q = ΔU + W_g wynika Q < 0: gaz oddaje ciepło.",
          "Temperatura jest stała, więc ΔU = 0. Gaz się rozpręża i ciepło pokrywa wykonaną pracę."
        ],"Zacznij od temperatury. Objętość wnioskuj z V ∝ T/p.","I.7, VI.8, VI.10–VI.11"),
        {...openTask("6.2","Objętość gazu i wykres p(V)","Wyznacz objętości B, C i X w jednostkach V_1. Naszkicuj cykl na wykresie p(V), zaznaczając cztery stany.",[
          num("V_B / V_1",1),num("V_C / V_1",3),num("V_X / V_1",1.5)
        ],4,"W jednostkach (V_1, p_1) punkty to A(1,1), B(1,3), C(3,1) i X(1,5; 2). A → B jest pionowe, C → A poziome. B → C to malejący łuk pV = 3p_{1}V_1 przechodzący przez X.",[
          "Wyznaczyłem objętości z równań gazu lub własności przemian.",
          "Umieściłem A, B, C i X we właściwych miejscach.",
          "Poprowadziłem izotermę przez X jako łuk oraz zaznaczyłem pozostałe odcinki."
        ],"Dla każdego stanu porównaj pV/T z wartością w stanie A. Na osi poziomej nowego wykresu odkładasz V.","I.6–I.7, VI.8, VI.11–VI.12","Aplikacja sprawdza wpisane objętości. Równania i szkic porównaj z kluczem CKE. Do pełnych 4 pkt potrzebujesz łuku izotermy przechodzącego przez X. Dwa odcinki proste B–X i X–C nie spełniają tego kryterium."),drawing:true},
        openTask("6.3","Ciepło oddane w cyklu","Wyznacz ciepło oddane w cyklu w zależności od n, R i T_1. Podaj współczynnik stojący przed nRT_1.",[num("Q_odd / (nRT_1)",5,"",{"3":"To ciepło policzone z C_v, czyli wartość |ΔU| w C → A. Przemiana C → A jest izobaryczna, więc użyj C_p = C_v + R.","2":"To tylko praca wykonana nad gazem, p|ΔV| = nR|ΔT|. Dodaj zmianę energii wewnętrznej."})],2,
          "Ciepło jest oddawane tylko podczas izobarycznego C → A. C_p = C_v + R = 5R/2, a |ΔT| = 2T_1. Stąd Q_odd = 5nRT_1. Równoważnie można użyć I zasady dla C → A.",
          ["Wskazałem przemianę C → A.","Zastosowałem ciepło molowe przy stałym ciśnieniu albo pełny bilans tej przemiany."],
          "Poszukaj odcinka, na którym gaz oddaje ciepło. Które ciepło molowe pasuje do tej przemiany?","VI.8, VI.11, VI.13–VI.14")
      ]
    },
    cke2:{
      step:"czerwiec 2026",name:"Cykl z przemianą izotermiczną",source:"Czerwiec 2026 · zadanie 7",sheet:"MFAP-R0-100-2606 · termin dodatkowy 2026",img:"cke-2606",
      alt:"Oficjalny wykres ciśnienia w megapaskalach od objętości: izobara A–B przy 4·10⁶ Pa od 5 do 20 dm³, izochora B–C do 1·10⁶ Pa i izoterma C–A.",
      intro:"Wykres przedstawia zależność ciśnienia p od objętości V w cyklu przemian A → B → C → A ustalonej masy gazu doskonałego. Liczba moli gazu n = 2, C_v = 3R/2. Stany A, B i C leżą w punktach kratowych siatki. Przemiana C → A jest izotermiczna.",
      tasks:[
        quiz("7.1","Wymiana ciepła w cyklu","Oceń prawdziwość stwierdzeń.",[
          "W przemianie C → A gaz oddawał ciepło do otoczenia (chłodnicy).",
          "W całym cyklu gaz pobrał z grzejnika więcej ciepła, niż oddał do chłodnicy."
        ],["P","P"],1,[
          "Temperatura jest stała, więc ΔU = 0, a nad sprężanym gazem wykonywana jest praca. Gaz musi oddać ciepło.",
          "Cykl przebiega zgodnie z ruchem wskazówek zegara, więc W_{g,cykl} > 0. W pełnym cyklu ΔU = 0, zatem Q_pob − Q_odd = W_{g,cykl} > 0. Gaz pobiera więcej ciepła, niż oddaje."
        ],"W przemianie izotermicznej ΔU = 0. Porównaj znak pracy w C → A.","I.7, VI.8, VI.11"),
        openTask("7.2","Temperatura w stanie A","Oblicz T_A, czyli temperaturę gazu w stanie A. Zapisz obliczenia.",[num("T_A",1200,"K",{"1203000":"Objętość podstaw w metrach sześciennych: 5·10⁻³ m³."},10)],2,
          "Z wykresu pA = 4·10⁶ Pa, VA = 5·10⁻³ m³. T_A = pA·VA / (nR) = 2·10⁴ J / (2 · 8,31 J/(mol·K)) ≈ 1200 K.",
          ["Zastosowałem równanie Clapeyrona.","Odczytałem pA i VA z jednostkami z osi."],
          "Odczytaj współrzędne A z uwzględnieniem mnożników przy jednostkach osi.","I.2, I.7, VI.12"),
        {...quiz("7.3","Praca użyteczna w cyklu","Dokończ zdanie. Praca całkowita (użyteczna) W_c gazu w cyklu, czyli różnica między pracą wykonaną przez gaz i pracą wykonaną nad gazem, wynosi: A. W_c = 0 J, B. W_c ≈ 23·10³ J, C. W_c ≈ 32·10³ J, D. W_c ≈ 60·10³ J.",["Wybierz odpowiedź"],["C"],1,[
          "Praca użyteczna gazu jest równa polu wnętrza pętli na wykresie p(V). Oszacowanie pola z siatki prowadzi do odpowiedzi około 32 kJ. Sprawdzenie rachunkowe: W_g,AB = 60 kJ, W_g,BC = 0, W_g,CA ≈ −27,7 kJ, więc W_{g,cykl} ≈ 32,3 kJ."
        ],"Praca w cyklu to pole figury ograniczonej wykresem. Oszacuj pole pod izotermą.","I.2, I.7, VI.3"),choices:["A","B","C","D"],single:true}
      ]
    },
    own:{
      name:"Przemiany gazu w cylindrze",source:"fizLOGOS · wiązka T01",img:"own-1",
      alt:"Wykres zależności ciśnienia w kPa od temperatury w kelwinach. Odcinki łączą A: 300 K, 100 kPa; B: 450 K, 150 kPa; C: 450 K, 225 kPa; D: 300 K, 225 kPa.",
      intro:"Ustalona ilość gazu doskonałego przechodzi kolejno przez stany A → B → C → D. Kolejne stany na wykresie łączą odcinki proste.",
      tasks:[
        quiz("3.1","Właściwości przemian gazowych","Oceń prawdziwość każdego zdania.",[
          "Podczas A → B gaz pobiera ciepło.","Podczas B → C gaz pobiera ciepło.","W C → D energia wewnętrzna gazu pozostaje stała."
        ],["P","F","F"],2,[
          "T/p jest stałe, więc gaz się ogrzewa bez zmiany objętości i pobiera ciepło.",
          "Temperatura jest stała, ciśnienie rośnie i objętość maleje. Przy ΔU = 0 praca wykonana nad gazem odpowiada oddawanemu ciepłu.",
          "Temperatura spada. Dla gazu doskonałego oznacza to spadek energii wewnętrznej."
        ],"Dla każdej przemiany odczytaj zmianę T, a potem sprawdź, co dzieje się z ilorazem T/p.","I.7, VI.8, VI.10–VI.12"),
        openTask("3.2","Stosunek objętości","Oblicz stosunek V_D/V_A. Zapisz zależność, z której korzystasz.",[num("V_D / V_A",4/9,"",{"2.25":"To odwrotny stosunek. W obu stanach temperatura jest taka sama, więc objętość jest odwrotnie proporcjonalna do ciśnienia."})],2,
          "W A i D temperatura jest taka sama. V_D/V_A = p_A/p_D = 100/225 = 4/9.",
          ["Zapisałem, dlaczego temperatury w ilorazie się skracają.","Użyłem p_A/p_D we właściwej kolejności."],
          "Oba punkty mają tę samą współrzędną na osi temperatury. Co wtedy mówi równanie pV = nRT?","VI.11–VI.12"),
        {...quiz("3.3","Znaki pracy gazu","Wybierz znak pracy wykonanej przez gaz w obu przemianach. Następnie uzasadnij wybór.",["A → B","B → C"],["0","−"],2,[
          "T/p jest stałe. Objętość się nie zmienia, więc gaz nie wykonuje pracy.",
          "Przy stałym T wzrost p oznacza spadek V. Praca wykonana przez sprężany gaz jest ujemna."
        ],"Praca gazu zależy od kierunku zmiany objętości. Oblicz lub porównaj T/p w stanach końcowych.","VI.8, VI.11–VI.12"),choices:["+","0","−"],method:true,
          checks:["A → B: uzasadniłem zerową pracę stałą objętością przy stałym T/p.","B → C: uzasadniłem ujemną pracę gazu zmniejszaniem się objętości przy stałej temperaturze."]}
      ]
    }
  },
  {
    title:"Silniki cieplne i pompy ciepła",code:"04",icon:"η",tag:"Sprawność i efektywność",
    transfer:"W zadaniach CKE i wiązce T04 ten sam bilans energii całego cyklu łączy pracę netto, ciepło pobrane i oddane, a rodzaj przemiany lub temperatury zbiorników decydują o sposobie obliczenia sprawności albo efektywności.",
    cke:{
      step:"styczeń 2026",name:"Sprawność cyklu prostokątnego",source:"Styczeń 2026 · zadanie 6",img:"cke-2601",
      alt:"Oficjalny wykres p(V): prostokątny cykl S_1 (2V_1; p_1), S_2 (2V_1; 3p_1), S_3 (3V_1; 3p_1), S_4 (3V_1; p_1), przebiegający zgodnie z ruchem wskazówek zegara.",
      intro:"Wykres przedstawia zależność ciśnienia p od objętości V w cyklu przemian ustalonej masy gazu doskonałego. Gaz oddaje do chłodnicy w jednym cyklu ciepło Q_odd = 11,5·p_{1}V_1. Stany gazu oznaczono S_1, S_2, S_3, S_4.",
      paper:"https://egzaminy.gov.pl/pliki/29756/06a05af4beba75e804a7079386b6f68f31cd092d980961c159378f7752b64832#page=14",
      key:"https://egzaminy.gov.pl/pliki/29755/b8d4bcc5cb7d48612173c6d4e3d17e27ad748e8d40c5457f2795d00ec3828430#page=22",
      tasks:[
        {...quiz("6.1","Stosunek temperatur","Dokończ zdanie. Iloraz temperatur bezwzględnych T_2 : T_4 gazu w stanach S_2 i S_4 wynosi: A. 2 : 3, B. 2 : 1, C. 3 : 2, D. 3 : 1.",["Wybierz odpowiedź"],["B"],1,[
          "T jest proporcjonalne do pV: T_2 : T_4 = (3p_1·2V_1) : (p_1·3V_1) = 2 : 1."
        ],"Dla ustalonej masy gazu T ∝ pV.","I.7, VI.11–VI.12"),choices:["A","B","C","D"],single:true},
        quiz("6.2","Praca i ciepło w przemianach","Oceń prawdziwość stwierdzeń.",[
          "Praca siły parcia gazu w przemianie S_2–S_3 ma trzy razy większą wartość od pracy przeciwko sile parcia gazu w przemianie S_4–S_1.",
          "Gaz pobiera ciepło z grzejnika w przemianie S_1–S_2 oraz w przemianie S_2–S_3."
        ],["P","P"],1,[
          "Obie przemiany zmieniają objętość o V_1, a ciśnienia wynoszą 3p_1 i p_1.",
          "W S_1–S_2 ΔU > 0 i W_g = 0, więc Q > 0. W S_2–S_3 ΔU > 0 oraz W_g > 0, więc z Q = ΔU + W_g również wynika Q > 0."
        ],"Porównaj pola pod odcinkami poziomymi. Przy ciepłe sprawdź, czy rośnie temperatura.","I.7, VI.8, VI.11, VI.14"),
        openTask("6.3","Stosunek ciepeł w przemianach izochorycznych","Dokończ zdanie. Iloraz |Q_12| / |Q_34| ciepła wymienionego przez gaz z otoczeniem w przemianie S_1–S_2 i w przemianie S_3–S_4 jest równy …",[num("|Q_12| / |Q_34|",2/3,"",{"1.5":"To odwrotny iloraz, |Q_34| / |Q_12|.","1":"Zmiana ciśnienia jest ta sama, ale objętości są różne. W przemianie izochorycznej Q ∝ V·Δp."},0.01)],1,
          "W przemianie izochorycznej Q = n·C_v·ΔT, a nRΔT = V·Δp. Zmiana ciśnienia wynosi 2p_1 w obu przemianach, więc stosunek ciepeł to 2V_1 : 3V_1 = 2/3.",
          [],"Wyraź nΔT przez V·Δp z równania stanu.","I.7, VI.11–VI.13"),
        openTask("6.4","Sprawność silnika cieplnego","Oblicz sprawność silnika cieplnego, który pracuje w cyklu S_1–S_2–S_3–S_4–S_1. Zapisz obliczenia. Wynik wpisz jako ułamek lub ze znakiem %.",[{...num("η",0.148,"",{"0.174":"Pracę podzielono przez ciepło oddane. Sprawność liczy się względem ciepła pobranego.","0.852":"Wynik 0,852 opisuje stosunek Q_odd/Q_pob, nie sprawność. Sprawność to W_{g,cykl}/Q_pob."},0.003,[{factor:100,unit:"%"}]),acceptPercent:true}],3,
          "Praca użyteczna gazu to pole prostokąta: W_{g,cykl} = 2p_1 · V_1 = 2p_{1}V_1. Q_pob = W_{g,cykl} + Q_odd = 13,5p_{1}V_1. η = W_{g,cykl} / Q_pob = 2 / 13,5 = 4/27 ≈ 0,148 = 14,8%.",
          ["Obliczyłem pracę użyteczną gazu z pola figury.","Zapisałem Q_pob = W_{g,cykl} + Q_odd.","Użyłem η = W_{g,cykl} / Q_pob."],
          "Ciepło pobrane wyznacz z bilansu cyklu: ΔU = 0.","I.7, VI.8, VI.11, VI.14–VI.15")
      ]
    },
    cke2:{
      step:"grudzień 2024",name:"Sprawność silnika S",source:"Grudzień 2024 · zadanie 5",img:"cke-2412",
      alt:"Oficjalny wykres p(V): prostokątny cykl G_1 (V_1; 2p_1), G_2 (V_1; 3p_1), G_3 (3V_1; 3p_1), G_4 (3V_1; 2p_1), przebiegający zgodnie z ruchem wskazówek zegara.",
      intro:"Wykres przedstawia zależność ciśnienia p od objętości V w cyklu przemian termodynamicznych ustalonej masy gazu doskonałego. Stany gazu oznaczono G_1, G_2, G_3, G_4.",
      paper:"https://egzaminy.gov.pl/pliki/26799/608644e4d998b3bd0527064546fce852e3dc95b2b14c8994fb3c24f01a83f52c#page=13",
      key:"https://egzaminy.gov.pl/pliki/26798/120b7c048ad3a7cf25a39e138e4d0ed912e6a1fa24f6d7f6939df930c553a626#page=17",
      tasks:[
        quiz("5.1","Praca i ciepło w cyklu","Oceń prawdziwość stwierdzeń.",[
          "Wartość bezwzględna pracy siły parcia gazu w przemianie G_2–G_3 jest 1,5 razy większa od wartości bezwzględnej pracy przeciwko sile parcia gazu w przemianie G_4–G_1.",
          "Wartość bezwzględna ciepła wymienionego przez gaz z otoczeniem w przemianie G_3–G_4 jest 3 razy większa od wartości bezwzględnej ciepła wymienionego w przemianie G_1–G_2."
        ],["P","P"],1,[
          "Obie przemiany zmieniają objętość o 2V_1, a ciśnienia wynoszą 3p_1 i 2p_1.",
          "W przemianie izochorycznej Q ∝ V·Δp. Δp = p_1 w obu, a objętości to 3V_1 i V_1."
        ],"Prace porównaj przez pola pod odcinkami poziomymi. Ciepła izochoryczne wyraź przez V·Δp.","I.7, VI.8, VI.11, VI.14"),
        openTask("5.2","Stosunek temperatur","Dokończ zdanie. Iloraz temperatur T_2/T_4 gazu w stanach G_2 i G_4 jest równy …",[num("T_2 / T_4",0.5,"",{"2":"To odwrotny iloraz, T_4/T_2."},0.01)],1,
          "T ∝ pV: T_2/T_4 = (3p_1·V_1) / (2p_1·3V_1) = 1/2.",[],"Dla ustalonej masy gazu T ∝ pV.","I.7, VI.8, VI.11–VI.12"),
        openTask("5.3","Sprawność silnika S","Przemiany opisane we wstępie zachodzą podczas pracy silnika cieplnego S. Ciepło molowe gazu przy stałej objętości wynosi C_v = 3R/2. Oblicz sprawność silnika S. Zapisz obliczenia. Wynik wpisz jako ułamek lub ze znakiem %.",[{...num("η",0.121,"",{"0.133":"Uwzględniono tylko ciepło z przemiany G_2–G_3. Gaz pobiera ciepło także w G_1–G_2.","0.19":"W przemianie izobarycznej G_2–G_3 potrzebne jest C_p = 5R/2, nie C_v.","0.333":"Taki wynik można otrzymać, dzieląc pracę użyteczną 2p_{1}V_1 przez pracę gazu podczas izobarycznego rozprężania 6p_{1}V_1. Mianownikiem sprawności jest całe ciepło pobrane, obejmujące również wzrost energii wewnętrznej gazu."},0.005,[{factor:100,unit:"%"}]),acceptPercent:true}],4,
          "W_{g,cykl} = (3p_1 − 2p_1)·2V_1 = 2p_{1}V_1 (praca użyteczna gazu). Ciepło pobierane jest w G_1–G_2: (3/2)·V_1·p_1 = 1,5p_{1}V_1 oraz w G_2–G_3: (5/2)·3p_1·2V_1 = 15p_{1}V_1. Q_pob = 16,5p_{1}V_1, η = 2/16,5 ≈ 0,12, czyli około 12%.",
          ["Zapisałem η = W / Q_pob.","Obliczyłem pracę w cyklu.","Wskazałem przemiany, w których gaz pobiera ciepło.","Użyłem C_v dla izochory i C_p dla izobary."],
          "Najpierw ustal, w których przemianach rośnie temperatura gazu.","I.7, VI.12–VI.15")
      ]
    },
    cke3:{
      step:"Informator 22",name:"Cykl odwrócony",source:"Informator CKE · zadanie 22",img:"cke-inf22a",
      alt:"Oficjalny wykres p(V): zamknięty cykl K–L–K. Rozprężanie P_1 od V_k do V_L biegnie dołem, sprężanie P_2 od V_L do V_k górą.",
      intro:"Cykl przemian ustalonej masy gazu, który pełni funkcję czynnika roboczego pompy ciepła lub chłodziarki, przebiega w odwrotnym kierunku niż analogiczny cykl w silniku cieplnym. W przemianie P_1 gaz rozpręża się od V_k do V_L, a w przemianie P_2 jest sprężany od V_L do V_k.",
      paper:"https://bip.cke.gov.pl/attachments/download/10000#page=91",
      key:"https://bip.cke.gov.pl/attachments/download/10000#page=92",
      tasks:[
        openTask("22.1","Ciepło oddane i pobrane w cyklu","Wykaż, że ilość ciepła |Q_odd| oddanego w cyklu K–L–K jest większa od ilości ciepła pobranego |Q_pob| w tym cyklu. Powołaj się na odpowiednie prawa lub zasady fizyczne i wyprowadź nierówność |Q_odd| > |Q_pob|.",[],2,
          "W cyklu ΔU = 0, więc 0 = |W_spr| − |W_roz| + |Q_pob| − |Q_odd|, czyli |W_spr| − |W_roz| = |Q_odd| − |Q_pob|. Pole pod krzywą sprężania P_2 jest większe od pola pod krzywą rozprężania P_1, więc |W_spr| > |W_roz|. Stąd |Q_odd| > |Q_pob|.",
          ["Zapisałem pierwszą zasadę termodynamiki dla całego cyklu (ΔU = 0) z właściwymi znakami.","Porównałem prace przez pola pod krzywymi P_1 i P_2."],
          "Które pole jest większe: pod krzywą rozprężania czy pod krzywą sprężania?","VI.8, VI.14–VI.15","Uzasadnienie oceniasz sam, porównując je z rozwiązaniem i kryteriami."),
        {...openTask("22.2","Ciepło pobrane w cyklu","Diagram przedstawia cykl A–B–C–D–A ustalonej masy gazu doskonałego o cieple molowym C_v = 3R/2. Oblicz całkowite ciepło pobrane w cyklu. Iloczyn nT można wyznaczyć z równania stanu. Zapisz obliczenia.",[num("Q_pob",660,"J",{"300":"To tylko ciepło pobrane w A–B. Gaz pobiera ciepło także w B–C.","360":"To tylko ciepło pobrane w B–C. Gaz pobiera ciepło także w A–B.","540":"Taki wynik otrzymuje się m.in. po zastosowaniu C_v do obu odcinków ogrzewania. Na izobarze A–B użyj C_p = C_v + R, ponieważ gaz oprócz zwiększania energii wewnętrznej wykonuje pracę."},5,[{factor:0.001,unit:"kJ"}])],3,
          "Ciepło jest pobierane w A–B i B–C. Q_AB = (5/2)·p_0·V_0 = 2,5 · 10⁵ Pa · 12·10⁻⁴ m³ = 300 J. Q_BC = (3/2)·2V_0·p_0 = 360 J. Razem 660 J.",
          ["Wskazałem przemiany A–B i B–C.","Wyraziłem nΔT przez p i V z równania stanu.","Użyłem C_p dla izobary i C_v dla izochory."],
          "Ustal, w których przemianach temperatura gazu rośnie.","VI.11–VI.13"),extra:"cke-inf22b",extraAlt:"Oficjalny diagram p(V): prostokąt A (12; 1,0), B (24; 1,0), C (24; 2,0), D (12; 2,0), osie w 10⁻⁴ m³ i 10⁵ Pa."}
      ]
    },
    cke4:{
      step:"Informator 23",name:"Pompa ciepła",source:"Informator CKE · zadanie 23",
      intro:"W pompie ciepła czynnik roboczy pobiera ciepło Q_pob z obszaru o niższej temperaturze T_1 i oddaje ciepło Q_odd do obszaru o wyższej temperaturze T_2. Praca W_spr wykonana przez siły zewnętrzne przy sprężaniu czynnika jest większa od W_roz, pracy sił parcia czynnika przy rozprężaniu. Różnica tych prac to praca całkowita W_cal, którą trzeba wykonać nad czynnikiem w jednym cyklu. Efektywność pompy EPC = |Q_odd| / |W_cal|. Z praw termodynamiki wynika, że EPC nie może być większa niż EPC_max = T_2 / (T_2 − T_1), temperatury w kelwinach.",
      paper:"https://bip.cke.gov.pl/attachments/download/10000#page=95",
      key:"https://bip.cke.gov.pl/attachments/download/10000#page=96",
      tasks:[
        {...quiz("23.1","Schemat przepływu energii","Na którym diagramie (A–D) prawidłowo przedstawiono schemat blokowy przepływu energii w postaci ciepła i pracy w pompie ciepła? Szerokości wstęg odpowiadają wartościom bezwzględnym prac i ciepeł.",["Wybierz diagram"],["A"],1,[
          "Do czynnika wpływają Q_pob i większa praca W_spr, a wypływają Q_odd i mniejsza praca W_roz. Na diagramie A wstęga W_spr jest szersza od W_roz, a Q_odd od Q_pob."
        ],"Sprawdź, która praca wpływa do czynnika, a która z niego wypływa, i która z nich jest większa.","I.7, VI.14"),choices:["A","B","C","D"],single:true,extra:"cke-inf23",extraAlt:"W każdym schemacie ciepło płynie z T_1 do czynnika, a z czynnika do T_2. A: praca sprężania wpływa, praca rozprężania wypływa. Szersze są wstęgi pracy sprężania i ciepła oddanego. B: kierunki prac jak w A, szersze są wstęgi pracy rozprężania i ciepła pobranego. C: praca rozprężania wpływa, praca sprężania wypływa. Szersze są wstęgi pracy rozprężania i ciepła oddanego. D: kierunki prac jak w C, szersze są wstęgi pracy sprężania i ciepła pobranego."},
        quiz("23.2","Efektywność pompy ciepła","Oceń prawdziwość stwierdzeń.",[
          "Jeżeli dwie pompy oddają do otoczenia takie same ilości ciepła, to większą efektywność ma ta spośród pomp, która pobiera więcej ciepła.",
          "Ciepło, które oddaje pompa ciepła w jednym cyklu pracy, jest mniejsze (co do wartości bezwzględnej) od ciepła pobranego przez nią w jednym cyklu pracy.",
          "Podczas pracy takiej pompy ciepło samorzutnie przepływa z obszaru o niższej temperaturze do obszaru o wyższej temperaturze."
        ],["P","F","F"],2,[
          "W_cal = Q_odd − Q_pob. Przy tym samym Q_odd większe Q_pob oznacza mniejszą pracę, więc większą EPC.",
          "Q_odd = Q_pob + W_cal, więc ciepło oddane jest większe.",
          "W pompie przenoszenie ciepła z chłodniejszego obszaru do cieplejszego wymaga dopływu pracy. Nie zachodzi samorzutnie; samorzutny przepływ ciepła między dwoma ciałami odbywa się od cieplejszego do chłodniejszego."
        ],"Zapisz bilans energii pompy w jednym cyklu.","I.7, VI.14, VI.16"),
        openTask("23.3","Najmniejsza praca pompy ciepła","Pompa ciepła ma dostarczać do pomieszczenia 85 300 kJ ciepła w ciągu godziny, pracując między obszarami o temperaturach 10 °C i 25 °C. Pompa pracuje z największą efektywnością, na jaką pozwalają prawa termodynamiki, i wykonuje w tej godzinie całkowitą liczbę cykli. Oblicz najmniejszą pracę całkowitą W_cal, którą trzeba wykonać nad czynnikiem w ciągu tej godziny. Zapisz obliczenia.",[num("W_cal",4290,"kJ",{"51180":"Temperatury trzeba wyrazić w kelwinach. W °C wzór daje błędną efektywność.","4521":"Do licznika EPC_max wstaw temperaturę obszaru cieplejszego, około 298 K, a nie temperaturę chłodniejszego, około 283 K. Różnica temperatur wynosi 15 K."},15,[{factor:0.001,unit:"MJ"},{factor:1000,unit:"J"}])],3,
          "EPC_max = 298 K / 15 K ≈ 19,9. W_cal = Q_odd / EPC_max = 85 300 kJ / 19,9 ≈ 4290 kJ.",
          ["Przyrównałem EPC do EPC_max.","Wyraziłem temperatury w kelwinach."],
          "Która temperatura stoi w liczniku wzoru na EPC_max?","I.7, I.15, VI.14","W nagłówku zadania CKE widnieje 0–3 pkt. W zasadach oceniania na s. 98 pełna metoda z wynikiem i jednostką jest opisana przy 2 pkt.")
      ]
    },
    own:{
      name:"Bilans energii w urządzeniach cieplnych",source:"fizLOGOS · wiązka T04",
      intro:"Każde podzadanie opisuje inne urządzenie: silnik cieplny, cykl odwrócony i pompę ciepła.",
      tasks:[
        {...openTask("4.1","Sprawność silnika cieplnego","Ustalona ilość jednoatomowego gazu doskonałego przechodzi cykl A → B → C → D → A przedstawiony na wykresie p(V). C_v = 3R/2, C_p = C_v + R. Przemiany zachodzą powoli. Współrzędne (V; p) wynoszą: A (5 dm³; 100 kPa), B (5 dm³; 300 kPa), C (11 dm³; 300 kPa), D (11 dm³; 100 kPa). Oblicz pracę użyteczną gazu, całkowite ciepło pobrane oraz sprawność silnika w jednym cyklu. Sprawność podaj jako ułamek dziesiętny.",[
          num("Praca użyteczna W_{g,cykl}",1200,"J",{"1800":"To praca rozprężania B–C. Od niej odejmij wartość pracy sprężania D–A."},5,[{factor:0.001,unit:"kJ"}]),
          num("Ciepło pobrane Q_pob",6000,"J",{"4200":"Taki wynik otrzymuje się po użyciu C_v na obu odcinkach ogrzewania. B–C jest izobarą; zastosuj C_p."},20,[{factor:0.001,unit:"kJ"}]),
          num("Sprawność η",0.2,"",{"0.25":"Podzieliłeś pracę przez ciepło oddane (4800 J). Mianownikiem sprawności jest ciepło pobrane."},0.003,[{factor:100,unit:"%"}])
        ],4,
          "1 kPa·1 dm³ = 1 J. W_{g,cykl} = (300 − 100)·(11 − 5) J = 1200 J; W_cykl = −1200 J. Ciepło jest pobierane w A–B i B–C, bo iloczyn pV rośnie w obu przemianach. A–B: izochora, nR·ΔT = 5·(300 − 100) J = 1000 J, Q_AB = (C_v/R)·1000 J = 1500 J. B–C: izobara, nR·ΔT = 300·(11 − 5) J = 1800 J, Q_BC = (C_p/R)·1800 J = 4500 J. Q_pob = 6000 J. η = W_{g,cykl}/Q_pob = 1200/6000 = 0,20.",
          ["Obliczyłem pracę użyteczną jako pole obszaru ograniczonego wykresem cyklu.","Wskazałem przemiany, w których gaz pobiera ciepło.","Użyłem C_v dla izochory i C_p dla izobary.","Podzieliłem pracę użyteczną przez ciepło pobrane."],
          "Rozpoznaj odcinki izochoryczne i izobaryczne. Na każdym sprawdź, jak zmienia się iloczyn pV.","I.7, VI.8, VI.11–VI.15"),extra:"own-4",extraAlt:"Wykres p(V): prostokątny cykl A (5 dm³; 100 kPa), B (5 dm³; 300 kPa), C (11 dm³; 300 kPa), D (11 dm³; 100 kPa), przebiegający zgodnie z ruchem wskazówek zegara."},
        openTask("4.2","Bilans cyklu odwróconego","Czynnik roboczy urządzenia wykonuje pełny cykl odwrócony. Podczas sprężania siły zewnętrzne wykonują nad nim pracę o wartości 900 J, podczas rozprężania czynnik wykonuje pracę o wartości 300 J. W pełnym cyklu oddaje do cieplejszego zbiornika 2400 J ciepła. Energia nie jest przekazywana w żaden inny sposób. Oblicz pracę całkowitą W_cal dostarczoną czynnikowi oraz ciepło Q_pob pobrane z chłodniejszego zbiornika w jednym cyklu.",[
          num("Praca dostarczona W_cal",600,"J",{"1200":"Dodano wartości obu prac. W bilansie pracy sprężanie i rozprężanie mają przeciwne znaki.","-600":"To praca netto wykonana przez czynnik W_{g,cykl}. Szukasz dodatniej pracy wykonanej nad czynnikiem."},2),
          num("Ciepło pobrane Q_pob",1800,"J",{"3000":"Do ciepła oddanego dodano pracę. Ciepło oddane jest sumą ciepła pobranego i dostarczonej pracy, więc przekształć bilans."},5)
        ],2,
          "Praca nad czynnikiem podczas sprężania wynosi +900 J, a podczas rozprężania −300 J. W_cal = 900 J − 300 J = 600 J. ΔU w cyklu = 0, więc 0 = Q_pob − Q_odd + W_cal. Q_pob = 2400 J − 600 J = 1800 J.",
          ["Odjąłem pracę rozprężania od pracy sprężania.","Zapisałem bilans cyklu z ΔU = 0."],
          "Rozpoznaj, która z prac oznacza dopływ energii do czynnika, a która odpływ.","VI.8, VI.14"),
        openTask("4.3","Efektywność i jej granica teoretyczna","Pompa ciepła pracuje między dwoma zbiornikami ciepła o stałych temperaturach −3 °C i 27 °C. W czasie obejmującym całkowitą liczbę cykli wykonano nad czynnikiem całkowitą pracę o wartości 400 kJ, a pompa oddała cieplejszemu zbiornikowi 1600 kJ ciepła. Przyjmij T [K] = t [°C] + 273. Oblicz rzeczywistą efektywność EPC pompy oraz maksymalną teoretyczną efektywność EPC_max przy podanych temperaturach.",[
          num("EPC",4,"",{"3":"To iloraz ciepła pobranego z chłodniejszego zbiornika i pracy, czyli współczynnik chłodniczy. EPC pompy grzewczej dotyczy ciepła oddanego.","0.25":"Odwrócono iloraz. W liczniku powinno znaleźć się ciepło oddane do ogrzewanego obszaru."},0.02),
          num("EPC_max",10,"",{"0.9":"W liczniku użyto 27 °C. Wstaw temperaturę bezwzględną wyrażoną w kelwinach."},0.05)
        ],2,
          "EPC = Q_odd/W_cal = 1600 kJ / 400 kJ = 4. T_1 = 270 K, T_2 = 300 K. EPC_max = T_2/(T_2 − T_1) = 300/30 = 10. EPC < EPC_max, więc podana efektywność nie przekracza granicy teoretycznej.",
          ["Podzieliłem ciepło oddane przez pracę.","Przeliczyłem temperatury na kelwiny i użyłem T_2 w liczniku."],
          "Ustal, która wartość oznacza użyteczne ciepło oddane, a która pracę dostarczoną do urządzenia.","I.7, VI.14, VI.16")
      ]
    }
  }
];
