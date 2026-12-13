// Dział VII: Elektrostatyka (zadania CKE z Mapy zadań; aktualne 2025–2026 i Informator oraz archiwum 2024 – kontynuacja decyzji Adama z 10.12.2026)
// Kolejność tematów (bez zmian po audycie GPT 10.12): natężenie pola układu ładunków → przewodnik w polu elektrycznym → ruch ładunku w polu, praca i energia
const S2405E = "MFAP-R0-100-2405 · termin główny 2024", S2406E = "MFAP-R0-100-2406 · termin dodatkowy 2024";
const REQ_OLD_E = "Wymagania egzaminacyjne 2023–2024";
bundles.push(
  {
    section:"Elektrostatyka",title:"Siła Coulomba i natężenie pola układu ładunków",code:"E1",icon:"E = kQ/r²",tag:"Superpozycja sił i pól od ładunków punktowych",transfer:"",
    cke:{
      step:"maj 2026",name:"Trzy ładunki w wierzchołkach kwadratu",source:"Maj 2026 · zadanie 7",...links(2605,20,38),img:"e2605-7",
      alt:"Kwadrat o boku a. W lewym dolnym wierzchołku ładunek Q_1 = +Q, w lewym górnym Q_2 = −Q, w prawym górnym Q_3 = +Q; prawy dolny wierzchołek P jest pusty.",
      intro:"Trzy punktowe ładunki elektryczne Q_1, Q_2 i Q_3 umieszczono nieruchomo w wierzchołkach kwadratu o boku a (zobacz rysunek). Między ładunkami jest próżnia. Wartości ładunków wyrażają się przez pewną dodatnią wartość Q: Q_1 = +Q, Q_2 = −Q, Q_3 = +Q. W wierzchołku P nie ma ładunku.",
      tasks:[
        {...rows(quiz("7.1","Siła wypadkowa działająca na Q_3","Na którym rysunku (spośród A–D) prawidłowo zaznaczono kierunek i zwrot wypadkowej siły elektrycznej działającej na ładunek Q_3?",[
          "Prawidłowo zaznaczono na rysunku: A, B, C albo D."
        ],["A"],1,[
          "Ładunek Q_2 = −Q przyciąga Q_3 w lewo siłą o wartości kQ²/a². Ładunek Q_1 = +Q, odległy o a√2, odpycha Q_3 wzdłuż przekątnej (w prawo i w górę) siłą o wartości kQ²/(2a²), dwa razy mniejszej. Suma tych wektorów jest skierowana w lewo i lekko w górę – jak na rysunku A."
        ],"Wyznacz zwroty dwóch sił działających na Q_3 i porównaj ich wartości: odległość Q_1 od Q_3 to przekątna kwadratu.","I.5, I.7, II.12, VII.2"),[["A","B","C","D"]]),
          extra:"e2605-7o",extraAlt:"Cztery rysunki kwadratu z ładunkami Q_1, Q_2, Q_3 i punktem P. Przy Q_3 zaznaczono wektor siły wypadkowej z konstrukcją równoległoboku: A – w lewo i w górę, B – w prawo i w dół, C – w dół i lekko w lewo, D – w górę i lekko w prawo."},
        openTask("7.2","Natężenie pola w wierzchołku P","Wyznacz E_P – wartość wektora wypadkowego natężenia pola elektrycznego w punkcie P – w zależności tylko od a, od Q oraz od odpowiedniej stałej fizycznej. Zapisz równania i przekształcenia oraz podaj postać wzoru na E_P. Pole kontrolne: wpisz wartość ilorazu E_P/(kQ/a²).",[
          num("E_P/(kQ/a²)",0.914,"",{"1.914":"Wektory E_{13} i E_2 mają przeciwne zwroty. Wartość E_2 trzeba odjąć, nie dodać.","0.414":"Ładunek Q_2 leży w odległości a√2 od P, więc E_2 = kQ/(2a²), a nie kQ/a².","1.5":"Dodano wartości E_1 i E_3. Wektory są prostopadłe, więc E_{13} = √2·E_1."},0.005)],4,
          "Wektor natężenia w P jest sumą wektorów natężeń od Q_1, Q_2 i Q_3. W dalszym rachunku E_1, E_2, E_3 i E_P oznaczają wartości tych wektorów. E_1 = E_3 = kQ/a²; wektory są prostopadłe i mają zwroty od dodatnich źródeł Q_1 i Q_3, więc E_{13} = √2·kQ/a² wzdłuż przekątnej od Q_2. E_2 = kQ/(a√2)² = kQ/(2a²), skierowane ku Q_2 – na tej samej prostej, przeciwnie do E_{13}. E_P = E_{13} − E_2 = (kQ/a²)(√2 − 1/2) ≈ 0,914·kQ/a².",
          ["Zapisałem E_1 = E_3 = kQ/a² i E_2 = kQ/(2a²).","Dodałem prostopadłe wektory E_1 i E_3: E_{13} = √2·E_1.","Zauważyłem, że E_{13} i E_2 leżą na jednej prostej i mają przeciwne zwroty: E_P = E_{13} − E_2."],
          "Narysuj trzy wektory natężenia w P. Dwa z nich są prostopadłe, trzeci leży na przekątnej.","I.5, I.7, VII.3, VII.4",
          "Pole liczbowe sprawdza tylko wartość współczynnika. CKE wymaga wzoru E_P = (kQ/a²)(√2 − 1/2); ocenę wyprowadzenia porównaj z kryteriami.")
      ]
    },
    cke2:{
      step:"maj 2024",name:"Natężenie pola w środku kwadratu",source:"Maj 2024 · zadanie 6",sheet:S2405E,req:REQ_OLD_E,img:"e2405-6",
      alt:"Kwadrat o boku a z przekątnymi zaznaczonymi linią przerywaną; S – punkt przecięcia przekątnych. Ładunki: lewy dolny wierzchołek Q_1 = −2q, prawy dolny Q_2 = −q, prawy górny Q_3 = −2q; lewy górny wierzchołek pusty.",
      intro:"Trzy punktowe, ujemne ładunki elektryczne Q_1, Q_2 i Q_3 umieszczono nieruchomo w próżni w wierzchołkach kwadratu o boku a (zobacz rysunek): Q_1 = −2q, Q_2 = −q, Q_3 = −2q, gdzie q > 0. Punkt przecięcia przekątnych kwadratu oznaczamy jako S.",
      tasks:[
        sketchTask(openTask("6","Natężenie pola w punkcie S","Narysuj i podpisz E_S – wektor wypadkowego natężenia pola elektrycznego w punkcie S, z właściwym kierunkiem i zwrotem. Zapisz wzór na E_S w zależności tylko od a, od q i od odpowiedniej stałej fizycznej. Pole kontrolne: wpisz wartość ilorazu E_S/(kq/a²).",[
          num("E_S/(kq/a²)",2,"",{"0.5":"Za odległość od S przyjęto całą przekątną a√2. Punkt S leży w odległości a√2/2 od wierzchołków.","1":"Za odległość od S przyjęto bok a zamiast połowy przekątnej.","10":"Dodano wartości trzech natężeń. Natężenia od Q_1 i Q_3 mają przeciwne zwroty i się znoszą."},0.01)],3,
          "Ładunki Q_1 i Q_3 są równe i leżą symetrycznie względem S, więc ich natężenia w S się znoszą. Zostaje natężenie od Q_2: E_S = k|Q_2|/(a√2/2)² = kq/(a²/2) = 2kq/a². Ładunek Q_2 jest ujemny, więc wektor E_S leży na odcinku SQ_2 i ma zwrot ku Q_2.",
          ["Zauważyłem, że natężenia od Q_1 i Q_3 w S się znoszą.","Przyjąłem odległość S od wierzchołka równą a√2/2.","Narysowałem i podpisałem E_S z początkiem w S, w kierunku SQ_2 i ze zwrotem ku Q_2; zapisałem wzór E_S = 2kq/a²."],
          "Sprawdź, które natężenia w środku kwadratu znoszą się parami.","I.6, VII.4",
          "CKE przyznaje 3 pkt za poprawny wektor i wzór, 2 pkt za poprawny wektor albo poprawną postać wyrażenia na składową wzdłuż SQ_2 (niezależnie od znaku), 1 pkt za rozpoznanie, że pole wypadkowe w S pochodzi tylko od Q_2."))
      ]
    }
  },
  {
    section:"Elektrostatyka",title:"Przewodnik w polu elektrycznym",code:"E2",icon:"+ −",tag:"Indukcja elektrostatyczna i zasada zachowania ładunku",transfer:"",
    cke:{
      step:"Informator 15",name:"Indukcja elektrostatyczna",source:"Informator CKE · zadanie 15",...links("INF",65,66),img:"e-inf15",
      alt:"Dwa doświadczenia obok siebie. W każdym metalowy klocek leży na nieprzewodzącej podstawie, a z prawej strony wisi na nici dodatnio naładowana kulka przybliżana w lewo, ku klockowi. D1: ładunek klocka Q_1 = 0. D2: ładunek klocka Q_2 = ?.",
      intro:"Uczniowie wykonali dwa doświadczenia, D1 i D2. Na początku każdego z nich umieścili metalowy klocek na nieprzewodzącej podstawie. W D1 całkowity ładunek klocka wynosił 0, w D2 był uczniom nieznany. W obu doświadczeniach do klocka powoli zbliżono na niewielką odległość lekką, dodatnio naładowaną kulkę z izolatora, zawieszoną na izolującej nici. Kulka i klocek się nie dotykały.",
      tasks:[
        rows(quiz("15.1","Rozkład ładunków w klocku","Dokończ zdanie. Wybierz A, B albo C oraz 1, 2 albo 3.",[
          "W doświadczeniu D1 po zbliżeniu kulki na powierzchni klocka: A – nie powstaną żadne ładunki, B – z prawej strony (bliżej kulki) wystąpią ładunki ujemne, a z lewej – dodatnie, C – z lewej strony (dalej od kulki) wystąpią ładunki ujemne, a z prawej – dodatnie,",
          "a kulka: 1 – nie oddziałuje z klockiem, 2 – jest przyciągana przez klocek, 3 – jest odpychana przez klocek."
        ],["B","2"],1,[
          "Dodatnia kulka przyciąga elektrony przewodnictwa, więc na bliższej powierzchni pojawia się nadmiar elektronów (ładunek ujemny), a na dalszej ich niedobór (ładunek dodatni). Całkowity ładunek klocka nadal wynosi 0.",
          "Ładunki ujemne są bliżej kulki niż dodatnie, a siła maleje z odległością. Przyciąganie przeważa nad odpychaniem."
        ],"Zastanów się, które ładunki w metalu mogą się przemieszczać i w którą stronę przyciąga je dodatnia kulka.","VII.1, VII.6, VI.4 (SP)"),[["A","B","C"],["1","2","3"]]),
        {...rows(quiz("15.2","Znak ładunku klocka w D2","W doświadczeniu D2 po zbliżeniu kulki na pewną odległość zaobserwowano, że kulka nie jest ani przyciągana, ani odpychana przez klocek. Ustal, czy ładunek całkowity klocka jest dodatni, ujemny czy równy 0. Uzasadnij odpowiedź, powołując się na odpowiednie prawa lub zasady.",[
          "Ładunek całkowity klocka jest: dodatni, ujemny albo równy 0."
        ],["dodatni"],2,[
          "Kulka rozdziela ładunki w klocku: ujemne gromadzą się bliżej niej, dodatnie dalej. Siła od ładunków ujemnych (przyciąganie) i od dodatnich (odpychanie) się równoważą. W jakościowym modelu indukcji bliższy obszar ujemny przyciąga kulkę silniej na jednostkę ładunku niż dalszy obszar dodatni ją odpycha, więc zrównoważenie sił wymaga większej łącznej wartości dodatniego ładunku powierzchniowego. Całkowity ładunek klocka jest więc dodatni. Przy zerowym ładunku, jak w D1, dominuje przyciąganie; nadmiar ładunku ujemnego nie zapewni potrzebnego odpychania."
        ],"Porównaj z D1: przy ładunku równym 0 kulka jest przyciągana. Co trzeba zmienić, aby przyciąganie się zrównoważyło?","VII.1, VII.6, VI.2 (SP), VI.4 (SP)"),[["dodatni","ujemny","równy 0"]]),
          method:true,
          checks:["Opisałem rozkład ładunków po zbliżeniu dodatniej kulki: ujemne są bliżej kulki, dodatnie dalej.","Powiązałem brak siły wypadkowej z równowagą przyciągania i odpychania.","Wyjaśniłem, jak odległość wpływa na siłę i dlaczego do równowagi potrzeba nadmiaru ładunku dodatniego."],
          note:"Poprawne wskazanie daje 1 pkt. Za poprawny znak i pełne uzasadnienie CKE przyznaje łącznie 2 pkt."}
      ]
    }
  },
  {
    section:"Elektrostatyka",title:"Ruch ładunku w polu elektrycznym",code:"E3",icon:"Δp = FΔt",tag:"Pęd, praca i energia w polu elektrycznym",transfer:"",
    cke:{
      step:"czerwiec 2025",name:"Proton w jednorodnym polu elektrycznym",source:"Czerwiec 2025 · zadanie 9",sheet:S2506,img:"e2506-9",
      alt:"Diagram na kratce. Obszar jednorodnego pola między poziomymi płytami: górna naładowana ujemnie, dolna dodatnio; pionowe linie pola ze strzałkami w górę. Z punktu A przy lewym brzegu wychodzi wektor p_A skierowany w prawo i w dół: 8 kratek w prawo i 6 kratek w dół. Punkt B leży na prawym brzegu pola.",
      intro:"Proton o pędzie początkowym p_A i prędkości początkowej o wartości v_A = 10^{4} m/s wpada w punkcie A w obszar jednorodnego pola elektrycznego o natężeniu E. Przelatuje przez to pole w czasie Δt = 1 μs i wypada z niego w punkcie B. Długość boku kratki na diagramie odpowiada umownej jednostce pędu (ujp). Pęd w B oznaczamy p_B, a zmianę pędu Δp_{AB} = p_B − p_A. Masa protonu m = 1,673·10^{−27} kg, ładunek elementarny e = 1,602·10^{−19} C.",
      tasks:[
        sketchTask(openTask("9.1","Konstrukcja wektora pędu w punkcie B","Wartości pędu i zmiany pędu w umownych jednostkach wynoszą: p_A = 10 ujp, Δp_{AB} = 6 ujp. Zaznacz punkt B na polu szkicu. Wyznacz konstrukcyjnie i narysuj p_B – wektor pędu protonu w punkcie B – z właściwym kierunkiem, zwrotem i długością. Wpisz wartość p_B odczytaną z konstrukcji.",[
          num("p_B",8,"ujp",{"16":"Dodano wartości pędów. Pędy dodaje się wektorowo.","4":"Odjęto wartości pędów. Δp_{AB} ma kierunek pola, nie kierunek p_A.","14.4":"Wektor Δp_{AB} skierowano w dół. Siła działająca na proton ma zwrot zgodny z polem E, czyli w górę."},0.1)],2,
          "Z II zasady dynamiki Δp_{AB} = F·Δt, a siła działająca na proton ma zwrot pola E (w górę). Rysujemy w B wektor Δp_{AB} o długości 6 kratek w górę i przenosimy równolegle p_A (8 kratek w prawo, 6 w dół). Wektor p_B jest sumą wektora p_A i wektora Δp_{AB}. Ma współrzędne (8, 0) ujp, czyli jest poziomy, zwrócony w prawo i ma długość 8 ujp.",
          ["Przeniosłem równolegle p_A do punktu B.","Narysowałem Δp_{AB} pionowo w górę, o długości 6 kratek, z początkiem w B (równoległobok) lub na końcu przeniesionego p_A (trójkąt).","Dodałem wektory graficznie i narysowałem p_B od B poziomo w prawo, o długości 8 kratek."],
          "Zmiana pędu ma kierunek i zwrot siły wypadkowej.","I.6, I.7, II.14, VII.3, VII.7",
          "CKE przyznaje 2 pkt za poprawny wektor zmiany pędu i poprawną sumę graficzną. Sam poprawny wektor zmiany pędu daje 1 pkt. Jeden punkt można też uzyskać za poprawny kierunek i zwrot zmiany pędu o złej długości, jeśli dodawanie wektorów jest wykonane poprawnie.")),
        openTask("9.2","Natężenie pola","Wartość wektora zmiany pędu jest równa 0,6 wartości wektora pędu początkowego: Δp_{AB} = 0,6·p_A. Oblicz E – wartość natężenia pola elektrycznego, w którym porusza się proton. Zapisz obliczenia.",[
          num("E",62.7,"N/C",{"104":"Pominięto warunek Δp_{AB} = 0,6·p_A – podstawiono pełny pęd m·v_A.","174":"Pęd podzielono przez 0,6 zamiast pomnożyć."},0.35)],3,
          "Δp_{AB} = F·Δt, F = eE, Δp_{AB} = 0,6·m·v_A. Stąd E = 0,6·m·v_A/(e·Δt) = 0,6·1,673·10^{−27}·10^{4}/(1,602·10^{−19}·10^{−6}) N/C ≈ 62,7 N/C, czyli około 63 N/C.",
          ["Zapisałem II zasadę dynamiki w postaci Δp = F·Δt.","Zapisałem F = eE.","Wykorzystałem Δp_{AB} = 0,6·m·v_A i obliczyłem E."],
          "Połącz trzy zależności: II zasadę dynamiki w postaci pędowej, siłę elektryczną i podany związek między pędami.","II.13, II.14, VII.3, VII.7")
      ]
    },
    cke2:{
      step:"czerwiec 2024",name:"Zbliżanie się naładowanych kulek",source:"Czerwiec 2024 · zadanie 8",sheet:S2406E,req:REQ_OLD_E,img:"e2406-8w",
      alt:"Wykres wartości siły F działającej na kulkę K1 od odległości r od kulki K2, dla r od 0,05 m do 0,10 m. Krzywa malejąca od punktu B (0,05 m; 0,0008 N) do punktu A (0,10 m; 0,0002 N); m.in. około 0,00055 N przy 0,06 m, 0,0004 N przy 0,07 m, 0,0003 N przy 0,08 m, 0,00025 N przy 0,09 m.",
      intro:"Na poziomej płycie umieszczono w pewnej odległości od siebie dwie jednakowe małe kulki K1 i K2, każda o masie m = 5,0 g. Jedną z kulek naładowano ładunkiem dodatnim, a drugą – ujemnym. Początkowo obie kulki były unieruchomione. W chwili t_0 = 0 kulkę K1 zwolniono i zaczęła się ona zbliżać do nieruchomej kulki K2. Siła wypadkowa działająca na K1 jest równa sile oddziaływania elektrycznego z kulką K2 (pomijamy tarcie i oddziaływanie z płytą).",
      tasks:[
        rows(quiz("8.1","Przyspieszenie kulki K1","Dokończ zdanie. Wybierz A, B albo C oraz uzasadnienie 1, 2 albo 3.",[
          "Od chwili t_0 wartość przyspieszenia kulki K1: A – się zwiększa, B – się zmniejsza, C – pozostaje stała,",
          "ponieważ wartość siły wypadkowej działającej na tę kulkę: 1 – się zwiększa, 2 – się zmniejsza, 3 – pozostaje stała."
        ],["A","1"],1,[
          "Z II zasady dynamiki a = F/m, więc przyspieszenie zmienia się tak jak siła.",
          "Kulki się zbliżają, a z prawa Coulomba wartość siły rośnie odwrotnie proporcjonalnie do kwadratu odległości."
        ],"Kulki o ładunkach różnoimiennych się przyciągają. Jak zmienia się odległość i siła?","I.7, VI.2 (SP), II.13, VII.2"),[["A","B","C"],["1","2","3"]]),
        openTask("8.2","Prędkość kulki w punkcie B","W chwili t_0 kulka K1 spoczywała w punkcie A w odległości r_A = 0,10 m od K2. W chwili t_B znalazła się w punkcie B w odległości r_B = 0,05 m od K2 (rysunki 1 i 2). Wykres przedstawia zależność wartości siły wypadkowej działającej na K1 od odległości od K2 podczas ruchu od A do B. Oblicz wartość prędkości kulki w punkcie B. Zapisz obliczenia.",[
          num("v_B",0.089,"m/s",{"0.126":"Pracę obliczono jako F_B·r_B. Dla przyciągających się ładunków punktowych praca pola od A do B to F_B·r_B − F_A·r_A; równoważnie można oszacować pole pod wykresem F(r) między r_B a r_A.","0.1":"Jako średnią siłę przyjęto średnią arytmetyczną wartości F_A i F_B. Wykres nie jest prostą, więc jeden trapez daje zawyżony szacunek. Oszacuj pole pod rzeczywistą krzywą lub użyj zmiany energii potencjalnej."},0.004)],4,
          "Praca siły elektrycznej jest równa przyrostowi energii kinetycznej: W = mv_B²/2 (E_{k A} = 0). Pole pod wykresem od 0,05 m do 0,10 m ≈ 20·10^{−6} J; to samo daje zmiana energii potencjalnej: dla pary różnoimiennych ładunków punktowych, przy zerze energii w nieskończoności, E_p = −k|Q_1·Q_2|/r = −F·r, a praca pola wynosi E_{p A} − E_{p B} = F_B·r_B − F_A·r_A = 0,0008·0,05 − 0,0002·0,10 = 2·10^{−5} J. v_B = √(2W/m) = √(2·2·10^{−5}/0,005) m/s ≈ 0,089 m/s.",
          ["Zapisałem W = E_{k B} − E_{k A} i uwzględniłem E_{k A} = 0.","Wyznaczyłem pracę jako oszacowanie pola pod krzywą F(r) albo z ubytku energii potencjalnej oddziaływania Coulomba.","Obliczyłem v_B z energii kinetycznej, z masą w kilogramach."],
          "Praca siły zmiennej to pole pod wykresem siły od położenia.","I.2, I.7, II.20, VII.5, VII.6"),
      ].map((t,i)=>i===1?{...t,extra:"e2406-8",extraAlt:"Rysunek 1: kulka K2 na początku osi r i kulka K1 w punkcie A w odległości r_A. Rysunek 2: kulka K1 w punkcie B w odległości r_B, mniejszej niż r_A."}:t)
    }
  }
);

