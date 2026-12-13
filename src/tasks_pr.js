// Dział VIII: Prąd elektryczny (zadania CKE 2025–2026 i Informatora; 10.12.2026, decyzja Adama: kolejny dział po Elektrostatyce)
// Kolejność tematów: prawa Kirchhoffa i opór zastępczy → siła elektromotoryczna i opór wewnętrzny → półprzewodniki i dioda
bundles.push(
  {
    section:"Prąd elektryczny",title:"Prawa Kirchhoffa i opór zastępczy",code:"P1",icon:"ΣI = 0",tag:"Węzły, oczka i łączenie oporników",transfer:"",
    cke:{
      step:"Informator 18",name:"Mostek Wheatstone’a",source:"Informator CKE · zadanie 18",...links("INF",78,79),img:"p-inf18",
      alt:"Mostek Wheatstone’a. Gałąź górna: od węzła A przez opornik R_x do węzła B i dalej przez opornik R do węzła C. Gałąź dolna: jednorodny drut oporowy od A do C z suwakiem S, który dzieli drut na części l_1 (od A do S) i l_2 (od S do C). Między B i S włączony amperomierz. Źródło napięcia U dołączone do węzłów A i C.",
      intro:"Przedstawiony obwód (tzw. mostek Wheatstone’a) służy do wyznaczania nieznanego oporu R_x. Mostek zawiera dwie gałęzie obwodu, ABC i ASC, oraz źródło napięcia U zasilające obwód. Gałąź ABC to połączone szeregowo dwa oporniki: o nieznanym oporze R_x i o znanym oporze R. Gałąź ASC, między węzłami A i C, to jednorodny drut oporowy, którego opór na jednostkę długości jest stały. Wyznaczanie R_x polega na takim dobraniu położenia suwaka S, aby amperomierz dołączony między punktami B i S wskazywał 0 – wtedy napięcie między tymi punktami także jest równe 0. W takiej sytuacji (zrównoważenia mostka) spełnione jest równanie R_x/R = l_1/l_2, gdzie l_1 i l_2 są długościami części drutu oporowego.",
      tasks:[
        rows(quiz("18.1","Natężenia prądów w zrównoważonym mostku","Natężenie prądu płynącego przez któryś z oporników mostka oznaczamy indeksami (np. I_{AB}, I_{SC}) wskazującymi, pomiędzy którymi punktami mostka jest dany opornik. Dokończ zdanie. Wybierz A, B albo C oraz 1, 2 albo 3. Prawidłowe relacje pomiędzy natężeniami prądów płynących przez poszczególne oporniki mostka w sytuacji jego zrównoważenia to",[
          "A – I_{AB} = I_{AS}, B – I_{AB} = I_{SC}, C – I_{AB} = I_{BC}",
          "oraz 1 – I_{AB} + I_{BC} = I_{AC}, 2 – I_{AB} = I_{BC} + I_{SC}, 3 – I_{AB} + I_{AS} = I_{BC} + I_{SC}"
        ],["C","3"],1,[
          "Przez amperomierz między B i S nie płynie prąd, więc w węźle B cały prąd z opornika R_x przechodzi do opornika R: I_{AB} = I_{BC}.",
          "Z I prawa Kirchhoffa prąd wpływający do węzła A (I_{AB} + I_{AS}) jest równy prądowi wypływającemu z węzła C (I_{BC} + I_{SC}). Ponieważ I_{AS} = I_{SC}, ta równość jest spełniona."
        ],"Zastosuj I prawo Kirchhoffa do węzła B, pamiętając, że amperomierz wskazuje 0.","VIII.10"),[["A","B","C"],["1","2","3"]]),
        openTask("18.2","Wyprowadzenie warunku równowagi mostka","Wyprowadź wzór R_x/R = l_1/l_2 podany we wstępie. Powołaj się na odpowiednie zależności lub prawa fizyczne, niezbędne do wyprowadzenia tego wzoru. Pole kontrolne: oblicz R_x dla R = 30 Ω i l_1 : l_2 = 3 : 2.",[
          num("R_x",45,"Ω",{"20":"Odwrócono stosunek długości. Opór R_x leży po stronie odcinka l_1, więc R_x/R = l_1/l_2."},0.1)],2,
          "Gdy U_{BS} = 0, z II prawa Kirchhoffa U_{AB} = U_{AS} oraz U_{BC} = U_{SC}. Prąd przez amperomierz nie płynie, więc przez R_x i R płynie ten sam prąd I_B, a przez drut – prąd I_S. Z prawa Ohma: R_x·I_B = R_{AS}·I_S oraz R·I_B = R_{SC}·I_S, stąd R_x/R = R_{AS}/R_{SC}. Opór jednorodnego drutu jest proporcjonalny do długości, więc R_{AS}/R_{SC} = l_1/l_2. Dla danych kontrolnych R_x = 30 Ω·3/2 = 45 Ω.",
          ["Zapisałem, że przy U_{BS} = 0 napięcia na R_x i na odcinku AS są równe oraz napięcia na R i na odcinku SC są równe.","Zauważyłem, że przez R_x i R płynie prąd o natężeniu I_B, a przez obie części drutu płynie prąd o natężeniu I_S.","Wykorzystałem proporcjonalność oporu drutu do jego długości."],
          "Zacznij od tego, co oznacza zerowe napięcie między B i S dla napięć na obu gałęziach.","I.7, VIII.3, VIII.10, VIII.12, VI.12 (SP)",
          "Pole liczbowe sprawdza tylko zastosowanie wyprowadzonego wzoru. Wyprowadzenie oceń według kryteriów."),
        openTask("18.3","Moc wydzielana na oporniku R_x","W pewnym doświadczeniu z mostkiem Wheatstone’a użyto oporu R = 20,00 Ω, napięcia zasilającego U = 6,00 V oraz jednorodnego drutu oporowego. Mostek był zrównoważony, gdy stosunek długości części AS i SC drutu wynosił l_1 : l_2 = 2. Oblicz moc wydzielaną (w postaci ciepła Joule’a–Lenza) na oporniku R_x w sytuacji, gdy mostek był zrównoważony. Zapisz obliczenia.",[
          num("P",0.4,"W",{"0.9":"Do wzoru P = U²/R_x wstawiono całe napięcie zasilania. Na R_x przypada tylko część napięcia U – reszta odkłada się na R.","0.2":"Obliczono moc wydzielaną na oporniku R, a nie na R_x."},0.01)],3,
          "R_x = 2·R = 40 Ω. Przez R_x i R płynie ten sam prąd: I_B = U/(R_x + R) = 6 V/60 Ω = 0,1 A. P = I_B²·R_x = 0,01·40 W = 0,4 W. Równoważnie: U_{AB} = (2/3)·6 V = 4 V, P = U_{AB}²/R_x = 16/40 W = 0,4 W.",
          ["Wyznaczyłem R_x = 40 Ω z warunku równowagi.","Wyznaczyłem natężenie prądu w gałęzi ABC albo napięcie na R_x z dodawania napięć.","Zastosowałem wzór na moc z właściwym napięciem lub natężeniem."],
          "Gałąź ABC jest dołączona bezpośrednio do napięcia U. Wyznacz natężenie prądu w tej gałęzi.","I.7, VIII.8, VIII.10, VIII.12")
      ]
    },
    cke2:{
      step:"czerwiec 2026",name:"Amperomierz z opornikiem równoległym",source:"Czerwiec 2026 · zadanie 8",sheet:S2606,img:"p2606-8",
      alt:"Schemat obwodu: źródło napięcia (ℰ, R_w), opornik ℛ_1 połączony szeregowo z układem równoległym, w którym jedna gałąź zawiera amperomierz A, a druga opornik ℛ_2.",
      intro:"Obwód elektryczny jest zasilany źródłem napięcia o sile elektromotorycznej ℰ = 24 V. Opór wewnętrzny R_w źródła jest nieznany. Do źródła dołączono szeregowo opornik ℛ_1 o oporze R_1 = 15 Ω oraz amperomierz A o oporze R_A = 5 Ω. Do amperomierza dołączono równolegle opornik ℛ_2 o oporze R_2 = 10 Ω. W tej sytuacji amperomierz wskazał, że przepływa przez niego prąd o natężeniu I_A = 0,8 A.",
      tasks:[
        openTask("8","Opór wewnętrzny źródła","Oblicz R_w. Zapisz obliczenia.",[
          num("R_w",1.67,"Ω",{"10":"Pominięto prąd płynący przez opornik ℛ_2. Przez ℛ_1 i źródło płynie suma prądów z obu gałęzi równoległych.","11.67":"Przyjęto, że przez źródło płynie prąd 0,8 A wskazany przez amperomierz. To tylko prąd jednej z gałęzi równoległych."},0.02)],4,
          "Napięcie na amperomierzu wynosi U_A = I_A·R_A = 0,8·5 V = 4 V. Napięcie na ℛ_2 także wynosi 4 V, więc I_2 = 4 V/10 Ω = 0,4 A. Z I prawa Kirchhoffa przez źródło i ℛ_1 płynie I_1 = I_A + I_2 = 1,2 A. Z II prawa Kirchhoffa ℰ = I_1·R_1 + I_A·R_A + I_1·R_w. Stąd R_w = (24 V − 18 V − 4 V)/1,2 A ≈ 1,67 Ω.",
          ["Obliczyłem I_2 z równości napięć na gałęziach równoległych.","Zastosowałem I prawo Kirchhoffa: I_1 = I_A + I_2.","Zapisałem II prawo Kirchhoffa dla oczka ze źródłem i wyznaczyłem R_w."],
          "Gałęzie z amperomierzem i z ℛ_2 mają wspólne końce. Co z tego wynika dla napięć?","I.7, VIII.7, VIII.10, VIII.12, VIII.13")
      ]
    }
  },
  {
    section:"Prąd elektryczny",title:"Siła elektromotoryczna i opór wewnętrzny",code:"P2",icon:"U = ℰ − IR_w",tag:"Charakterystyka źródła, moc i pomiar",transfer:"",
    cke:{
      step:"styczeń 2026",name:"Charakterystyka akumulatora",source:"Styczeń 2026 · zadanie 7",...links(2601,16,26),img:"p2601-7",
      alt:"Wykres napięcia U w woltach od natężenia I w amperach. Punkty pomiarowe X (2 A; 6,4 V), Y (około 4,8 A; 4,2 V), Z (około 7,2 A; 2,2 V) i T (8 A; 1,6 V) leżą na prostej malejącej, narysowanej od około 1,6 A do 8,6 A. Obok schemat: akumulator (ℰ, R_w) i amperomierz połączone szeregowo z opornikiem R_X (lub R_Y, R_Z, R_T); woltomierz dołączony równolegle do opornika.",
      intro:"Do obwodu zasilanego akumulatorem o sile elektromotorycznej ℰ i oporze wewnętrznym R_w podłączano kolejno cztery oporniki: 𝒳, 𝒴, 𝒵, 𝒯 o różnych oporach R_X, R_Y, R_Z, R_T. Za każdym razem mierzono natężenie I prądu płynącego przez dany opornik oraz napięcie U na tym oporniku. Wyniki pomiarów przedstawiono na wykresie w postaci punktów X, Y, Z, T. Na tej podstawie sporządzono fragment wykresu zależności U(I), która powstałaby, gdyby opór dołączonego opornika zmieniał się w sposób ciągły. Przyjmij, że opór amperomierza jest równy zero, opór woltomierza jest nieskończenie duży, a pomiary są dokładne.",
      tasks:[
        rows(quiz("7.1","Opór opornika 𝒯","Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych. Opór elektryczny opornika 𝒯 wynosi: A. R_T = 0,04 Ω, B. R_T = 0,2 Ω, C. R_T = 5,0 Ω, D. R_T = 12,8 Ω.",[
          "Opór opornika 𝒯: A, B, C albo D."
        ],["B"],1,[
          "Punkt T ma współrzędne (8 A; 1,6 V). Opór opornika to iloraz napięcia na nim i natężenia prądu: R_T = 1,6 V/8 A = 0,2 Ω."
        ],"Odczytaj współrzędne punktu T i zastosuj definicję oporu.","I.7, VI.12 (SP)"),[["A","B","C","D"]]),
        openTask("7.2","Siła elektromotoryczna i prąd zwarcia","Jeżeli bieguny akumulatora połączymy ze sobą bez żadnego opornika, to w obwodzie popłynie tzw. prąd zwarcia o natężeniu I_z. Jeżeli natomiast do akumulatora podłączymy opornik o bardzo dużym oporze (w stosunku do R_w), to napięcie na tym oporniku będzie bliskie sile elektromotorycznej ℰ. Dokończ zdania: 1. Siła elektromotoryczna ℰ akumulatora jest równa … V. 2. Natężenie I_z prądu zwarcia akumulatora jest równe … A.",[
          num("ℰ",8,"V",{"6.4":"Odczytano napięcie w punkcie X. Siła elektromotoryczna to napięcie przy I = 0 – przedłuż prostą do osi U."},0.1),
          num("I_z",10,"A",{"8":"Odczytano natężenie w punkcie T. Prąd zwarcia odpowiada U = 0 – przedłuż prostą do osi I."},0.1)],2,
          "Prosta przechodzi przez X (2 A; 6,4 V) i T (8 A; 1,6 V), więc U maleje o 0,8 V na każdy amper. Przy I = 0 napięcie wynosiłoby 6,4 + 1,6 = 8 V – to ℰ. Napięcie spada do zera przy I = 8 A + 1,6/0,8 A = 10 A – to I_z.",
          [],"Przedłuż prostą do przecięcia z obiema osiami.","I.7, I.9, VI.12 (SP), VIII.7, VIII.12"),
        openTask("7.3","Opór wewnętrzny akumulatora","Oblicz R_w – opór wewnętrzny akumulatora. Zapisz obliczenia.",[
          num("R_w",0.8,"Ω",{"0.2":"Obliczono opór opornika 𝒯 (U/I w punkcie T), a nie opór wewnętrzny źródła.","1.25":"Obliczono odwrotność nachylenia: ΔI/ΔU. Opór wewnętrzny to |ΔU/ΔI|."},0.02)],3,
          "Z II prawa Kirchhoffa ℰ = I·R_w + U, czyli U = −R_w·I + ℰ. Opór wewnętrzny jest wartością bezwzględną współczynnika kierunkowego prostej U(I): R_w = |1,6 − 6,4|/|8 − 2| Ω = 4,8/6 Ω = 0,8 Ω. Równoważnie: R_w = ℰ/I_z = 8 V/10 A.",
          ["Zapisałem II prawo Kirchhoffa: ℰ = I·R_w + U.","Utożsamiłem R_w z wartością bezwzględną nachylenia prostej U(I) albo zapisałem równania dla dwóch punktów prostej.","Obliczyłem R_w = 0,8 Ω."],
          "Zapisz napięcie na oporniku jako funkcję natężenia prądu i porównaj z równaniem prostej.","I.7, I.9, VI.12 (SP), VIII.7, VIII.12")
      ]
    },
    cke2:{
      step:"Informator 17",name:"Badanie baterii płaskiej",source:"Informator CKE · zadanie 17",...links("INF",72,73),img:"p-inf17",
      alt:"Schemat obwodu: bateria (ℰ, R_w) z wyłącznikiem K, amperomierz A, opornik z suwakiem. Od punktu X prąd płynie przez amperomierz do opornika; suwak w punkcie Y łączy się przewodem z punktem Z na końcu opornika. Woltomierz V dołączony między X i Z.",
      intro:"Uczniowie wyznaczali siłę elektromotoryczną ℰ baterii oraz jej opór wewnętrzny R_w. Zbudowali obwód złożony z tej baterii, woltomierza, amperomierza, opornika z przesuwanym suwakiem oraz wyłącznika K (zobacz rysunek). Przyjmij, że opór suwaka jest równy 0. Dla różnych położeń suwaka uczniowie mierzyli natężenie I prądu przepływającego przez opornik oraz napięcie U na tym oporniku. Niepewność pomiaru napięcia wynosiła ΔU = ±0,1 V, natężenie prądu mierzono z niepewnością ΔI = ±1 mA. Wyniki przedstawili na diagramie współrzędnych (I, U) w postaci punktów pomiarowych z odcinkami niepewności.",
      tasks:[
        openTask("17.1","Napięcie na części opornika","Przyjmij, że amperomierz jest idealny (ma zerowy opór). Wykaż, że napięcie U_{XZ} pomiędzy punktami X i Z jest równe napięciu U_{XY} na części opornika pomiędzy punktami X i Y. Powołaj się na odpowiednie zależności fizyczne, uzasadniające to stwierdzenie.",[],2,
          "Suwak nie ma oporu, więc cały prąd od punktu Y do Z płynie przez suwak, a przez część opornika YZ prąd nie płynie. Napięcie między Y i Z wynosi U_{YZ} = I_{suwak}·0 = 0. Spadek napięcia na idealnym amperomierzu także wynosi 0. Dodając spadki napięć od X do Z, otrzymujemy U_{XZ} = U_{XY} + U_{YZ} = U_{XY}.",
          ["Stwierdziłem, że od punktu Y cały prąd płynie przez suwak o zerowym oporze.","Wykazałem, że U_{YZ} = 0.","Powołałem się na dodawanie napięć: U_{XZ} = U_{XY} + U_{YZ}."],
          "Ile wynosi opór zastępczy połączenia równoległego suwaka o oporze 0 i części YZ opornika?","VIII.2, VIII.10, VIII.12, VIII.13"),
        {...sketchTask(openTask("17.2","Prosta najlepiej dopasowana","Na podstawie modelu zjawiska uczniowie przyjęli, że zależność U(I) jest liniowa: U = −|a|·I + b. Na wykresie narysuj prostą najlepiej dopasowaną do punktów pomiarowych oraz oblicz współczynniki a i b tej prostej. Zapisz niezbędne obliczenia.",[
          num("a",-1.3,"Ω",{"1.3":"Współczynnik a prostej malejącej jest ujemny.","-0.0013":"Natężenie odczytano w miliamperach. Przelicz je na ampery, aby otrzymać a w omach."},0.2),
          num("b",4.8,"V",{"2.5":"Odczytano wartość na początku osi U. Oś napięcia zaczyna się od 2,5 V, a nie od zera – b to napięcie, przy którym prosta przecina oś U (I = 0)."},0.2)],2,
          "Do obliczenia a wybieramy dwa punkty leżące na prostej, w miarę daleko od siebie, np. P_1 ≈ (0,225 A; 4,5 V) i P_2 ≈ (1,175 A; 3,3 V): a = (3,3 − 4,5) V/(1,175 − 0,225) A ≈ −1,3 Ω. Współczynnik b odczytujemy jako rzędną punktu przecięcia prostej z osią U: b ≈ 4,8 V. Akceptowane wartości: a od −1,5 Ω do −1,1 Ω, b od 4,6 V do 5,0 V.",
          ["Narysowałem prostą przechodzącą przez odcinki niepewności możliwie wielu punktów.","Obliczyłem a z dwóch odległych punktów prostej, z natężeniem w amperach.","Odczytałem b jako napięcie przy I = 0."],
          "Punkty do obliczenia nachylenia wybieraj na narysowanej prostej, nie spośród punktów pomiarowych.","I.6, I.9, I.14")),
          extra:"p-inf17w",extraAlt:"Diagram: oś I od 0 do 1300 mA, oś U od 2,5 V do 5,0 V. Osiem punktów pomiarowych z pionowymi odcinkami niepewności ±0,1 V: około (300; 4,4), (410; 4,3), (520; 4,1), (650; 3,9), (790; 3,8), (940; 3,6), (1120; 3,3), (1260; 3,2)."},
        openTask("17.3","Siła elektromotoryczna i opór wewnętrzny baterii","Przyjmij, że współczynniki prostej najlepiej dopasowanej do punktów pomiarowych wynoszą: a = −1,3 Ω ± 0,2 Ω, b = 4,8 V ± 0,2 V. Na podstawie teoretycznego modelu zjawiska oraz wyników doświadczenia wyznacz opór wewnętrzny R_w i siłę elektromotoryczną ℰ baterii. Zapisz odpowiednie zależności fizyczne. Wyniki zapisz z uwzględnieniem niepewności pomiarowych.",[
          num("R_w",1.3,"Ω",{"-1.3":"Opór wewnętrzny jest dodatni. R_w to wartość bezwzględna współczynnika a."},0.05),
          num("ℰ",4.8,"V",{},0.05)],2,
          "Z II prawa Kirchhoffa ℰ = I·R + I·R_w, a U = I·R, więc ℰ = U + I·R_w, czyli U = −R_w·I + ℰ. Porównanie z U = −|a|·I + b daje R_w = |a|, ℰ = b. Wyniki: R_w = (1,3 ± 0,2) Ω, ℰ = (4,8 ± 0,2) V.",
          ["Wyprowadziłem U = −R_w·I + ℰ z II prawa Kirchhoffa.","Utożsamiłem R_w z |a| oraz ℰ z b.","Zapisałem wyniki z niepewnościami: (1,3 ± 0,2) Ω i (4,8 ± 0,2) V."],
          "Zapisz II prawo Kirchhoffa dla obwodu i przekształć je do postaci U(I).","VIII.2, VIII.12, VIII.13",
          "Pola liczbowe sprawdzają wartości. Zapis wyników z niepewnościami oceń według kryteriów.")
      ]
    },
    cke3:{
      step:"czerwiec 2025",name:"Bateria z żarówką i diodami",source:"Czerwiec 2025 · zadanie 8",sheet:S2506,
      intro:"Uczniowie budowali różne obwody elektryczne, w których jako źródło napięcia wykorzystali baterię ℬ o sile elektromotorycznej ℰ = 4,5 V i oporze wewnętrznym r_w = 0,5 Ω.",
      tasks:[
        openTask("8.1","Moc żarówki zasilanej z baterii","W pierwszym doświadczeniu do baterii ℬ podłączono żarówkę o napięciu znamionowym U_z = 4,5 V i mocy znamionowej P_z = 3,5 W. Żarówka świeciła. Zakładamy, że zmiany napięcia na żarówce nie wpływają na jej opór elektryczny. Oblicz moc wydzielaną na żarówce podczas jej świecenia. Zapisz obliczenia.",[
          num("P",2.95,"W",{"3.5":"Podano moc znamionową. Część siły elektromotorycznej odkłada się na oporze wewnętrznym baterii, więc napięcie na żarówce jest mniejsze niż 4,5 V.","3.22":"Obliczono moc całkowitą źródła ℰ·I. Na żarówce wydziela się tylko I²·R."},0.05)],3,
          "Opór żarówki z danych znamionowych: R = U_z²/P_z = 4,5²/3,5 Ω ≈ 5,79 Ω. Z II prawa Kirchhoffa: I = ℰ/(r_w + R) = 4,5/(0,5 + 5,79) A ≈ 0,716 A. Moc na żarówce: P = I²·R ≈ 0,716²·5,79 W ≈ 2,97 W. Akceptowane wyniki: od 2,9 W do 3,0 W.",
          ["Wyznaczyłem opór żarówki z danych znamionowych.","Wyznaczyłem natężenie prądu z II prawa Kirchhoffa, uwzględniając r_w.","Obliczyłem P = I²·R."],
          "Opór żarówki jest stały. Wyznacz go z danych znamionowych, a potem natężenie prądu w obwodzie z baterią.","VIII.7, VIII.8, VIII.9, VIII.12"),
        {...rows(quiz("8.2","Dioda D1 po dołączeniu gałęzi z diodą D2","W kolejnym doświadczeniu do tej samej baterii ℬ podłączono diodę D1 oraz opornik o oporze R (rysunek 1). Dioda D1 świeciła. Następnie dołączono równolegle drugą gałąź z diodą D2 i kolejnym opornikiem o oporze R (rysunek 2). Przyjmij, że opór diody w kierunku zaporowym jest nieskończenie duży. Dokończ zdanie. Wybierz A, B albo C i uzasadnienie 1, 2 albo 3. Po podłączeniu diody D2 dioda D1 będzie świeciła",[
          "A – słabiej, B – tak samo, C – mocniej,",
          "ponieważ opór zastępczy układu: 1 – zwiększy się, 2 – zmniejszy się, 3 – nie zmieni się."
        ],["B","3"],1,[
          "Natężenie prądu płynącego przez D1 się nie zmienia, więc dioda świeci tak samo.",
          "Dioda D2 jest włączona w kierunku zaporowym: jej opór jest nieskończenie duży, więc przez gałąź z D2 prąd nie płynie i opór zastępczy układu się nie zmienia."
        ],"Sprawdź, w którym kierunku jest włączona dioda D2 względem biegunów baterii.","I.7, VIII.13, VIII.14"),[["A","B","C"],["1","2","3"]]),
          extra:"p2506-8",extraAlt:"Rysunek 1: bateria ℬ (ℰ, r_w), biegun dodatni po prawej; w obwodzie dioda D1 i opornik R połączone szeregowo. Rysunek 2: ten sam obwód z dołączoną równolegle gałęzią z opornikiem R i diodą D2; strzałka symbolu D2 jest skierowana przeciwnie do strzałki D1 względem biegunów baterii."}
      ]
    }
  },
  {
    section:"Prąd elektryczny",title:"Półprzewodniki i dioda",code:"P3",icon:"→|",tag:"Opór półprzewodnika i prostowanie prądu",transfer:"",
    cke:{
      step:"Informator 20",name:"Mostek Graetza",source:"Informator CKE · zadanie 20",...links("INF",84,85),img:"p-inf20",
      alt:"Dwa rysunki mostka Graetza: cztery diody tworzą romb o wierzchołkach A (góra), B (lewo), C (dół), D (prawo). Zacisk X połączony z A, zacisk Y z C; węzeł D połączony z zaciskiem Z, węzeł B z zaciskiem W; między Z i W opornik R. Diody: na krawędzi AB przewodzi od A do B, na CB od C do B, na DA od D do A, na DC od D do C. Rysunek 1: X ma potencjał dodatni, Y ujemny. Rysunek 2: X ujemny, Y dodatni.",
      intro:"Mostek Graetza składa się z czterech diod półprzewodnikowych połączonych tak, aby wymusić określony kierunek przepływu prądu przez odbiornik R. Na wejściu układu znajdują się zaciski X, Y, do których podłącza się źródło napięcia zmiennego sinusoidalnie, a na wyjściu – zaciski W, Z, do których można podłączyć opornik R. Rysunek 1 przedstawia tę połowę okresu T zmian napięcia wejściowego, w której większy potencjał jest na zacisku X, a rysunek 2 – kolejną połowę okresu. Węzły obwodu oznaczono literami A, B, C, D.",
      tasks:[
        {...sketchTask(rows(quiz("20.1","Droga prądu w mostku Graetza","Na każdym z rysunków 1 i 2 oznacz zwrot przepływu prądu w obwodzie pomiędzy zaciskami X, Y – narysuj strzałki na odpowiednich fragmentach obwodu. Następnie wskaż, które diody przewodzą i w którą stronę prąd płynie przez opornik.",[
          "Rysunek 1: prąd przewodzą diody",
          "Rysunek 2: prąd przewodzą diody",
          "Na obu rysunkach prąd płynie przez opornik R"
        ],["AB i DC","CB i DA","od W do Z"],2,[
          "Dioda przewodzi tylko w kierunku wskazanym przez jej strzałkę. Z zacisku X (+) prąd płynie do A, przez diodę AB do B, przewodem do W, przez opornik do Z, do D, przez diodę DC do C i do zacisku Y.",
          "Teraz wyższy potencjał ma Y: prąd płynie do C, przez diodę CB do B, do W, przez opornik do Z, do D, przez diodę DA do A i do X.",
          "W obu półokresach prąd płynie przez opornik od W do Z – mostek wymusza jeden kierunek prądu w odbiorniku."
        ],"Zacznij od zacisku o wyższym potencjale i w każdym węźle wybierz diodę, która przewodzi w danym kierunku.","I.6, VIII.14, VII.8"),[
          ["AB i DC","AD i CB","CB i DA"],
          ["AB i DC","CB i DA","AD i DC"],
          ["od W do Z","od Z do W","na przemian"]])),method:true},
        {...sketchTask(rows(quiz("20.2","Napięcie wejściowe i wyjściowe prostownika","Na diagramie 1 narysuj wykres zależności napięcia od czasu między zaciskami X i Y, a na diagramie 2 – analogiczny wykres napięcia między zaciskami W i Z. Wykresy sporządź dla przedziału czasu od t = 0 do t = 2T. Oznacz amplitudy napięć. Przyjmij, że U_{XY}(0) = 0 oraz U_{max XY} = U_{max ZW} = U_{max}. Następnie wybierz cechy narysowanych wykresów.",[
          "Wykres U_{XY}(t) w przedziale od 0 do 2T to",
          "Wykres U_{WZ}(t) w przedziale od 0 do 2T to",
          "Amplituda napięcia U_{WZ} jest równa"
        ],["dwa pełne okresy sinusoidy","cztery jednakowe łuki o tym samym znaku","U_{max}"],2,[
          "Napięcie wejściowe jest sinusoidalne o okresie T, więc w przedziale od 0 do 2T mieści się dokładnie dwa pełne okresy.",
          "Mostek odwraca co drugi półokres. Powstają cztery łuki o tym samym znaku i czasie trwania T/2. Oba wykresy mają zera w chwilach 0, T/2, T, 3T/2 i 2T. W oznaczeniach CKE oba wykresy w pierwszym półokresie mają ten sam znak, zależny od przyjętej konwencji napięcia.",
          "Diody uznajemy za idealne, więc w każdej chwili |U_{WZ}| = |U_{XY}|, a amplituda wynosi U_{max}."
        ],"Przypomnij sobie z zadania 20.1, w którą stronę płynie prąd przez opornik w każdym półokresie.","I.6, VIII.2, VIII.14, IX.12"),[
          ["jeden okres sinusoidy","dwa pełne okresy sinusoidy","cztery pełne okresy sinusoidy"],
          ["dwa pełne okresy sinusoidy","dwa łuki oddzielone przerwami","cztery jednakowe łuki o tym samym znaku"],
          ["U_{max}/2","U_{max}","2U_{max}"]])),method:true,
          extra:"p-inf20d",extraAlt:"Dwa puste diagramy z siatką: diagram 1 z osią U_{XY}, diagram 2 z osią U_{WZ}; na osiach czasu zaznaczono T i 2T oraz punkty pośrednie T/2 i 3T/2."}
      ]
    },
    cke2:{
      step:"Informator 19",name:"Opór półprzewodnika a temperatura",source:"Informator CKE · zadanie 19",...links("INF",83,83),img:"p-inf19",
      alt:"Cztery wykresy oporu R od temperatury T, w każdym zaznaczono R_0 przy T_0. A – prosta rosnąca od R_0. B – krzywa rosnąca coraz szybciej. C – krzywa malejąca od R_0, coraz łagodniej. D – pozioma prosta R = R_0.",
      intro:"Badano zależność oporu typowego półprzewodnika od temperatury. Opór półprzewodnika w temperaturze pokojowej T_0 jest równy R_0.",
      tasks:[
        rows(quiz("19","Wykres R(T) półprzewodnika","Na którym wykresie (spośród A–D) prawidłowo przedstawiono zależność oporu półprzewodnika od temperatury? Zaznacz właściwą odpowiedź.",[
          "Prawidłowy wykres: A, B, C albo D."
        ],["C"],1,[
          "W półprzewodniku wraz ze wzrostem temperatury gwałtownie rośnie liczba swobodnych nośników ładunku, więc opór maleje. Wykres A opisuje metal (opór rośnie w przybliżeniu liniowo)."
        ],"Porównaj, jak temperatura zmienia liczbę nośników ładunku w metalu i w półprzewodniku.","I.8, VIII.4"),[["A","B","C","D"]])
      ]
    }
  }
);

