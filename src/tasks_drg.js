// Dział V: Drgania (zadania CKE z Mapy zadań; aktualne 2025–2026 oraz archiwum 2023–2024 – decyzja Adama 10.12.2026)
// Kolejność tematów (po audycie GPT 10.12): wykresy ruchu harmonicznego → siła sprężystości i okres → energia drgań i zderzenia sprężyste
const S2306 = "MFAP-R0-100-2306 · termin dodatkowy 2023", S2405 = "MFAP-R0-100-2405 · termin główny 2024", S2406 = "MFAP-R0-100-2406 · termin dodatkowy 2024";
const REQ_OLD = "Wymagania egzaminacyjne 2023–2024";
bundles.push(
  {
    section:"Drgania",title:"Ruch harmoniczny i jego wykresy",code:"D1",icon:"x(t)",tag:"Prędkość, przyspieszenie i siła w ruchu harmonicznym",transfer:"",
    cke:{
      step:"maj 2024",name:"Ciężarek drgający na pionowej sprężynie",source:"Maj 2024 · zadanie 3",sheet:S2405,req:REQ_OLD,img:"d2405-3",
      alt:"Wykres współrzędnej prędkości v_y ciężarka od czasu t do około 0,66 s. Sinusoida o amplitudzie 0,6 m/s: v_y = 0 dla t = 0; 0,2; 0,4 i 0,6 s, maksimum 0,6 m/s dla t = 0,1 s i 0,5 s, minimum −0,6 m/s dla t = 0,3 s.",
      intro:"Ciężarek o masie m = 100,0 g jest zawieszony na sprężynie i wykonuje drgania harmoniczne w kierunku pionowym, w jednorodnym ziemskim polu grawitacyjnym. Ciężarek drga wzdłuż osi y skierowanej pionowo w górę. Wykres przedstawia zależność współrzędnej prędkości v_y ciężarka od czasu t; dodatnia v_y oznacza zwrot prędkości w górę. Przyjmij model: na ciężarek działają tylko siła sprężystości F_s i siła grawitacji F_g, siła sprężystości jest proporcjonalna do wydłużenia sprężyny ponad jej długość swobodną, układ związany z ziemią jest inercjalny, pomijamy opory ruchu i masę sprężyny, g = 9,81 m/s².",
      tasks:[
        quiz("3.1","Siły, energia i przyspieszenie z wykresu prędkości","Oceń prawdziwość stwierdzeń.",[
          "W chwili t = 0,2 s siły działające na ciężarek się równoważą.",
          "Energia kinetyczna ciężarka w chwili t = 0,1 s jest równa energii kinetycznej ciężarka w chwili t = 0,3 s.",
          "Wartość przyspieszenia ciężarka w chwili t = 0,4 s jest większa od wartości przyspieszenia ciężarka w chwili t = 0,5 s."
        ],["F","P","P"],2,[
          "W chwili t = 0,2 s prędkość jest równa zeru, więc ciężarek jest w skrajnym położeniu. Tam wartość bezwzględna wychylenia jest największa, a siła wypadkowa i przyspieszenie mają największe wartości.",
          "W obu chwilach wartość prędkości wynosi 0,6 m/s (zmienia się tylko zwrot), więc energie kinetyczne są równe.",
          "W chwili 0,4 s ciężarek jest w skrajnym położeniu (v_y = 0, największa wartość przyspieszenia), a w chwili 0,5 s przechodzi przez równowagę (największa wartość prędkości, przyspieszenie równe zeru)."
        ],"Zero prędkości oznacza skrajne położenie, a największa wartość prędkości – położenie równowagi.","I.7, V.2, V.4, V.6"),
        {...sketchTask(pick(quiz("3.2","Siły w punkcie P","Siły działające na ciężarek równoważą się w punkcie y = 0, a skrajne położenia to y = A i y = −A. W pewnej chwili ciężarek znalazł się w punkcie P między 0 a −A (zobacz rysunek). Narysuj i podpisz siłę sprężystości F_s i siłę grawitacji F_g działające na ciężarek w punkcie P, zachowując relację między ich wartościami. Wybierz znak relacji: F_s … F_g.",["Wybierz znak"],[">"],2,[
          "Poniżej położenia równowagi sprężyna jest rozciągnięta bardziej niż w równowadze, więc F_s > F_g. Obie siły zaczepiamy w P: F_s pionowo w górę (dłuższa), F_g pionowo w dół (krótsza). Siła wypadkowa jest skierowana w górę, ku położeniu równowagi."
        ],"W położeniu równowagi F_s = F_g. Zastanów się, jak zmienia się wydłużenie sprężyny poniżej tego punktu.","I.6, I.7, II.13, V.2"),[">","=","<"])),
          method:true,
          checks:[
            "1 pkt: oba podpisane wektory zaczepiono w P, pionowo, F_s w górę i F_g w dół.",
            "2 pkt: spełniono kryterium za 1 pkt, wektor F_s jest dłuższy i wybrano F_s > F_g."
          ],
          note:"Porównaj swój szkic z kryteriami. Jeśli spełniasz oba, przyznaj łącznie 2 pkt.",
          extra:"d2405-3p",extraAlt:"Pionowa oś y z zaznaczonymi poziomami A, 0 i −A. Punkt P leży na osi między 0 a −A, bliżej −A. Obok strzałka g skierowana w dół."},
        openTask("3.3","Siła sprężystości w najniższym położeniu","Oblicz wartość siły sprężystości działającej na ciężarek w chwili, gdy znajduje się on w najniższym położeniu. Zapisz obliczenia.",[
          num("F_s max",1.92,"N",{"0.981":"To wartość siły grawitacji, równa wartości siły sprężystości w położeniu równowagi. W najniższym położeniu sprężyna jest bardziej rozciągnięta.","0.94":"To wartość siły wypadkowej m·a_max. W najniższym położeniu do tej wartości trzeba dodać mg, aby uzyskać wartość siły sprężystości.","1923":"Masę podstawiono w gramach. 100 g to 0,1 kg."},0.03)],4,
          "Z wykresu odczytujemy v_max = 0,6 m/s i T = 0,4 s, więc ω = 2π/T. Sposób 1, II zasada dynamiki: w najniższym położeniu przyspieszenie jest skierowane w górę, a_max = ω·v_max ≈ 9,42 m/s². Z m·a_max = F_s − mg otrzymujemy F_s ≈ 1,92 N. Sposób 2, prawo Hooke'a: F_s = k(Δl_0 + A), gdzie Δl_0 to wydłużenie w równowadze. Z kΔl_0 = mg, k = mω² i A = v_max/ω wynika F_s = mg + mω·v_max ≈ 1,92 N. Sposób 3, siła wypadkowa: F_s − mg = kA. Podstawienie k = mω² i A = v_max/ω daje ten sam wynik.",
          ["Odczytałem z wykresu okres T i prędkość maksymalną v_max.","Użyłem II zasady dynamiki z a_max = ω·v_max, prawa Hooke'a z wydłużeniem Δl_0 + A albo zależności F_s − mg = kA.","Otrzymałem F_s ≈ 1,92 N z poprawną jednostką."],
          "W najniższym położeniu siła wypadkowa jest skierowana w górę i ma największą wartość.","I.7, II.13, V.1, V.2, V.5")
      ]
    },
    cke2:{
      step:"czerwiec 2024",name:"Wykres przyspieszenia ciała drgającego",source:"Czerwiec 2024 · zadanie 3",sheet:S2406,req:REQ_OLD,img:"d2406-3",
      alt:"Wykres współrzędnej przyspieszenia a_x ciała od czasu t dla t od 0 do 6,4 s. Kosinusoida o amplitudzie 0,25 m/s²: maksimum 0,25 m/s² dla t = 0; 3,2 i 6,4 s, minimum −0,25 m/s² dla t = 1,6 s i 4,8 s, zera dla t = 0,8; 2,4; 4,0 i 5,6 s.",
      intro:"Ciało C o masie m = 0,10 kg porusza się wzdłuż osi x ruchem drgającym harmonicznym. Wykres przedstawia zależność współrzędnej przyspieszenia a_x ciała od czasu t. Ruch opisujemy w układzie inercjalnym.",
      tasks:[
        quiz("3.1","Ruch w przedziale od 2,4 s do 3,2 s","Oceń prawdziwość stwierdzeń dotyczących przedziału czasu od t = 2,4 s do t = 3,2 s.",[
          "Wartość prędkości ciała C rośnie.",
          "Odległość ciała C od położenia równowagi maleje.",
          "Wartość siły wypadkowej działającej na ciało C rośnie."
        ],["F","F","P"],2,[
          "W chwili 2,4 s przyspieszenie jest zerowe, więc ciało przechodzi przez położenie równowagi z największą prędkością. Do 3,2 s oddala się od niego i zwalnia.",
          "Wartość przyspieszenia rośnie od 0 do 0,25 m/s². Ponieważ a_x = −ω²x, wartość przyspieszenia jest proporcjonalna do wartości bezwzględnej wychylenia, więc odległość od równowagi rośnie.",
          "Siła wypadkowa F = ma rośnie razem z wartością przyspieszenia."
        ],"W ruchu harmonicznym przyspieszenie jest proporcjonalne do wychylenia i ma przeciwny zwrot.","I.7, V.2, V.4"),
        openTask("3.2","Siła maksymalna i częstotliwość","Dokończ zdania: maksymalna wartość siły wypadkowej działającej na ciało C wynosi … N; częstotliwość drgań ciała C wynosi … Hz.",[
          num("F_max",0.025,"N",{"0.25":"To przyspieszenie maksymalne w m/s². Pomnóż je przez masę 0,10 kg.","0.0025":"Przyjęto masę 0,01 kg zamiast 0,10 kg. Sprawdź miejsce przecinka w danych."},0.0005),
          num("f",0.3125,"Hz",{"3.2":"To okres drgań w sekundach. Częstotliwość jest jego odwrotnością.","0.625":"To odwrotność połowy okresu. Pełny okres to odstęp między dwoma kolejnymi maksimami: 3,2 s.","1.96":"To częstość kołowa ω = 2π/T. Częstotliwość to f = 1/T."},0.003)],2,
          "F_max = m·a_max = 0,10 kg · 0,25 m/s² = 0,025 N. Kolejne maksima przyspieszenia są w chwilach 0 i 3,2 s, więc T = 3,2 s i f = 1/T = 0,3125 Hz.",
          ["Odczytałem a_max z wykresu.","Zastosowałem II zasadę dynamiki F_max = m·a_max.","Odczytałem pełny okres T i obliczyłem f = 1/T."],"Okres odczytaj jako odstęp między dwoma kolejnymi maksimami wykresu.","I.7, V.2, V.4"),
        openTask("3.3","Prędkość w chwili 0,8 s","Oblicz wartość prędkości ciała C w chwili t = 0,8 s. Zapisz obliczenia.",[
          num("v",0.127,"m/s",{"0.2":"Pomnożono a_max przez czas 0,8 s. Przyspieszenie nie jest stałe.","0.8":"Pomnożono a_max przez okres. W ruchu harmonicznym v_max = a_max/ω.","0.0124":"Użyto ω = 2π·T zamiast ω = 2π/T."},0.004)],3,
          "W chwili 0,8 s przyspieszenie jest równe zeru, więc ciało przechodzi przez położenie równowagi i jego prędkość ma największą wartość. Z v_max = ωA i a_max = ω²A wynika v_max = a_max/ω = a_max·T/(2π) = 0,25·3,2/(2π) m/s ≈ 0,127 m/s ≈ 0,13 m/s.",
          ["Zauważyłem, że a = 0 w chwili 0,8 s, więc prędkość jest maksymalna.","Połączyłem a_max = ω·v_max i ω = 2π/T."],
          "Co oznacza zerowe przyspieszenie w ruchu harmonicznym?","I.7, V.3, V.4")
      ]
    }
  },
  {
    section:"Drgania",title:"Siła sprężystości i okres drgań",code:"D2",icon:"T = 2π√(m/k)",tag:"Ciężarek na sprężynie i pomiar okresu",transfer:"",
    cke:{
      step:"czerwiec 2025",name:"Drgania klocka na sprężynie",source:"Czerwiec 2025 · zadanie 5",sheet:S2506,img:"d2506-5",
      alt:"Oś x w centymetrach skierowana w górę z oznaczeniami 0, x_0 = 5 i 10. Trzy położenia klocka na sprężynie: najwyższe (x = 10 cm, sprężyna o długości swobodnej), położenie równowagi (x_0 = 5 cm) i najniższe (x = 0). Obok strzałki g w dół.",
      intro:"Klocek, na który działa siła ciężkości o wartości F_c = 1,0 N, jest zawieszony na sprężynie i wykonuje drgania harmoniczne wzdłuż osi x zwróconej pionowo w górę. Najniższe położenie klocka: x = 0 cm, położenie równowagi sił: x_0 = 5 cm, najwyższe położenie: x = 10 cm. W najwyższym położeniu sprężyna ma długość swobodną. Na klocek działają tylko siła sprężystości F_s i siła ciężkości F_c; siła sprężystości jest proporcjonalna do wydłużenia sprężyny ponad jej długość swobodną; pomijamy opory ruchu i masę sprężyny; g = 9,81 m/s². Dodatnia współrzędna siły oznacza zwrot w górę.",
      tasks:[
        sketchTask(openTask("5.1","Wykresy współrzędnych sił","Narysuj wykresy zależności F_{s x}, F_{c x} oraz siły wypadkowej F_{w x} od x dla 0 ≤ x ≤ 10 cm. Wpisz wartości odczytane z wykresów.",[
          num("F_{s x} dla x = 0",2,"N",{"1":"To wartość w położeniu równowagi. W x = 0 wydłużenie sprężyny jest dwa razy większe.","-2":"Sprężyna rozciągnięta ciągnie klocek w górę – współrzędna jest dodatnia."},0.02),
          num("F_{c x}",-1,"N",{"1":"Siła ciężkości ma zwrot w dół, przeciwny do osi x."},0.02),
          num("F_{w x} dla x = 0",1,"N",{"3":"Dodano wartości sił: 2 N + 1 N = 3 N. Należy dodać współrzędne: +2 N + (−1 N) = +1 N.","-1":"W najniższym położeniu siła wypadkowa jest skierowana w górę, ku położeniu równowagi."},0.02),
          num("F_{w x} dla x = 10 cm",-1,"N",{"1":"W najwyższym położeniu sprężyna nie działa, zostaje sama siła ciężkości skierowana w dół.","0":"W x = 10 cm siła sprężystości jest zerowa, ale siła ciężkości nadal działa."},0.02)],3,
          "W x_0 = 5 cm siły się równoważą, więc k·5 cm = 1 N i k = 20 N/m. Wydłużenie sprężyny wynosi (10 cm − x), więc F_{s x} = k(0,10 m − x): prosta od 2 N (x = 0) do 0 (x = 10 cm). F_{c x} = −1 N dla każdego x. F_{w x} = F_{s x} + F_{c x}: prosta od 1 N (x = 0) przez 0 (x = 5 cm) do −1 N (x = 10 cm).",
          ["Siła sprężystości: odcinek od 2 N przy x = 0 do 0 N przy x = 10 cm.","Siła ciężkości: poziomy odcinek na wysokości −1 N.","Siła wypadkowa: odcinek od 1 N przy x = 0 do −1 N przy x = 10 cm, przez 0 N przy x = 5 cm."],
          "Ustal najpierw, gdzie sprężyna ma długość swobodną, a gdzie siły się równoważą.","I.6, I.7, II.13, V.1, V.2",
          "CKE przyznaje po 1 pkt za każdy poprawny wykres na opisanych i wyskalowanych osiach. Pola liczbowe pomagają sprawdzić szkic.")),
        openTask("5.2","Okres drgań klocka","Oblicz okres drgań klocka. Zapisz obliczenia.",[
          num("T",0.4486,"s",{"0.634":"Użyto wydłużenia 10 cm zamiast 5 cm w warunku równowagi.","4.49":"We wzorze T = 2π√(Δx_0/g) użyto Δx_0 w centymetrach zamiast w metrach.","0.0714":"Pominięto czynnik 2π."},0.003)],3,
          "Współrzędna siły wypadkowej ma postać F_{w x} = −kΔx_1, gdzie Δx_1 = x − x_0 jest wychyleniem ze znakiem od położenia równowagi, więc T = 2π√(m/k). Z warunku równowagi mg = kΔx_0 (Δx_0 = 5 cm): m/k = Δx_0/g. T = 2π√(0,05 m / 9,81 m/s²) ≈ 0,45 s.",
          ["Zapisałem T = 2π√(m/k).","Zapisałem warunek równowagi mg = kΔx_0 z Δx_0 = 5 cm.","Połączyłem oba związki: T = 2π√(Δx_0/g)."],
          "Masy klocka nie podano wprost. Wyraź m/k przez wydłużenie w położeniu równowagi.","I.7, V.1, V.2, V.5")
      ]
    },
    cke2:{
      step:"czerwiec 2023",name:"Wyznaczanie przyspieszenia ziemskiego",source:"Czerwiec 2023 · zadanie 4",sheet:S2306,req:REQ_OLD,
      intro:"Uczniowie wyznaczali przyspieszenie ziemskie za pomocą linijki, stopera, sprężyny, ciężarka i statywu. Sprężynę zamocowano pionowo i zawieszono na niej ciężarek. Gdy ciężarek zwisał nieruchomo, wydłużenie sprężyny ponad jej długość swobodną wynosiło x = 7,8 cm. Po wprawieniu ciężarka w drgania pionowe uczniowie zmierzyli czas t_n = 11,2 s pewnej liczby n pełnych drgań i na tej podstawie wyznaczyli okres T = 0,56 s. Pomijamy masę sprężyny.",
      tasks:[
        openTask("4.1","Liczba pełnych drgań","Ustal liczbę n pełnych drgań ciężarka. Odpowiedź uzasadnij.",[
          num("n",20,"",{"0.05":"Podzielono okres przez czas. Liczba drgań to n = t_n/T.","6.272":"Pomnożono czas przez okres zamiast podzielić."},0.01)],2,
          "Okres wyznaczono jako T = t_n/n, więc n = t_n/T = 11,2 s / 0,56 s = 20.",
          ["Zapisałem T = t_n/n.","Przekształciłem równanie i obliczyłem liczbę pełnych drgań."],
          "Jak z czasu wielu drgań oblicza się okres jednego?","I.7, I.13"),
        openTask("4.2","Przyspieszenie ziemskie z pomiaru","Oblicz wartość przyspieszenia ziemskiego na podstawie danych x oraz T uzyskanych w doświadczeniu.",[
          num("g",9.82,"m/s²",{"982":"Wydłużenie podstawiono w centymetrach. Zamień 7,8 cm na 0,078 m.","0.249":"Pominięto czynnik 4π²: g = 4π²x/T².","5.5":"Okres nie został podniesiony do kwadratu: g = 4π²x/T².","0.102":"Odwrócono iloraz: g = 4π²x/T², a nie T²/(4π²x)."},0.03)],3,
          "Z okresu drgań: (2π/T)² = k/m. Z równowagi ciężarka zwisającego nieruchomo: mg = kx, czyli g/x = k/m. Stąd (2π/T)² = g/x i g = 4π²x/T² = 4·9,87·0,078 m / (0,56 s)² ≈ 9,8 m/s².",
          ["Zapisałem związek okresu z k i m: T = 2π√(m/k).","Zapisałem warunek równowagi mg = kx.","Wyeliminowałem k/m i obliczyłem g."],
          "Masy i współczynnika sprężystości nie znasz – potrzebujesz tylko ich ilorazu.","I.7, V.5")
      ]
    },
  },
  {
    section:"Drgania",title:"Energia drgań i zderzenia sprężyste",code:"D3",icon:"kx²/2",tag:"Energia sprężystości i zasady zachowania",transfer:"",
    cke:{
      step:"czerwiec 2026",name:"Zderzenie klocków ze sprężyną",source:"Czerwiec 2026 · zadanie 3",sheet:S2606,img:"d2606-3",
      alt:"Trzy rysunki. Rysunek 1: klocek A z prędkością v_1 zbliża się do nieruchomego klocka B z przymocowaną sprężyną. Rysunek 2: sprężyna maksymalnie ściśnięta, oba klocki mają prędkość v_2. Rysunek 3: klocki rozdzielone, klocek B porusza się z prędkością v_3.",
      intro:"Klocek A porusza się ze stałą prędkością v_1 w stronę nieruchomego klocka B, do którego przymocowano sprężynę o współczynniku sprężystości k. Podczas zderzenia sprężyna najpierw się ściska, a następnie rozpręża: klocek A hamuje, a klocek B przyspiesza. Gdy sprężyna jest maksymalnie ściśnięta, jej odkształcenie wynosi Δx_max, a prędkości obu klocków mają równe wartości v_2. Masy klocków są równe: m_A = m_B = m. Pomijamy tarcie, opory powietrza i masę sprężyny; siła sprężystości jest proporcjonalna do odkształcenia sprężyny; zderzenie jest idealnie sprężyste.",
      tasks:[
        quiz("3.1","Maksymalne ściśnięcie sprężyny","Oceń prawdziwość stwierdzeń.",[
          "Gdy sprężyna jest maksymalnie ściśnięta, to wartość siły, z jaką sprężyna działa na klocek A, jest równa wartości siły, z jaką sprężyna działa na klocek B.",
          "Gdy sprężyna jest maksymalnie ściśnięta, to prędkość względna klocków A i B wynosi zero."
        ],["P","P"],1,[
          "W modelu sprężyny o pomijalnej masie siły wywierane na jej końce przez klocki mają równe wartości i przeciwne zwroty. Z III zasady dynamiki wynika, że także siły sprężyny działające na oba klocki mają równe wartości i przeciwne zwroty.",
          "W chwili maksymalnego ściśnięcia długość sprężyny osiąga minimum, więc chwilowa szybkość jej zmiany jest zerowa. Współrzędne prędkości klocków są wtedy równe, a ich prędkość względna wynosi zero."
        ],"Zastanów się, kiedy odległość między klockami przestaje maleć.","I.7, II.1, II.3, II.13"),
        openTask("3.2","Maksymalne ściśnięcie","Wyznacz Δx_max w zależności tylko od k, m oraz v_1. Zapisz równania i przekształcenia. Dla sprawdzenia wpisz Δx_max w centymetrach dla m = 0,50 kg, k = 100 N/m i v_1 = 2,0 m/s.",[
          num("Δx_max (kontrola)",10,"cm",{"14.1":"Pominięto energię kinetyczną klocków przy maksymalnym ściśnięciu – cała energia nie zamienia się w energię sprężystości.","12.2":"W energii kinetycznej przy maksymalnym ściśnięciu uwzględniono tylko jeden klocek (mv_2²/2 zamiast 2m·v_2²/2)."},0.1,[{factor:100,unit:"m"}])],4,
          "Zasada zachowania pędu: m·v_1 = 2m·v_2, więc v_2 = v_1/2. Zasada zachowania energii: (1/2)m·v_1² = (1/2)(2m)v_2² + (1/2)kΔx_max², czyli (1/2)m·v_1² = (1/4)m·v_1² + (1/2)kΔx_max². Stąd kΔx_max² = (1/2)m·v_1² i Δx_max = v_1√(m/(2k)). Kontrola: 2,0·√(0,50/200) m = 0,10 m = 10 cm.",
          ["Zapisałem zasadę zachowania pędu i wyznaczyłem v_2 = v_1/2.","Zapisałem zasadę zachowania energii z energią kinetyczną obu klocków i energią sprężystości.","Wyznaczyłem Δx_max = v_1√(m/(2k))."],
          "Przy maksymalnym ściśnięciu klocki poruszają się razem, ale nadal mają energię kinetyczną.","I.7, II.15, II.16, II.20, V.1, V.6")
      ]
    }
  }
);
Object.assign(bundles.find(b=>b.code==="D1"),{
  transfer:"W CKE analizuje się wykresy prędkości i przyspieszenia, a w wiązce fizLOGOS wyznacza się parametry ruchu i współrzędne sił na podstawie wykresu położenia ruchomej platformy.",
  own:{
    name:"Drgania platformy pomiarowej",source:"fizLOGOS · wiązka D01",img:"d01",
    alt:"Pozioma platforma na sprężystym zawieszeniu; wykres wychylenia o amplitudzie 12,5 cm, z maksimami w chwilach 0 i π/2 s oraz minimum w chwili π/4 s.",
    intro:"Platforma pomiarowa o masie 0,30 kg porusza się bez tarcia wzdłuż poziomej osi x, której początek znajduje się w położeniu równowagi. Sprężyste zawieszenie zapewnia siłę wypadkową F_{w x} = −kx. Wykres przedstawia jej wychylenie x(t). Oś czasu jest wyskalowana w sekundach, a oś wychylenia w centymetrach.",
    tasks:[
      openTask("1.1","Okres i częstość kołowa","Odczytaj okres drgań, podaj go w sekundach z dokładnością do 0,001 s i wyznacz częstość kołową.",[
        num("T",1.571,"s",{"0.785":"Odcinek od maksimum do minimum odpowiada połowie okresu.","3.142":"Odczytano czas dwóch pełnych drgań."},0.0005),
        num("ω",4,"rad/s",{"0.637":"Obliczono częstotliwość f zamiast częstości kołowej.","8":"Użyto połowy okresu zamiast pełnego okresu."},0.02)],2,
        "T = π/2 s ≈ 1,571 s. ω = 2π/T = 4 rad/s.",
        [],"Odczytaj odstęp między maksimami o tym samym znaku i zastosuj ω = 2π/T.","I.7, V.3, V.4"),
      openTask("1.2","Maksymalna prędkość i przyspieszenie","Oblicz maksymalne wartości prędkości i przyspieszenia platformy.",[
        num("v_max",0.5,"m/s",{"50":"Amplitudę wyrażoną w centymetrach podstawiono bez przeliczenia na metry.","2":"Obliczono a_max zamiast v_max."},0.005),
        num("a_max",2,"m/s²",{"0.5":"Użyto ωA zamiast ω²A.","200":"Amplitudę podstawiono w centymetrach zamiast w metrach."},0.02)],2,
        "A = 12,5 cm = 0,125 m. v_max = ωA = 4·0,125 m/s = 0,50 m/s. a_max = ω²A = 16·0,125 m/s² = 2,0 m/s².",
        [],"Z wykresu odczytaj amplitudę, a z okresu wyznacz ω.","I.7, V.3, V.4"),
      openTask("1.3","Współrzędne przyspieszenia i siły","W chwili t = π/12 s oblicz współrzędną przyspieszenia i współrzędną siły wypadkowej. Na podstawie znaków określ zwrot siły i uzasadnij, czy wartość prędkości platformy w tej chwili rośnie, czy maleje.",[
        num("a_x",-1,"m/s²",{"1":"Pominięto znak minus w a_x = −ω²x.","-2":"Użyto amplitudy zamiast chwilowego wychylenia."},0.02),
        num("F_{w x}",-0.3,"N",{"0.3":"Pominięto ujemny znak współrzędnej przyspieszenia.","-0.6":"Użyto maksymalnej wartości przyspieszenia zamiast chwilowej."},0.005)],2,
        "x = 0,125 cos(4·π/12) m = 0,0625 m. a_x = −16·0,0625 m/s² = −1 m/s². F_{w x} = 0,30·(−1) N = −0,30 N. Wykres x(t) opada, więc v_x jest ujemna; siła i prędkość mają ten sam zwrot (w lewo), dlatego wartość prędkości rośnie.",
        ["Z dodatniego wychylenia wywnioskowałem, że siła jest skierowana w lewo.","Z nachylenia wykresu odczytałem ujemny znak współrzędnej prędkości i uzasadniłem wzrost jej wartości zgodnością zwrotów siły i prędkości."],
        "Odczytaj znak nachylenia wykresu i oblicz chwilowe wychylenie z funkcji cosinus.","I.7, II.13, V.2, V.3, V.4")
    ]
  }
});
Object.assign(bundles.find(b=>b.code==="D2"),{
  transfer:"W CKE łączy się wykresy sił i okres sprężyny z pomiarem statycznym, a w wiązce fizLOGOS porównuje się sprężynowy czujnik siły z wahadłem użytym do pomiaru g.",
  own:{
    name:"Czujnik sprężynowy i wahadło",source:"fizLOGOS · wiązka D02",img:"d02",
    alt:"Pionowa sprężyna czujnika z osią z skierowaną w dół, której początek odpowiada długości swobodnej sprężyny oraz wahadło o długości 1,00 m wychylone o 5 stopni.",
    intro:"W pracowni badane są dwa przyrządy. Ruchoma część pionowego czujnika sprężynowego ma masę 0,50 kg, a sprężyna współczynnik k = 50 N/m. Oś z jest zwrócona w dół, z = 0 odpowiada długości swobodnej sprężyny. W badanym zakresie sprężyna pozostaje rozciągnięta lub ma długość swobodną. Do obliczeń dla czujnika przyjmij g = 9,81 m/s². Drugim przyrządem jest wahadło matematyczne o długości 1,00 m, wychylane o około 5°. Zmierzono czasy 20 pełnych drgań: 39,8 s, 40,0 s i 40,2 s. W obu układach pomijamy opory i masę elementów sprężystych lub nici.",
    tasks:[
      sketchTask(openTask("2.1","Współrzędne sił i równowaga","Oblicz położenie równowagi z_0 w centymetrach oraz współrzędne siły wypadkowej dla z = 4 cm i z = 12 cm. Naszkicuj wykresy współrzędnych siły sprężystości, siły ciężkości i siły wypadkowej od z = 0 do z = 12 cm.",[
        num("z_0",9.81,"cm",{"0.0981":"Podano metry zamiast centymetrów.","19.62":"W warunku równowagi przyjęto masę 1 kg zamiast 0,50 kg."},0.03),
        num("F_{w z}(4 cm)",2.905,"N",{"6.905":"Dodano wartości sił zamiast współrzędnych.","-2.905":"Odwrócono znak wypadkowej względem osi skierowanej w dół."},0.02),
        num("F_{w z}(12 cm)",-1.095,"N",{"10.905":"Dodano wartości sił zamiast współrzędnych.","1.095":"Podano wartość siły zamiast jej ujemnej współrzędnej."},0.02)],3,
        "F_{g z} = +mg = +4,905 N. F_{s z} = −kz. F_{w z} = mg − kz. z_0 = mg/k = 0,0981 m = 9,81 cm. Dla z = 0,04 m: F_{w z} = 4,905 − 2 = 2,905 N; dla z = 0,12 m: F_{w z} = 4,905 − 6 = −1,095 N. Wykres F_g jest poziomy na wysokości +4,905 N; F_s biegnie od (0;0) do (12;−6), F_w od (0;4,905) do (12;−1,095), jeśli z podano w cm.",
        ["Siła sprężystości: odcinek od 0 N przy z = 0 do −6 N przy z = 12 cm.","Siła ciężkości: poziomy odcinek na wysokości +4,905 N.","Siła wypadkowa: odcinek od +4,905 N do −1,095 N, przez 0 N przy z = 9,81 cm."],
        "Najpierw zapisz znaki sił dla osi skierowanej w dół. W równowadze ich suma wynosi zero.","I.6, I.7, II.13, V.1, V.2")),
      openTask("2.2","Okres drgań czujnika","Oblicz okres swobodnych drgań czujnika. Następnie oblicz okres po czterokrotnym zwiększeniu sztywności przy niezmienionej masie.",[
        num("T",0.628,"s",{"0.1":"Pominięto czynnik 2π.","6.283":"Przyjęto k = 0,50 N/m zamiast 50 N/m."},0.004),
        num("T_nowy",0.314,"s",{"0.157":"Przyjęto odwrotną proporcjonalność okresu do k zamiast do √k.","1.257":"Zwiększenie sztywności pomylono ze zwiększeniem masy."},0.004)],2,
        "T = 2π√(0,50/50) s = 0,2π s ≈ 0,628 s. Przy k_nowy = 4k okres skraca się √4 = 2 razy, więc T_nowy ≈ 0,314 s.",
        [],"Okres zależy od pierwiastka z ilorazu m/k.","V.5"),
      openTask("2.3","Pomiar przyspieszenia ziemskiego wahadłem","Wyznacz średni okres drgań wahadła, a następnie oszacuj g z długości i okresu. Podaj g z dokładnością do dwóch miejsc po przecinku.",[
        num("T",2,"s",{"40":"Podano średni czas 20 drgań zamiast okresu.","1":"Policzono każde przejście przez położenie równowagi jako pełny cykl (40 zamiast 20 cykli)."},0.005),
        num("g",9.87,"m/s²",{"0.25":"Pominięto czynnik 4π² we wzorze g = 4π²l/T².","19.74":"Nie podniesiono okresu do kwadratu w mianowniku.","0.0247":"Użyto średniego czasu 20 cykli zamiast okresu jednego cyklu."},0.005)],2,
        "Średni czas 20 drgań: (39,8 + 40,0 + 40,2)/3 s = 40,0 s. T = 40,0/20 s = 2,00 s. W przybliżeniu małych wychyleń g = 4π²l/T² = 4π²·1,00/4 m/s² = π² m/s² ≈ 9,87 m/s².",
        [],"Uśrednij czasy, podziel przez liczbę cykli, a potem przekształć wzór na okres wahadła.","I.7, I.13, I.15, V.5, V.8e")
    ]
  }
});
Object.assign(bundles.find(b=>b.code==="D3"),{
  transfer:"W CKE wyznacza się największe ściśnięcie podczas zderzenia, a w wiązce fizLOGOS odtwarza się początkowe ściśnięcie sprężyny z rozdzielenia dwóch uczestników i analizuje ich siły oraz ruch względny.",
  own:{
    name:"Rozdzielenie platform na lodzie",source:"fizLOGOS · wiązka D03",img:"d03",
    alt:"Dwie platformy ślizgowe A i B o masach 40 kg i 60 kg, początkowo nieruchome z zablokowaną sprężyną pomiędzy nimi; po zwolnieniu blokady A porusza się w lewo z prędkością 3 m/s, B w prawo.",
    intro:"Na poziomym lodzie dwie platformy ślizgowe wraz z obciążeniem mają masy m_A = 40 kg i m_B = 60 kg. Są początkowo nieruchome. Między nimi znajduje się ściśnięty, lekki moduł sprężynowy o k = 15 000 N/m, utrzymywany przez idealną blokadę wewnętrzną. Po zwolnieniu blokady sprężyna rozpycha platformy. W chwili, gdy osiąga długość swobodną, przestaje na nie działać i platformy rozdzielają się. Zmierzono wtedy prędkość platformy A: 3 m/s w lewo. Przyjmij oś x skierowaną w prawo, brak tarcia, pomijalną masę sprężyny i brak strat energii przy zwolnieniu blokady.",
    tasks:[
      openTask("3.1","Pęd i prędkość względna","Oblicz współrzędną prędkości platformy B po rozdzieleniu i współrzędną prędkości B względem A.",[
        num("v_B",2,"m/s",{"-2":"Przyjęto ten sam zwrot prędkości obu platform.","3":"Założono równe wartości prędkości mimo różnych mas i zerowego całkowitego pędu."},0.02),
        num("v_{B/A}",5,"m/s",{"-5":"Odjęto v_B od v_A zamiast v_A od v_B.","-1":"Dodano współrzędne prędkości zamiast obliczyć ich różnicę."},0.02)],2,
        "Początkowy pęd jest zerowy. 40·(−3) + 60·v_B = 0, więc v_B = 2 m/s. v_{B/A} = v_B − v_A = 2 − (−3) = 5 m/s.",
        [],"Zapisz zasadę zachowania pędu ze znakami, a potem odejmij współrzędne prędkości.","II.1, II.3, II.15"),
      openTask("3.2","Energia i początkowe ściśnięcie","Oblicz energię początkowo zgromadzoną w module sprężynowym i jego początkowe ściśnięcie w centymetrach.",[
        num("E_s",300,"J",{"180":"Uwzględniono tylko energię kinetyczną platformy A.","120":"Uwzględniono tylko energię kinetyczną platformy B.","600":"Pominięto czynnik 1/2 we wzorach na energie kinetyczne."},0.5),
        num("Δl",20,"cm",{"0.2":"Podano metry zamiast centymetrów.","14.142":"Pominięto czynnik 2 przy przekształcaniu E_s = k(Δl)²/2."},0.1)],2,
        "E_s = 40·3²/2 + 60·2²/2 J = 180 J + 120 J = 300 J. |Δl| = √(2E_s/k) = √(600/15000) m = 0,20 m = 20 cm.",
        [],"Przy rozdzieleniu sprężyna ma długość swobodną. Uwzględnij energie kinetyczne obu platform.","II.20, V.6"),
      openTask("3.3","Siły podczas rozprężania","Gdy ściśnięcie sprężyny zmaleje do połowy początkowego, oblicz współrzędną siły działającej na A i współrzędną przyspieszenia B. Uzasadnij, dlaczego wartości sił działających na obie platformy są równe mimo różnych przyspieszeń.",[
        num("F_{s A}",-1500,"N",{"1500":"Podano wartość siły zamiast ujemnej współrzędnej siły skierowanej w lewo.","-3000":"Użyto początkowego ściśnięcia zamiast połowy."},2),
        num("a_B",25,"m/s²",{"37.5":"Podzielono siłę przez masę A zamiast masy B.","-25":"Siła działająca na B jest skierowana w prawo, zgodnie z osią x."},0.1)],2,
        "Wartość siły sprężystości wynosi 15000·0,10 N = 1500 N. F_{s A} = −1500 N, F_{s B} = +1500 N. a_B = 1500/60 m/s² = 25 m/s². Siły na końcach lekkiej sprężyny mają równe wartości i przeciwne zwroty, lecz przyspieszenia zależą również od mas platform.",
        ["Wyjaśniłem równość wartości i przeciwne zwroty sił w modelu lekkiej sprężyny.","Powiązałem różne przyspieszenia z różnymi masami za pomocą II zasady dynamiki."],
        "Zastosuj prawo Hooke'a do aktualnego odkształcenia, a II zasadę dynamiki do właściwej platformy.","II.13, V.1")
    ]
  }
});