// Wiązki fizLOGOS E01–E03 (GPT, elektrostatyka.md, część D)
Object.assign(bundles.find(b=>b.code==="E1"),{
  transfer:"W CKE składa się siły i pola w geometrii kwadratu, a w wiązce fizLOGOS analizuje się ich składowe w układzie osiowym z nierównymi ładunkami i różnymi odległościami.",
  own:{
    name:"Pole elektryczne w układzie elektrod punktowych",source:"fizLOGOS · wiązka E01",img:"e01",
    alt:"Układ osi x i y z dodatnim ładunkiem A na lewo od O, ujemnym B nad O i dodatkowym dodatnim C na prawo od O w drugim etapie.",
    intro:"W próżni unieruchomiono dwa ładunki punktowe A = +30 nC i B = −40 nC. A leży 0,30 m na lewo od O, a B 0,30 m powyżej O. Oś x jest skierowana w prawo, oś y w górę. Przyjmij k = 8,99·10^{9} N·m²/C². W zadaniu 1.1 w O umieszcza się niezaburzający źródeł ładunek próbny −20 nC. W kolejnych zadaniach ładunku próbnego nie ma.",
    tasks:[
      sketchTask(openTask("1.1","Siła działająca na ładunek próbny","Zaznacz na szkicu punkt O. Narysuj wektory obu sił oraz ich wypadkową. Oblicz współrzędne siły wypadkowej i jej wartość w μN.",[
        num("F_x",-59.933,"μN",{"59.933":"Siła działająca na ładunek ujemny ma zwrot przeciwny do natężenia pola."},0.1),
        num("F_y",-79.911,"μN",{"79.911":"Ujemny ładunek próbny jest odpychany przez ujemne źródło B."},0.1),
        num("F_w",99.889,"μN",{"139.844":"Dodano wartości prostopadłych sił zamiast złożyć wektory."},0.2)],3,
        "A przyciąga ładunek próbny w lewo, a B odpycha go w dół. F_x = −k·30·10^{−9}·20·10^{−9}/0,30² N ≈ −59,93 μN; F_y ≈ −79,91 μN; F_w = √(F_x² + F_y²) ≈ 99,89 μN. Wypadkowa ma zwrot w lewo i w dół.",
        ["Narysowałem wektory sił o początku w O: siły pochodzącej od A skierowanej w lewo oraz siły pochodzącej od B skierowanej w dół. Wektor siły od B jest dłuższy.","Narysowałem od O wypadkową skierowaną w lewo i w dół."],
        "Najpierw ustal zwrot każdego oddziaływania, następnie wyznacz współrzędne i długość wektora.","I.5, II.12, VII.2")),
      openTask("1.2","Natężenie pola dwóch źródeł","Po usunięciu ładunku próbnego wyznacz współrzędne i wartość natężenia pola w O. Podaj wyniki w kN/C i określ zwrot wektora.",[
        num("E_x",2.996667,"kN/C",{"-2.996667":"Pole dodatniego źródła A jest skierowane od A, nie ku niemu."},0.01),
        num("E_y",3.995556,"kN/C",{"-3.995556":"Pole ujemnego źródła B jest skierowane ku B."},0.01),
        num("E",4.994444,"kN/C",{"6.992222":"Dodano wartości natężeń zamiast prostopadłych wektorów."},0.015)],3,
        "E_x = k·30·10^{−9}/0,30² N/C ≈ 2,997 kN/C; E_y = k·40·10^{−9}/0,30² N/C ≈ 3,996 kN/C. E = √(E_x² + E_y²) ≈ 4,994 kN/C; w prawo i w górę.",
        ["Określiłem zwrot wektora wypadkowego: w prawo i w górę."],"Zwroty pola zależą od znaków źródeł, nie od usuniętego ładunku próbnego.","I.5, VII.3, VII.4"),
      sketchTask(openTask("1.3","Superpozycja trzech pól","Do układu dodano ładunek C = +120 nC położony 0,60 m na prawo od O. Oblicz wartość natężenia w O w kN/C. Zaznacz na szkicu O i narysuj wektor wypadkowy.",[
        num("E",3.995556,"kN/C",{"7.203":"Pole C skierowano w prawo zamiast w lewo.","9.838":"Dla C użyto odległości 0,30 m zamiast 0,60 m."},0.015)],2,
        "Pole C w O ma zwrot w lewo i wartość k·120·10^{−9}/0,60² N/C ≈ 2,997 kN/C. Znika składowa pozioma, pozostaje pole od B: E ≈ 3,996 kN/C, pionowo w górę.",
        ["Uwzględniłem, że natężenia od A i C znoszą się w poziomie.","Narysowałem wektor wypadkowy od O pionowo w górę."],
        "Porównaj pola od A i C, uwzględniając kwadraty ich odległości.","I.5, VII.3, VII.4"))
    ]
  }
});