Object.assign(bundles.find(bundle => bundle.code === "P1"), {
  transfer: "Po mostku Wheatstone’a przejdź do obwodu z dwiema gałęziami i sprawdź, jak zmiana w jednej gałęzi wpływa na cały układ.",
  own: {
    name: "Dwie gałęzie i jeden przewód zasilający",
    source: "fizLOGOS · wiązka P01",
    intro: "Idealne źródło 18 V zasila opornik 2 Ω połączony szeregowo z dwiema gałęziami równoległymi. W pierwszej jest opornik 6 Ω, w drugiej 3 Ω.",
    tasks: [
      openTask("1.1", "Opór i prąd całkowity", "Oblicz opór zastępczy całego obwodu i natężenie prądu pobieranego ze źródła.", [
        num("R_z", 4, "Ω", {}, 0.02), num("I", 4.5, "A", {}, 0.02)
      ], 2, "Układ równoległy ma opór 6·3/(6 + 3) Ω = 2 Ω. W połączeniu szeregowym z pozostałym opornikiem całkowity opór wynosi 4 Ω. I = 18 V/4 Ω = 4,5 A.",
      ["Najpierw zastąpiłem obie gałęzie jednym opornikiem."], "Zacznij od elementów podłączonych między tę samą parę węzłów.", "VIII.3, VIII.13"),
      openTask("1.2", "Prądy w gałęziach", "Oblicz napięcie na układzie równoległym i natężenie prądu w każdej gałęzi. Sprawdź I prawo Kirchhoffa.", [
        num("U_r", 9, "V", {}, 0.02), num("I_6", 1.5, "A", {}, 0.02), num("I_3", 3, "A", {}, 0.02)
      ], 3, "Spadek napięcia na oporniku szeregowym wynosi 4,5 A·2 Ω = 9 V, więc na obu gałęziach jest 9 V. I_6 = 9/6 A = 1,5 A i I_3 = 9/3 A = 3 A. Ich suma to 4,5 A.",
      ["Porównałem sumę natężeń prądów w gałęziach z natężeniem prądu ze źródła."], "Napięcie na gałęziach jest wspólne. Wyznacz je z II prawa Kirchhoffa.", "VIII.3, VIII.10, VIII.12"),
      openTask("1.3", "Przerwa w jednej gałęzi", "Gałąź z opornikiem 3 Ω odłączono. Oblicz nową moc opornika 6 Ω oraz porównaj ją z mocą przed odłączeniem.", [
        num("P_przed", 13.5, "W", {}, 0.03), num("P_po", 30.375, "W", {}, 0.06)
      ], 3, "P_przed = 9²/6 W = 13,5 W. Po odłączeniu pozostają połączone szeregowo oporniki 2 Ω i 6 Ω. I = 18/8 A = 2,25 A, więc P_po = 2,25²·6 W ≈ 30,38 W. Całkowite natężenie prądu zmalało, a napięcie na oporniku 6 Ω wzrosło do 13,5 V.",
      ["Przeliczyłem napięcie lub prąd po zmianie połączenia.", "Wyjaśniłem, dlaczego mniejszy prąd całkowity nie przesądza o mocy w tej gałęzi."], "Po odłączeniu gałęzi wyznacz ponownie prąd płynący przez opornik 6 Ω.", "VIII.8, VIII.10, VIII.12, VIII.13")
    ]
  }
});

Object.assign(bundles.find(bundle => bundle.code === "P2"), {
  transfer: "W obu wiązkach parametry źródła wynikają z zależności U(I). Tutaj wykorzystasz je także do bilansu mocy i oceny sprawności.",
  own: {
    name: "Źródło pod zmiennym obciążeniem",
    source: "fizLOGOS · wiązka P02",
    intro: "Dla tego samego źródła przy I = 0,25 A zmierzono U = 8,5 V, a przy I = 0,75 A zmierzono U = 7,5 V. Przyjmij model ze stałym oporem wewnętrznym, pomijalne opory przewodów i dokładne dane modelowe.",
    tasks: [
      openTask("2.1", "Parametry źródła z dwóch pomiarów", "Wyznacz siłę elektromotoryczną i opór wewnętrzny źródła.", [
        num("ℰ", 9, "V", {}, 0.02), num("r_w", 2, "Ω", {}, 0.02)
      ], 2, "Nachylenie wykresu U(I) jest równe (7,5 − 8,5)/(0,75 − 0,25) V/A = −2 Ω. Z U = ℰ − Ir_w wynika r_w = 2 Ω. Podstawienie pierwszej pary daje ℰ = 8,5 V + 0,25 A·2 Ω = 9 V.",
      ["Powiązałem nachylenie z −r_w i rzędną dla I = 0 z ℰ."], "W obliczeniu nachylenia zachowaj tę samą kolejność punktów w liczniku i mianowniku.", "I.9, VIII.7, VIII.12"),
      openTask("2.2", "Bilans mocy", "Do źródła podłączono pojedynczy opornik 4 Ω. Oblicz moc odbiornika, moc strat wewnątrz źródła i sprawność przekazywania energii do odbiornika w procentach.", [
        num("P_R", 9, "W", {}, 0.04), num("P_strat", 4.5, "W", {}, 0.04), num("η", 66.667, "%", {}, 0.15)
      ], 3, "I = 9/(4 + 2) A = 1,5 A. P_R = I²R = 9 W, a P_strat = I²r_w = 4,5 W. Całkowita moc to 13,5 W. η = 9/13,5 ≈ 66,7%.",
      ["W mianowniku sprawności użyłem sumy obu mocy."], "Przez element reprezentujący opór wewnętrzny źródła i przez odbiornik płynie ten sam prąd.", "VIII.7, VIII.8, VIII.12"),
      {...rows(quiz("2.3", "Moc czy sprawność", "Opornik 4 Ω zastąpiono opornikiem 7 Ω. Wskaż, jak zmieniają się moc odbiornika i sprawność. Uzasadnij wybory rachunkiem.", [
        "Moc odbiornika", "Sprawność przekazywania energii"
      ], ["maleje", "rośnie"], 2, [
        "Nowe natężenie to 9/(7 + 2) A = 1 A. Nowa moc wynosi 7 W, czyli mniej niż 9 W.",
        "Nowa sprawność wynosi 7/(7 + 2) ≈ 77,8%, czyli więcej niż 66,7%."
      ], "Wyznacz najpierw nowe natężenie prądu. Sprawność można uprościć, skracając I².", "VIII.7, VIII.8, VIII.12"), [["rośnie","maleje","nie zmienia się"],["rośnie","maleje","nie zmienia się"]]),
        method: true, checks: ["Porównałem wartości mocy i sprawności w obu układach."]}
    ]
  }
});