Object.assign(bundles.find(b=>b.code==="E2"),{
  transfer:"W CKE rozpatruje się indukcję w klocku pod wpływem dodatniej kulki, a w wiązce fizLOGOS analizuje się metalową czaszę w polu ujemnego źródła oraz ilościowy model równoważenia oddziaływań.",
  own:{
    name:"Metalowa czasza w polu elektrycznym",source:"fizLOGOS · wiązka E02",img:"e02",
    alt:"Metalowa zaokrąglona czasza na izolującej podstawie nad ujemnie naładowaną małą kulką, a w drugim kadrze uproszczony model z dwoma ładunkami punktowymi na osi.",
    intro:"Metalową czaszę ustawiono na izolującym uchwycie nad małą ujemnie naładowaną kulką; nie ma kontaktu ani przepływu ładunku z otoczenia. Kulka znajduje się na osi symetrii czaszy. W zadaniu 2.1 czasza jest początkowo obojętna. W zadaniu 2.2 używamy odrębnego, uproszczonego modelu dwóch punktowych skupień ładunku, a nie dokładnego rozkładu ładunku na powierzchni metalu.",
    tasks:[
      {...rows(quiz("2.1","Indukcja i zwrot oddziaływania","Czasza jest początkowo obojętna. Wybierz znak ładunku na powierzchni czaszy bliższej kulce oraz rodzaj oddziaływania kulki z czaszą. Uzasadnij oba wybory, wskazując ruch elektronów.",[
        "Ładunek na powierzchni czaszy położonej bliżej kulki jest:",
        "Kulka i czasza:"
      ],["dodatni","przyciągają się"],2,[
        "Ujemna kulka odpycha elektrony ku dalszej części metalu. Bliżej kulki pozostaje niedobór elektronów, czyli dodatni ładunek powierzchniowy; suma ładunków czaszy nadal wynosi zero.",
        "Bliższy obszar dodatni przyciąga kulkę silniej, niż dalszy obszar ujemny ją odpycha, więc przeważa przyciąganie."
      ],"Porównaj zwrot siły na elektrony i odległości obszarów o przeciwnych znakach.","VII.1, VII.6, VI.4 (SP)"),[["ujemny","równy 0","dodatni"],["odpychają się","nie wywierają na siebie wypadkowej siły elektrycznej","przyciągają się"]]),
        method:true,
        checks:["Wyjaśniłem, że elektrony oddalają się od kulki i pozostawiają ładunek dodatni na bliższej powierzchni czaszy.","Porównałem odległości i wyjaśniłem, dlaczego przyciąganie przeważa nad odpychaniem."]},
      openTask("2.2","Równowaga sił w modelu punktowym","W osobnym modelu na pionowej osi nieruchomy ładunek próbny −q leży 0,20 m poniżej skupienia +8 nC i 0,40 m poniżej skupienia −Q, gdzie Q > 0. Oblicz Q oraz całkowity ładunek obu skupień w nC, jeżeli wypadkowa siła elektryczna działająca na ładunek próbny jest równa zeru. Wyjaśnij znak sumy.",[
        num("Q",32,"nC",{"8":"Przyjęto równe ładunki, pomijając różne odległości.","16":"Użyto zależności odwrotnej od odległości zamiast od jej kwadratu."},0.1),
        num("Q_sum",-24,"nC",{"40":"Dodano wartości bezwzględne zamiast ładunków ze znakami.","24":"Odjęto ładunek dodatni od wartości ujemnego, ale pominięto znak sumy."},0.1)],2,
        "Ładunek +8 nC przyciąga ładunek próbny w górę, a ładunek −Q odpycha go w dół. Z równowagi kq·8/0,20² = kq·Q/0,40² (ładunki w tej samej jednostce); Q = 8·(0,40/0,20)² nC = 32 nC. Q_sum = 8 − 32 nC = −24 nC.",
        ["Wyjaśniłem, że bardziej oddalone ujemne skupienie musi mieć większą wartość ładunku. Dlatego suma jest ujemna."],
        "Zrównaj wartości przeciwnie skierowanych sił Coulomba, zachowując znaki przy obliczaniu sumy ładunków.","VII.1, VII.2, VII.6"),
      {...rows(quiz("2.3","Znak ładunku przewodnika","Wróć do doświadczenia z metalową czaszą i ujemną kulką. W drugim doświadczeniu, przy tej samej geometrii, wypadkowa siła elektryczna wywierana przez czaszę na kulkę jest równa zeru. Ustal znak całkowitego ładunku czaszy i uzasadnij odpowiedź bez utożsamiania czaszy z układem dwóch ładunków punktowych.",[
        "Całkowity ładunek czaszy jest:"
      ],["ujemny"],2,[
        "Obojętna czasza przyciąga ujemną kulkę wskutek indukcji. Zanik siły wypadkowej wymaga dodatkowego odpychania, które zapewnia nadmiar ładunku ujemnego na czaszy. Dodatni nadmiar wzmocniłby przyciąganie. Model z zadania 2.2 ilustruje mechanizm, ale nie wyznacza rzeczywistego ładunku czaszy."
      ],"Zestaw skutek indukcji w obojętnym przewodniku z oddziaływaniem nadmiarowego ładunku.","VII.1, VII.6, VI.2 (SP), VI.4 (SP)"),[["ujemny","równy 0","dodatni"]]),
        method:true,
        checks:["Powiązałem przyciąganie przez obojętną czaszę z indukcją.","Wyjaśniłem, że do równowagi potrzeba odpychania, które daje ujemny nadmiar ładunku na czaszy."]}
    ]
  }
});