Object.assign(bundles.find(bundle => bundle.code === "P3"), {
  transfer: "Po analizie mostka idealnego uwzględnij spadek napięcia na rzeczywistych diodach i odczytaj punkty przebiegu wyprostowanego.",
  own: {
    name: "Mostek z dwoma spadkami napięcia",
    source: "fizLOGOS · wiązka P03",
    intro: "Napięcie wejściowe mostka wynosi u(t) = 8 V·sin(2πft), gdzie f = 25 Hz. Każda przewodząca dioda ma stały spadek napięcia 0,75 V. W półokresie tor prądu przez opornik 65 Ω obejmuje dwie diody. Układ nie ma kondensatora wygładzającego. Mierz napięcie wyjściowe bieguna dodatniego względem bieguna ujemnego.",
    tasks: [
      openTask("3.1", "Szczyt przebiegu wyprostowanego", "Oblicz największe wartości napięcia na odbiorniku i natężenia prądu płynącego przez odbiornik.", [
        num("U_max", 6.5, "V", {}, 0.02), num("I_max", 100, "mA", {}, 0.3)
      ], 2, "Gdy napięcie wejściowe osiąga maksimum napięcie na dwóch diodach wynosi 2·0,75 V = 1,50 V. U_max = 8,00 V − 1,50 V = 6,50 V. I_max = 6,50 V/65 Ω = 0,100 A = 100 mA.",
      ["Odjąłem spadki napięć na obu diodach i przeliczyłem wynik na miliampery."], "Policz spadek w całym przewodzącym torze, a następnie zastosuj prawo Ohma do odbiornika.", "VIII.3, VIII.12, VIII.14"),
      sketchTask(openTask("3.2", "Okres napięcia wyjściowego", "Naszkicuj napięcie wyjściowe w pierwszych 40 ms. Zaznacz chwile obu maksimów i podaj okres przebiegu na wyjściu.", [
        num("t_1", 10, "ms", {}, 0.1), num("t_2", 30, "ms", {}, 0.1), num("T_wyj", 20, "ms", {}, 0.1)
      ], 3, "T_wej = 40 ms. Maksima wartości bezwzględnej napięcia wejściowego występują w chwilach T_wej/4 i 3T_wej/4, czyli w 10 i 30 ms. Na wyjściu występują dwa dodatnie maksima o wartości 6,5 V, oddalone od siebie o 20 ms. W krótkich przedziałach czasu obejmujących chwile 0, 20 i 40 ms napięcie wyjściowe jest równe zero.",
      ["Zaznaczyłem dwa dodatnie maksima o wartości 6,5 V.", "Pomiędzy maksimami zaznaczyłem przedział, w którym napięcie jest równe zeru, a nie pojedynczy punkt minimum."], "Narysuj przebieg |u(t)|, obniż o 1,50 V, a wszystkie wartości poniżej zera zastąp zerem.", "I.6, VIII.12, VIII.14, IX.12")),
      openTask("3.3", "Próg przewodzenia", "Wyznacz chwilę rozpoczęcia przewodzenia prądu przez układ po t = 0. Wynik podaj w ms z dokładnością do 0,1 ms.", [
        num("t", 1.2, "ms", {}, 0.05)
      ], 2, "Próg występuje dla 8·sin(2π·25t) = 1,50. Na rosnącym zboczu t = arcsin(1,50/8)/(50π) ≈ 0,001201 s ≈ 1,2 ms. Wcześniej prąd w tym modelu jest równy zero.",
      ["Wziąłem pod uwagę dwa spadki napięcia.", "Wyznaczyłem pierwsze rozwiązanie równania na rosnącym zboczu."], "Ustaw kalkulator w trybie obliczeń w radianach, jeżeli w argumencie sinusa korzystasz z 2πft.", "VIII.12, VIII.14, IX.12")
    ]
  }
});