Object.assign(bundles.find(b=>b.code==="E3"),{
  transfer:"W CKE analizuje się pęd protonu i przyciąganie kulek, a w wiązce fizLOGOS bada się odchylenie ujemnej cząstki i oddalanie odpychających się ładunków.",
  own:{
    name:"Ruch naładowanych cząstek i kulek",source:"fizLOGOS · wiązka E03",img:"e03",
    alt:"Ujemna cząstka w jednorodnym polu skierowanym pionowo w dół oraz oddzielny wykres wartości siły odpychania dwóch kulek od ich odległości.",
    intro:"W próżni, w warunkach, w których można pominąć grawitację, ujemnie naładowana mikrocząstka ma masę 2,0 mg i ładunek −4,0 nC. Wpada w obszar jednorodnego pola skierowanego pionowo w dół. Jej początkowy pęd jest poziomy, w prawo, o wartości 12 nN·s. Po 1,0 ms opuszcza pole; wartość zmiany pędu wynosi 5,0 nN·s. Pomijamy inne siły. Odrębny układ w zadaniu 3.3 to dwie małe kulki o ładunkach jednoimiennych, jedna nieruchoma, druga o masie 2,0 g, początkowo w spoczynku. Ich oddziaływanie w przybliżeniu punktowym opisuje wykres F(r) = K/r², K = 6,0·10^{−6} N·m². Tarcie pomijamy.",
    tasks:[
      sketchTask(openTask("3.1","Pęd końcowy mikrocząstki","Zaznacz punkt B na polu szkicu. Narysuj od B wektor zmiany pędu oraz pęd końcowy. Przyjmij skalę 1 kratka = 1 nN·s. Podaj współrzędną pionową pędu końcowego (oś y w górę) oraz jego wartość.",[
        num("p_y",5,"nN·s",{"-5":"Na ujemną cząstkę działa siła skierowana przeciwnie do wektora natężenia pola."},0.05),
        num("p_B",13,"nN·s",{"17":"Dodano długości prostopadłych wektorów.","7":"Odjęto długości wektorów zamiast złożyć je geometrycznie."},0.05)],2,
        "Zmiana pędu ma zwrot w górę. p_x = 12 nN·s, p_y = +5 nN·s. Wektor p_B ma początek w B, współrzędne (12,5) nN·s (pierwsza i druga współrzędna), a jego długość wynosi √(12² + 5²) = 13 nN·s.",
        ["Narysowałem zmianę pędu od B pionowo w górę na 5 kratek.","Narysowałem pęd końcowy od B: 12 kratek w prawo i 5 w górę."],
        "Ustal zwrot siły działającej na ujemny ładunek i złóż pędy wektorowo.","I.5, I.6, II.14, VII.7")),
      openTask("3.2","Natężenie pola i przyspieszenie","Oblicz natężenie pola w kN/C oraz wartość przyspieszenia cząstki w m/s².",[
        num("E",1.25,"kN/C",{"3":"Użyto pędu początkowego zamiast wartości zmiany pędu.","0.25":"Zamiast wartości zmiany pędu 5 nN·s przyjęto jedną jednostkę skali, 1 nN·s."},0.01),
        num("a",2.5,"m/s²",{"6":"Do obliczenia siły użyto pędu początkowego zamiast jego zmiany."},0.03)],2,
        "E = Δp/(|q|·Δt) = 5·10^{−9}/(4·10^{−9}·10^{−3}) N/C = 1250 N/C = 1,25 kN/C. F = Δp/Δt = 5·10^{−6} N. a = F/m = 5·10^{−6}/(2·10^{−6}) m/s² = 2,5 m/s².",
        [],"Przelicz milisekundę i miligramy na jednostki SI; połącz zmianę pędu z siłą.","II.13, II.14, VII.3, VII.7"),
      openTask("3.3","Przyspieszenie i energia odpychanej kulki","Ruchomą kulkę zwolniono w odległości r_A = 0,10 m od nieruchomej. Oblicz stosunek wartości przyspieszeń a_A/a_B oraz szybkość w cm/s po oddaleniu do r_B = 0,30 m. Wyjaśnij, dlaczego wartość przyspieszenia maleje.",[
        num("a_A/a_B",9,"",{"3":"Przyjęto zależność odwrotną od odległości zamiast od jej kwadratu.","0.111111":"Odwrócono kolejność przyspieszeń w ilorazie."},0.03),
        num("v_B",20,"cm/s",{"34.641":"Przyjęto stałą siłę początkową na całej drodze.","25.820":"Przyjęto średnią arytmetyczną sił końcowych jako średnią na całej drodze."},0.1)],3,
        "a_A/a_B = F_A/F_B = (r_B/r_A)² = 9. Siła i przyspieszenie maleją przy wzroście odległości. Dla ładunków jednoimiennych E_p = K/r. W = K·(1/r_A − 1/r_B) = 40 μJ. E_{kB} = W, v_B = √(2W/m) = 0,20 m/s = 20 cm/s.",
        [],"Zależność siły od odległości daje stosunek przyspieszeń; do obliczenia szybkości wykorzystaj zmianę energii potencjalnej lub pole pod krzywą.","II.13, II.20, II.22, VII.2, VII.7, VII.8, VII.9")
    ]
  }
});
