const meltingPhases = [
  {label:"Ciało stałe",interval:"Odcinek AB",title:"Ogrzewanie ciała stałego",start:10.5,end:23.5,
    text:"Substancja jeszcze się nie topi. Dostarczona energia ogrzewa ciało stałe.",
    eq:"Q = mcΔT", meaning:"Ciepło właściwe c mówi, ile energii potrzeba, by ogrzać 1 kg substancji o 1 K."},
  {label:"Topnienie",interval:"Odcinek BC",title:"Topnienie substancji",start:23.5,end:66.8,
    text:"Podczas topnienia próbka pobiera energię, choć jej temperatura się nie zmienia. Dzięki tej energii substancja przechodzi ze stanu stałego w ciecz.",
    eq:"Q = mL",meaning:"Ciepło topnienia L mówi, ile energii potrzeba, by stopić 1 kg substancji w temperaturze topnienia."},
  {label:"Ciecz",interval:"Odcinek CD",title:"Ogrzewanie cieczy",start:66.8,end:84.2,
    text:"Po stopieniu całej próbki dostarczona energia ogrzewa już samą ciecz.",
    eq:"Q = mcΔT",meaning:"Przy tej samej masie i mocy dłuższy czas potrzebny do uzyskania tego samego przyrostu temperatury oznacza większe ciepło właściwe."},
];

const probe = (label, unit, expected, good, retry, alternatives={}) =>
  ({label,unit,expected,good,retry,alternatives});
const meltingCoaching = {
  cke:[
    {
      plain:"Chodzi o energię potrzebną do stopienia jednego kilograma lodu. Na wykresie znajdź czas samego topnienia.",
      skill:"Odczytuję czas przemiany fazowej i używam go w bilansie energii.",
      hints:[
        "Znajdź fragment wykresu, na którym temperatura jest stała.",
        "Odczytaj chwile początku i końca tego fragmentu. Czas topnienia to różnica tych chwil.",
        "Pomnóż czas topnienia przez energię dostarczaną w ciągu minuty. Potem podziel przez masę wyrażoną w kilogramach."
      ],
      explain:"Ciepło topnienia dotyczy samej zmiany stanu skupienia. Energia zużyta wcześniej na ogrzanie lodu do temperatury topnienia jest osobnym składnikiem bilansu.",
      probes:[
        probe("Ile trwało samo topnienie?", "min", 16, "Poprawnie wyodrębniasz odcinek topnienia.", "Odczytaj chwile odpowiadające początkowi i końcowi poziomego odcinka.",
          {18:"Podałeś chwilę zakończenia. Początek topnienia wypada po 2 min. Odejmij czasy."}),
        probe("Ile energii otrzymał lód w czasie topnienia?", "J", 16800, "Poprawnie łączysz czas z energią dostarczaną w każdej minucie.", "Użyj energii dostarczanej w ciągu jednej minuty i czasu samego topnienia.")
      ],
      link:{index:1,label:"Zadanie fizLOGOS 1.2 – bilans energii"}
    },
    {
      plain:"Porównaj czas potrzebny na ogrzanie lodu i wody o tyle samo kelwinów. Oblicz iloraz ciepła właściwego wody i ciepła właściwego lodu.",
      skill:"Porównuję ciepła właściwe na podstawie dwóch odcinków wykresu ogrzewania.",
      hints:[
        "Użyj dwóch rosnących odcinków wykresu.",
        "Na obu wybierz taki sam przyrost temperatury. Odczytaj, ile trwało każde ogrzewanie.",
        "Masa i moc są takie same. Iloraz ciepeł właściwych jest równy ilorazowi czasów ogrzewania."
      ],
      explain:"Lód i wodę ogrzewamy z tą samą mocą, a masa próbki się nie zmienia. Większe ciepło właściwe oznacza, że uzyskanie takiego samego przyrostu temperatury próbki wymaga więcej czasu.",
      probes:[
        probe("Ile trwało ogrzewanie lodu od 253 K do 273 K?", "min", 2, "Poprawnie odczytujesz pierwszy odcinek.", "Odczytaj czas od początku pomiaru do początku topnienia."),
        probe("Ile trwało ogrzewanie wody od 273 K do około 293 K?", "min", 4, "Poprawnie odczytujesz odcinek ogrzewania wody.", "Czas ogrzewania wody licz od chwili zakończenia topnienia.", {22:"To chwila końcowa. Odejmij chwilę, w której skończyło się topnienie."})
      ],
      link:{index:2,label:"Zadanie fizLOGOS 1.3 – ciepła właściwe"}
    },
    {
      plain:"Grzałka działa tak samo, lecz lodu jest o połowę mniej. Wybierz wykres, który poprawnie pokazuje czas ogrzewania i topnienia mniejszej próbki.",
      skill:"Przewiduję, jak zmiana masy wpływa na przebieg ogrzewania i topnienia.",
      hints:[
        "Najpierw zdecyduj, czy zmieni się temperatura topnienia tej samej substancji.",
        "Porównaj energię potrzebną do stopienia całej próbki, gdy jej masa maleje o połowę.",
        "Przy tej samej mocy połowa energii oznacza połowę czasu. Zastosuj to też do odcinków ogrzewania."
      ],
      explain:"Dla tej samej substancji i tego samego ciśnienia temperatura topnienia pozostaje stała. Krótszy jest czas potrzebny na stopienie mniejszej próbki.",
      probes:[
        probe("Jaki ułamek pierwotnego czasu zajmie teraz samo topnienie?", "", .5, "Tak. Połowa masy wymaga połowy energii, a moc jest stała.", "Najpierw porównaj masy w Q = mL. Potem zastanów się, jak przy stałej mocy zależą od siebie czas i energia.")
      ],
      link:{index:0,label:"Zadanie fizLOGOS 1.1 – czas topnienia"}
    }
  ],
  own:[
    {
      plain:"Wskaż fragment, na którym próbka się topi. Następnie od chwili końca odejmij chwilę początku.",
      skill:"Odróżniam czas trwania zjawiska od chwili, w której się skończyło.",
      hints:[
        "Przyjrzyj się zmianie temperatury na każdym odcinku.",
        "W czasie topnienia próbka wciąż pobiera energię. Jej temperatura pozostaje stała.",
        "Zaznacz początek i koniec poziomego odcinka. Różnica ich współrzędnych na osi t jest szukanym czasem."
      ],
      explain:"Poziomy odcinek wykresu oznacza stałą temperaturę. Grzałka nadal dostarcza energię. W tym czasie próbka przechodzi ze stanu stałego w ciecz.",
      probes:[
        probe("W której chwili zaczęło się topnienie?", "s", 60, "Poprawnie odczytujesz początek topnienia.", "Znajdź punkt, w którym rosnąca linia przechodzi w poziomą."),
        probe("W której chwili skończyło się topnienie?", "s", 260, "Poprawnie odczytujesz chwilę zakończenia.", "Znajdź punkt, w którym temperatura znowu zaczyna rosnąć.", {200:"200 s to czas trwania topnienia. Odczytaj z osi czasu chwilę, w której topnienie się skończyło."})
      ],
      link:{index:0,label:"Informator CKE – zadanie 21.1"}
    },
    {
      plain:"Oblicz energię, która w trakcie topnienia rzeczywiście dotarła do próbki. Potem przelicz ją na jeden kilogram substancji.",
      skill:"Uwzględniam straty energii i wyznaczam ciepło topnienia z pomiaru.",
      hints:[
        "Odczytaj z wykresu czas samego topnienia. Potem sprawdź w treści, dokąd trafia energia grzałki.",
        "Od mocy grzałki odejmij moc, z jaką energia jest przekazywana otoczeniu. Wynik pomnóż przez czas topnienia.",
        "Otrzymaną energię podziel przez masę w kilogramach. W polu końcowym wynik podaj w kJ/kg."
      ],
      explain:"Moc to energia przekazywana w jednostce czasu. Jeden wat to jeden dżul na sekundę. Całkowita moc grzałki wynosi 48 W, ale część energii ogrzewa otoczenie. W bilansie próbki liczy się moc, z jaką energia trafia do próbki.",
      probes:[
        probe("Ile trwało topnienie według Twoich obliczeń?", "s", 200, "Dobrze odczytujesz czas topnienia.", "Odejmij czas odczytany dla punktu B od czasu odczytanego dla punktu C.", {260:"Podałeś chwilę zakończenia topnienia. Odejmij od niej chwilę, w której topnienie się zaczęło."}),
        probe("Z jaką mocą grzałka przekazuje energię próbce?", "W", 40, "Poprawnie uwzględniasz straty energii przekazywanej otoczeniu.", "Od mocy grzałki odejmij moc, z jaką energia ucieka do otoczenia.", {48:"Wpisałeś pełną moc grzałki. W każdej sekundzie grzałka dostarcza 48 J. Z tego 8 J trafia do otoczenia. Ile energii w ciągu sekundy otrzymuje próbka?",8:"To moc, z jaką energia ucieka do otoczenia. Odejmij ją od mocy grzałki."}),
        probe("Ile energii otrzymała próbka w czasie topnienia?", "J", 8000, "Poprawnie łączysz moc, z jaką energia jest przekazywana próbce, z czasem topnienia.", "Pomnóż moc przekazywaną próbce przez czas samego topnienia.", {9600:"Taka energia wynika z mocy 48 W i czasu 200 s. Sprawdź najpierw moc przekazywaną próbce."})
      ],
      reason:{
        title:"Uzasadnienie wyniku",
        question:"Dlaczego do obliczenia energii topnienia używamy 40 W?",
        options:[
          ["Taka jest moc przekazywania energii próbce po uwzględnieniu strat.", "Tak. Próbka otrzymuje 40 J w każdej sekundzie. Tę moc mnożysz przez czas topnienia."],
          ["Moc grzałki maleje do 40 W, gdy temperatura przestaje rosnąć.", "Moc grzałki przez cały czas wynosi 48 W. Zastanów się, jak ta energia dzieli się między próbkę a otoczenie."],
          ["Temperatura jest stała, więc cała energia grzałki trafia do próbki.", "Stała temperatura mówi o przebiegu topnienia. Z treści wiesz, że część energii grzałki trafia też do otoczenia."]
        ]
      },
      link:{index:0,label:"Informator CKE – zadanie 21.1"}
    },
    {
      plain:"Porównaj czasy potrzebne do ogrzania ciała stałego i cieczy o tę samą liczbę stopni.",
      skill:"Porównuję ciepła właściwe przy tej samej masie, mocy i zmianie temperatury.",
      hints:[
        "Porównaj odcinki AB i CD. W obu temperatura rośnie o 10°C.",
        "Odczytaj długość każdego odcinka na osi czasu. Dłuższy odcinek oznacza więcej energii.",
        "W poleceniu należy wyznaczyć stosunek ciepła właściwego cieczy do ciepła właściwego ciała stałego. Czas odpowiadający odcinkowi CD wpisz w liczniku."
      ],
      explain:"Wzór Q = mcΔT mówi, ile energii trzeba dostarczyć podczas ogrzewania. Gdy masa, przyrost temperatury i moc są takie same, ciepło właściwe jest proporcjonalne do czasu ogrzewania.",
      probes:[
        probe("Ile trwało ogrzewanie próbki w stanie stałym?", "s", 60, "To poprawny czas odcinka AB.", "Odczytaj chwile odpowiadające początkowi i końcowi odcinka AB i oblicz ich różnicę."),
        probe("Ile trwało ogrzewanie próbki w stanie ciekłym?", "s", 80, "To poprawny czas odcinka CD.", "Odejmij chwilę zakończenia topnienia od chwili końcowej."),
      ],
      link:{index:1,label:"Informator CKE – zadanie 21.2"}
    }
  ]
};

const workPhases = [
  {label:"Stan gazu",interval:"Punkt wykresu",title:"Współrzędne stanu gazu",
    text:"Punkt na wykresie p(V) opisuje stan gazu. Współrzędną poziomą jest objętość, a pionową ciśnienie. Wartości odczytuje się zgodnie ze skalą i jednostką każdej osi.",
    eq:"p [Pa], V [m³]",meaning:"Wykres p(V) nie jest wykresem zmian wielkości w czasie. Punkt nie określa czasu trwania przemiany.",
    figure:"lekcja-punkt",caption:"Osie wykresu p(V)"},
  {label:"Praca objętościowa",interval:"Ruch tłoka",title:"Praca i zmiana objętości",
    text:"Praca objętościowa wiąże się z przemieszczaniem granicy układu pod działaniem siły. Ciśnienie określa siłę nacisku przypadającą na jednostkę powierzchni.",
    eq:"F = p·S",meaning:"S oznacza powierzchnię tłoka, a F wartość siły wywieranej przez gaz. Samo ciśnienie nie określa jeszcze wykonanej pracy.",
    figure:"lekcja-tlok",caption:"Siła nacisku na tłok"},
  {label:"Bilans energii",interval:"Układ i otoczenie",title:"Pierwsza zasada termodynamiki",
    text:"Energia wewnętrzna gazu może zmieniać się wskutek przekazywania ciepła oraz wykonywania pracy. W równaniu pierwszej zasady każda wielkość ma określony znak.",
    eq:"ΔU = Q + W; W = −W_g",meaning:"W oznacza pracę wykonaną nad gazem, a W_g pracę wykonaną przez gaz. Dodatnie Q oznacza ciepło netto pobrane przez gaz.",
    figure:"lekcja-bilans",caption:"Przekazywanie energii"}
];

const workCoaching = {
  cke:[
    {
      plain:"Sprawdź, jak na odcinku AB zmieniają się ciśnienie, objętość i temperatura. Potem zdecyduj, co dzieje się ze średnią szybkością cząsteczek.",
      skill:"Łączę wykres ciśnienia z równaniem gazu doskonałego i ruchem cząsteczek.",
      hints:[
        "Czy prosta AB po przedłużeniu przechodzi przez początek układu?",
        "Jeśli p jest proporcjonalne do V, iloczyn pV jest proporcjonalny do V².",
        "Przy stałej liczbie moli T jest proporcjonalna do pV. Wyższa temperatura oznacza większą średnią energię kinetyczną ruchu cząsteczek."
      ],
      explain:"W tej przemianie rosną i ciśnienie, i objętość. Równanie pV = nRT wiąże oba parametry z temperaturą. W modelu gazu doskonałego wzrost temperatury oznacza też, że cząsteczki poruszają się średnio szybciej.",
      probes:[
        probe("Ile razy rośnie ciśnienie od A do B?", "", 2.5,
          "Tak. Ciśnienie i objętość rosną tu w tym samym stosunku.",
          "Odczytaj ciśnienia w obu stanach i podziel wartość końcową przez początkową.")
      ],
      link:{index:0,label:"Zadanie fizLOGOS 2.1 – temperatury"}
    },
    {
      plain:"Oblicz stosunek temperatury w stanie B do temperatury w stanie A. Dla każdego stanu odczytaj z wykresu ciśnienie i objętość.",
      skill:"Wyznaczam stosunek temperatur z iloczynów pV.",
      hints:[
        "Zapisz równanie gazu dla stanu A i dla stanu B.",
        "Podziel równanie dla B przez równanie dla A. Liczba moli i stała gazowa się skrócą.",
        "Podziel iloczyn pB·VB przez iloczyn pA·VA. Możesz użyć liczb odczytanych z osi w tej samej skali."
      ],
      explain:"Przy stałej liczbie moli temperatura w kelwinach jest proporcjonalna do iloczynu ciśnienia i objętości. W ilorazie możesz użyć wartości wprost z osi, bo ich jednostki skrócą się.",
      probes:[
        probe("Ile razy rośnie objętość od A do B?", "", 2.5, "Tak. Objętość jest jednym z dwóch czynników.", "Odczytaj obie objętości i podziel końcową przez początkową."),
        probe("Ile razy rośnie ciśnienie od A do B?", "", 2.5, "Tak. Teraz połącz oba czynniki.", "Odczytaj oba ciśnienia i podziel końcowe przez początkowe.")
      ],
      link:{index:0,label:"Zadanie fizLOGOS 2.1 – temperatury"}
    },
    {
      plain:"Oblicz ciepło pobrane przez gaz. Osobno wyznacz zmianę jego energii wewnętrznej i pracę wykonaną przez gaz.",
      skill:"Łączę pracę z wykresu p(V) i zmianę energii wewnętrznej w jednym bilansie.",
      hints:[
        "Gaz się rozpręża. Sprawdź też, czy iloczyn pV, a więc temperatura, wzrósł.",
        "Zmianę energii wewnętrznej oblicz z pB·VB − pA·VA. Pracę wyznacz z pola trapezu.",
        "W tej konwencji W_g oznacza pracę wykonaną przez gaz. Zapisz Q = ΔU + W_g."
      ],
      explain:"Gaz pobiera ciepło. Część pobranej energii zwiększa jego energię wewnętrzną. Resztę gaz przekazuje otoczeniu, wykonując pracę.",
      probes:[
        probe("O ile wzrosła energia wewnętrzna gazu?", "J", 1575,
          "Tak. Poprawnie obliczasz przyrost energii wewnętrznej ze stanów A i B.",
          "Dla tego gazu ΔU = 3(pB·VB − pA·VA)/2. Sprawdź też skalę osi."),
        probe("Jaką pracę wykonał gaz?", "J", 525, "Tak. To pole trapezu pod odcinkiem AB.",
          "Pomnóż średnią dwóch wartości ciśnienia przez przyrost objętości.")
      ],
      link:{index:2,label:"Zadanie fizLOGOS 2.3 – ciepło"}
    }
  ],
  own:[
    {
      plain:"Porównaj temperatury w stanach A i B. Potem wyjaśnij, czy wybór drogi AB albo ACB może zmienić ten stosunek.",
      skill:"Wyznaczam stosunek temperatur i wskazuję, od czego ten stosunek zależy.",
      hints:[
        "Dla stanów A oraz B zaznacz na wykresie jedną wartość ciśnienia i jedną wartość objętości.",
        "Temperatura jest proporcjonalna do iloczynu pV, jeśli liczba moli jest stała.",
        "Porównaj iloczyny dla B i A. Zauważ, że obie drogi zaczynają się i kończą w tych samych stanach."
      ],
      explain:"Temperatura opisuje stan gazu. Jeżeli ilość gazu, ciśnienie i objętość w stanie B są takie same, temperatura w stanie B jest taka sama niezależnie od drogi przemiany.",
      probes:[
        probe("Ile wynosi iloraz ciśnienia końcowego i początkowego?", "", 2, "Tak. Ciśnienie rośnie dwukrotnie.", "Podziel 200 kPa przez 100 kPa."),
        probe("Ile wynosi iloraz objętości końcowej i początkowej?", "", 2.5, "Tak. Połącz teraz oba ilorazy.", "Podziel 5 dm³ przez 2 dm³.")
      ],
      link:{index:1,label:"CKE 2026 – zadanie 6.2"}
    },
    {
      plain:"Policz osobno pole pod odcinkiem AB i pole pod łamaną ACB. Pole na tym wykresie odpowiada pracy wykonanej przez gaz.",
      skill:"Porównuję pracę gazu na dwóch drogach na wykresie p(V).",
      hints:[
        "Na obu drogach objętość gazu zmienia się o tę samą wartość. Który odcinek jest pionowy?",
        "Pracy wykonanej na drodze AB odpowiada pole trapezu. Na drodze ACB gaz wykonuje pracę tylko podczas przemiany odpowiadającej poziomemu odcinkowi CB.",
        "Tu 1 kPa · 1 dm³ = 1 J. Możesz mnożyć wartości prosto z wykresu."
      ],
      explain:"Na pionowym odcinku wykresu p(V) ciśnienie się zmienia, a objętość pozostaje stała. Gdy objętość się nie zmienia, praca gazu jest zerowa.",
      probes:[
        probe("O ile zwiększa się objętość od A do B?", "dm³", 3, "Tak. Na obu drogach objętość rośnie o 3 dm³.", "Odejmij objętość w A od objętości w B."),
        probe("Jaka jest praca na pionowym odcinku AC?", "J", 0, "Tak. Zmiana objętości wynosi zero.", "Sprawdź, czy punkty A i C mają tę samą współrzędną na osi V.")
      ],
      link:{index:2,label:"CKE 2026 – zadanie 6.3"}
    },
    {
      plain:"Ustal, ile ciepła gaz pobrał na każdej drodze. Wyjaśnij, dlaczego wyniki się różnią, choć stany początkowy i końcowy są takie same.",
      skill:"Odróżniam wielkość zależną od stanu początkowego i końcowego od wielkości zależnej od drogi.",
      hints:[
        "Stany A i B są wspólne. Ustal, co w bilansie musi być takie samo.",
        "Na wykresie p(V) sprawdź pracę na każdej drodze. Porównaj ją z wynikami z zadania 2.2.",
        "Do wspólnej ΔU dodaj pracę osobno dla AB i dla ACB. Różnica ciepeł powinna być równa różnicy prac."
      ],
      explain:"Zmiana energii wewnętrznej zależy od stanów A i B. Praca zależy od drogi. Jeśli gaz wykonuje więcej pracy przy tym samym przyroście energii wewnętrznej, musi pobrać więcej ciepła.",
      probes:[
        probe("O ile wzrosła energia wewnętrzna gazu?", "J", 1200, "Tak. Ta sama wartość pasuje do obu dróg.",
          "Użyj ΔU = 3(pB·VB − pA·VA)/2. Pamiętaj, że 1 kPa · 1 dm³ = 1 J.")
      ],
      reason:{
        title:"Uzasadnienie różnicy ciepła",question:"Dlaczego na drodze ACB gaz pobiera więcej ciepła?",
        options:[
          ["Wykonuje większą pracę przy tej samej zmianie energii wewnętrznej.", "Tak. Różnica ciepła wynosi tyle samo, co różnica pracy, czyli 150 J."],
          ["Po przemianie przebiegającej drogą ACB gaz ma wyższą temperaturę.", "Na obu drogach gaz osiąga stan B, więc temperatura końcowa jest taka sama."],
          ["Na pionowym odcinku AC gaz wykonuje dodatkową pracę.", "Na AC objętość jest stała. Porównaj pola pod drogami w zakresie, w którym objętość rzeczywiście rośnie."]
        ]
      },
      link:{index:2,label:"CKE 2026 – zadanie 6.3"}
    }
  ]
};

const extraCoaching = {
  // Temat 1
  "01:czerwiec-2025:6": {
    plain:"Oblicz, jaką część początkowej masy wody stanowiła masa wrzuconego lodu. Uwzględnij wszystkie etapy, przez które przechodzi lód.",
    skill:"Układam bilans cieplny obejmujący ogrzewanie, stygnięcie i topnienie.",
    hints:[
      "Rozpisz osobno, co dzieje się z wodą i co z lodem, aż do osiągnięcia stanu końcowego.",
      "Woda stygnie od 40°C do 0°C. Lód ogrzewa się do temperatury topnienia, a następnie się topi; każdy etap opisz osobnym wzorem na ciepło.",
      "Zrównaj M·c_w·40 K z m·(c_l·10 K + L). Przekształć równanie tak, aby po jednej stronie otrzymać m/M."
    ],
    explain:"Energia oddana przez stygnącą wodę zostaje w układzie. Zostaje zużyta w dwóch różnych procesach: ogrzewanie lodu i zmianę jego stanu skupienia."
  },
  // Temat 2
  "02:czerwiec-2025:7.1": {
    plain:"Oceń trzy stwierdzenia dotyczące energii wewnętrznej, temperatury i wymiany ciepła podczas rozprężania.",
    skill:"Rozpoznaję skutki adiabatycznej zmiany objętości gazu.",
    hints:[
      "Przypomnij sobie, co oznacza określenie „przemiana adiabatyczna”. Ustal kierunek zmiany objętości.",
      "Zdecyduj, czy energia przekazywana w wyniku wykonania pracy dopływa do gazu, czy z niego odpływa. Zapisz pierwszą zasadę termodynamiki.",
      "Porównaj znak ΔU ze znakiem W. Następnie dla ustalonej ilości gazu doskonałego powiąż znak ΔU ze zmianą temperatury; możesz też porównać iloczyny pV w obu stanach."
    ],
    explain:"W przemianie adiabatycznej jedyną rozpatrywaną drogą zmiany energii wewnętrznej jest praca. Energia wewnętrzna ustalonej ilości gazu doskonałego zależy od jego temperatury."
  },
  "02:czerwiec-2025:7.2": {
    plain:"Wyznacz z wykresu i podanej zależności wartość wykładnika k. Użyj obu stanów gazu.",
    skill:"Wyznaczam wykładnik potęgi z równania opisującego przemianę gazu.",
    hints:[
      "Odczytaj ciśnienie i objętość w stanach A oraz B. Wielkość p·Vᵏ jest taka sama w obu stanach.",
      "Zapisz pA·VAᵏ = pB·VBᵏ. Podziel obie strony równania tak, aby po lewej pozostał iloraz objętości podniesiony do potęgi k.",
      "Z równania (VA/VB)ᵏ = pB/pA otrzymasz k = log(pB/pA)/log(VA/VB). Użyj tej samej podstawy w obu logarytmach."
    ],
    explain:"Równość p·Vᵏ w obu stanach pozwala zastąpić stałą ilorazami odczytanych wartości. Logarytm umożliwia obliczenie nieznanego wykładnika; jednostki skracają się w każdym ilorazie."
  },
  "02:czerwiec-2025:7.3": {
    plain:"Oblicz, o ile kelwinów zmieniła się temperatura gazu. Skorzystaj z podanej pracy i ciepła molowego.",
    skill:"Wyznaczam wartość zmiany temperatury z bilansu przemiany adiabatycznej.",
    hints:[
      "Ustal, która wielkość w pierwszej zasadzie termodynamiki jest zerowa w tej przemianie.",
      "Gaz się rozpręża, więc W jest ujemne. Wyraź zmianę energii wewnętrznej za pomocą n, C_v i ΔT.",
      "Skoro Q = 0, to n·C_v·|ΔT| = |W_AB|. Podziel podaną pracę przez n·(3R/2)."
    ],
    explain:"C_v pozwala opisać zmianę energii wewnętrznej gazu doskonałego również w przemianie o zmiennej objętości. W przemianie adiabatycznej wartość bezwzględna tej zmiany jest równa wartości bezwzględnej pracy."
  },
  // Temat 3
  "03:czerwiec-2026:7.1": {
    plain:"Ustal kierunek wymiany ciepła na izotermie C–A i porównaj całkowite ciepło pobrane oraz oddane podczas cyklu.",
    skill:"Wnioskuję o przepływie ciepła z przebiegu izotermy i kierunku obiegu cyklu.",
    hints:[
      "Sprawdź kierunek zmiany objętości w C–A oraz kierunek obiegu całej pętli.",
      "W izotermie gazu doskonałego ΔU = 0. W całym cyklu również ΔU = 0, ale z innego powodu: gaz wraca do stanu początkowego.",
      "Dla C–A ustal znak W_g i skorzystaj z Q = ΔU + W_g. Dla całego cyklu ustal znak W_g z kierunku obiegu i porównaj go z Q_pob − Q_odd."
    ],
    explain:"Stała temperatura i powrót do stanu początkowego oznaczają, że w obu bilansach zmiana energii wewnętrznej wynosi zero. Znak pracy wskazuje wtedy znak ciepła netto, lecz nie oznacza braku wymiany energii w poszczególnych przemianach."
  },
  "03:czerwiec-2026:7.2": {
    plain:"Wyznacz temperaturę gazu w stanie A, odczytując z wykresu odpowiednie parametry. Podaj temperaturę bezwzględną.",
    skill:"Obliczam temperaturę gazu w danym stanie na podstawie wykresu p(V) i równania stanu.",
    hints:[
      "Znajdź punkt A i odczytaj jego dwie współrzędne wraz z jednostkami osi.",
      "Przelicz ciśnienie z MPa na Pa, a objętość z dm³ na m³. Liczba moli jest podana.",
      "Z pA·VA = n·R·TA wyznacz TA. Podziel iloczyn ciśnienia i objętości w jednostkach SI przez nR."
    ],
    explain:"Iloczyn ciśnienia w paskalach i objętości w metrach sześciennych ma jednostkę dżula. Podzielenie go przez nR daje temperaturę w kelwinach."
  },
  "03:czerwiec-2026:7.3": {
    plain:"Oszacuj pracę użyteczną gazu w całym cyklu i wybierz pasującą wartość. Uwzględnij również sprężanie po krzywej.",
    skill:"Wyznaczam pracę netto z pola wnętrza cyklu o krzywoliniowej granicy.",
    hints:[
      "Zaznacz obszar ograniczony wszystkimi trzema przemianami. Nie myl go z polem pod jednym odcinkiem.",
      "Sprawdź, ile energii odpowiada jednej kratce, mnożąc jej szerokość w m³ przez wysokość w Pa. Podczas przemiany odpowiadającej pionowemu odcinkowi gaz nie wykonuje pracy.",
      "Zlicz pełne kratki wewnątrz pętli i oszacuj sumę części kratek przeciętych izotermą. Pomnóż łączną liczbę kratek przez energię odpowiadającą jednej kratce i porównaj z odpowiedziami."
    ],
    explain:"Pracy rozprężania odpowiada pole pod górnym odcinkiem, a wartość pracy sprężania – polem pod dolną krzywą. Ich różnica odpowiada polu wnętrza pętli; nie trzeba znać dokładnego wzoru na pole pod izotermą, aby oszacować tę pracę."
  },
  // Temat 4
  "04:styczen-2026:6.1": {
    plain:"Porównaj temperatury bezwzględne gazu w stanach S_2 i S_4. Wybierz właściwy stosunek.",
    skill:"Wyznaczam iloraz temperatur z parametrów dwóch stanów gazu.",
    hints:[
      "Odczytaj ciśnienie i objętość dla każdego z dwóch wskazanych stanów.",
      "Zapisz równanie pV = nRT dla S_2 i dla S_4. Liczba moli gazu się nie zmienia.",
      "Utwórz iloraz (p_2·V_2)/(p_4·V_4), zachowując właściwą kolejność stanów. Skróć wspólne czynniki p_1 i V_1."
    ],
    explain:"Temperatura zależy od iloczynu pV, a nie od samego ciśnienia czy samej objętości. Przy ustalonej ilości gazu iloraz temperatur można obliczyć bez znajomości n."
  },
  "04:styczen-2026:6.2": {
    plain:"Porównaj wartości prac na dwóch poziomych odcinkach cyklu. Następnie ustal, w których z wymienionych przemian gaz pobiera ciepło.",
    skill:"Porównuję prace i określam kierunek wymiany ciepła na wykresie p(V).",
    hints:[
      "Rozpoznaj odcinki izobaryczne i izochoryczne. Zaznacz kierunki strzałek.",
      "Wartość pracy na poziomym odcinku to p·|ΔV|. W przemianach wskazanych w drugim stwierdzeniu prześledź zmianę iloczynu pV.",
      "Porównaj ciśnienia i długości obu poziomych odcinków. Dla S_1–S_2 użyj Q = ΔU, a dla S_2–S_3 użyj Q = ΔU + W_g i ustal znak każdej wielkości."
    ],
    explain:"Porównując wartości bezwzględne pracy, uwzględniamy zarówno ciśnienie, jak i zmianę objętości. O kierunku przepływu ciepła decyduje bilans zmiany energii wewnętrznej i pracy gazu."
  },
  "04:styczen-2026:6.3": {
    plain:"Porównaj wartości bezwzględne ciepła w dwóch przemianach o stałej objętości. Zachowaj kolejność podaną w ilorazie.",
    skill:"Porównuję ciepło w przemianach izochorycznych na podstawie wykresu p(V).",
    hints:[
      "Znajdź pionowe odcinki S_1–S_2 i S_3–S_4. Porównaj ich zmiany ciśnienia oraz objętości.",
      "W izochorze |Q| = n·C_v·|ΔT|, a nR·|ΔT| = V·|Δp|.",
      "Zapisz iloraz V_12·|Δp_12|/(V_34·|Δp_34|), gdzie V_12 i V_34 to stałe objętości odpowiednich przemian. Skróć równe czynniki."
    ],
    explain:"Na izochorze gaz nie wykonuje pracy objętościowej, więc ciepło odpowiada zmianie jego energii wewnętrznej. Taka sama zmiana ciśnienia może odpowiadać różnym zmianom temperatury, jeśli objętości są różne."
  },
  "04:styczen-2026:6.4": {
    plain:"Oblicz sprawność silnika. Wykorzystaj pole wnętrza cyklu oraz podane ciepło oddane chłodnicy.",
    skill:"Wyznaczam sprawność silnika z pracy użytecznej i bilansu cyklu.",
    hints:[
      "Odczytaj wysokość i szerokość prostokąta, który tworzą cztery przemiany.",
      "Pole prostokąta odpowiada pracy użytecznej W_{g,cykl}. Z bilansu pełnego cyklu wyznacz Q_pob na podstawie tej pracy i Q_odd.",
      "Zapisz η = W_{g,cykl}/(W_{g,cykl} + Q_odd). Podstaw wartości wyrażone w jednostkach p_{1}V_1 i skróć ten wspólny czynnik."
    ],
    explain:"W pełnym cyklu energia wewnętrzna się nie zmienia, dlatego ciepło pobrane pokrywa pracę użyteczną oraz ciepło oddane. Sprawność jest stosunkiem pracy do energii pobranej, a nie do energii oddanej."
  },
  "04:grudzien-2024:5.1": {
    plain:"Porównaj wartości bezwzględne prac na poziomych odcinkach i wartości bezwzględne ciepeł na pionowych odcinkach cyklu.",
    skill:"Rozróżniam zależności opisujące pracę izobaryczną i ciepło izochoryczne.",
    hints:[
      "Wskaż, na których odcinkach nie zmienia się ciśnienie, a na których objętość.",
      "Dla odcinków poziomych użyj p·|ΔV|. Dla pionowych połącz |Q| = n·C_v·|ΔT| z równaniem gazu doskonałego.",
      "Oblicz osobno iloraz iloczynów p·|ΔV| oraz iloraz iloczynów V·|Δp| w kolejności podanej w każdym stwierdzeniu. Porównaj je z wartościami w poleceniu."
    ],
    explain:"Praca na izobarze zależy od ciśnienia i zmiany objętości. Ciepło na izochorze zależy od zmiany temperatury, którą z równania stanu można powiązać z objętością i zmianą ciśnienia."
  },
  "04:grudzien-2024:5.2": {
    plain:"Oblicz iloraz temperatur w stanach G_2 i G_4. Uważaj, który stan ma znaleźć się w liczniku.",
    skill:"Porównuję temperatury bezwzględne na podstawie iloczynów pV.",
    hints:[
      "Odczytaj współrzędne obu wskazanych punktów.",
      "Wyraź każdą temperaturę jako iloczyn ciśnienia i objętości podzielony przez nR.",
      "Zapisz T_2/T_4 = (pG_2·VG_2)/(pG_4·VG_4). Skróć wspólne jednostki i czynniki, a następnie oblicz iloraz."
    ],
    explain:"W każdym ze stanów temperatura zależy zarówno od ciśnienia, jak i od objętości. W ilorazie dla tej samej ilości gazu n i R się skracają."
  },
  "04:grudzien-2024:5.3": {
    plain:"Wyznacz pracę użyteczną oraz całkowite ciepło pobrane przez gaz. Z tych dwóch wartości oblicz sprawność silnika.",
    skill:"Wyznaczam sprawność cyklu, sumując ciepło pobierane w różnych przemianach.",
    hints:[
      "Ustal kierunek obiegu i pole wnętrza pętli. Sprawdź, na których odcinkach rośnie temperatura gazu.",
      "Dla izochory użyj Q = n·C_v·ΔT, a dla izobary Q = n·C_p·ΔT. Oblicz C_p = C_v + R i wykorzystaj równanie stanu do zastąpienia nR·ΔT zmianą pV.",
      "Dodaj dodatnie ciepła z odcinków ogrzewania. Podziel pole wnętrza cyklu przez tę sumę; wyraź wszystkie energie w tej samej jednostce p_{1}V_1."
    ],
    explain:"Całe ciepło pobrane jest sumą ciepła przekazanego do gazu w odpowiednich przemianach, a nie sumą algebraiczną ciepeł w cyklu. Przy stałym ciśnieniu część energii pokrywa pracę gazu, dlatego potrzebne jest C_p, nie C_v."
  },
  "04:informator-22:22.1": {
    plain:"Uzasadnij nierówność dotyczącą ciepła oddanego i pobranego w cyklu odwróconym. Połącz wykres pracy z pierwszą zasadą termodynamiki.",
    skill:"Wyprowadzam nierówność dotyczącą ciepła z bilansu cyklu odwróconego.",
    hints:[
      "Sprawdź, która krzywa odpowiada rozprężaniu, a która sprężaniu, i porównaj pola pod nimi.",
      "Wartość pracy netto nad gazem to |W_spr| − |W_roz|. Ustal znak tej różnicy. Co dzieje się z energią wewnętrzną w pełnym cyklu?",
      "Zapisz 0 = |Q_pob| − |Q_odd| + |W_spr| − |W_roz|. Przenieś składniki cieplne na jedną stronę i wykorzystaj wcześniej ustalony znak różnicy prac."
    ],
    explain:"Pole pod krzywą odpowiada wartości pracy objętościowej; prace sprężania i rozprężania w bilansie mają przeciwne znaki. Powrót do stanu początkowego pozwala związać różnicę prac z różnicą ilości przekazywanego ciepła."
  },
  "04:informator-22:22.2": {
    plain:"Znajdź przemiany, podczas których gaz pobiera ciepło, i oblicz ich łączny wkład. Nie odejmuj ciepła oddanego.",
    skill:"Obliczam całkowite ciepło pobrane w cyklu odwróconym z wykresu p(V).",
    hints:[
      "Rozpoznaj przemiany izobaryczne i izochoryczne. Na każdym odcinku porównaj iloczyn pV na początku i na końcu.",
      "Na odcinkach, na których temperatura rośnie, oblicz nR·ΔT = pkon·Vkon − ppocz·Vpocz. Zależnie od przemiany dobierz C_v albo C_p.",
      "Dla wybranej izobary pomnóż zmianę pV przez C_p/R, a dla wybranej izochory przez C_v/R. Uwzględnij mnożniki obu osi wykresu i dodaj uzyskane dodatnie ciepła."
    ],
    explain:"W przemianie izochorycznej ciepło odpowiada zmianie energii wewnętrznej, a w przemianie izobarycznej obejmuje również pracę gazu. Całkowite ciepło pobrane obejmuje tylko te części cyklu, w których energia dopływa w postaci ciepła."
  },
  "04:informator-23:23.1": {
    plain:"Wybierz schemat, na którym kierunki i szerokości wstęg odpowiadają bilansowi energii pompy ciepła.",
    skill:"Odczytuję kierunek i względną wielkość przepływów energii na diagramie.",
    hints:[
      "Rozróżnij obszar chłodniejszy, obszar cieplejszy oraz czynnik roboczy. Odczytaj kierunki przepływu ciepła wskazane przez strzałki.",
      "Sprawdź, która praca jest wykonywana nad czynnikiem, a która przez czynnik. Porównaj obie szerokości.",
      "Dla każdej możliwości sprawdź bilans: suma szerokości wstęg dopływających do czynnika ma być równa sumie szerokości wstęg odpływających. Wykorzystaj również podane porównanie W_spr i W_roz."
    ],
    explain:"Szerokości wstęg przedstawiają wartości bezwzględne przekazywanej energii, a strzałki – kierunki jej przepływu. W pełnym cyklu energia wewnętrzna czynnika nie zmienia się, więc całkowity dopływ energii musi odpowiadać całkowitemu odpływowi."
  },
  "04:informator-23:23.2": {
    plain:"Oceń stwierdzenia dotyczące efektywności, ilości ciepła oraz kierunku jego przepływu w pompie ciepła.",
    skill:"Stosuję bilans pompy ciepła i drugą zasadę termodynamiki do oceny stwierdzeń.",
    hints:[
      "Zapisz definicję EPC oraz bilans pełnego cyklu. Rozróżnij ciepło pobrane i oddane.",
      "Przy takim samym cieple oddanym porównaj potrzebną pracę w zależności od ciepła pobranego. Ustal, jaki wpływ ma dodatnia praca dostarczona do czynnika na bilans.",
      "Użyj W_cal = Q_odd − Q_pob oraz EPC = Q_odd/W_cal dla pierwszych dwóch stwierdzeń. W trzecim rozróżnij proces samorzutny od wymuszonego dostarczeniem pracy."
    ],
    explain:"Efektywność zależy od energii dostarczonej w wyniku wykonania pracy, ale pompa pobiera także energię z chłodniejszego obszaru. Druga zasada termodynamiki rozróżnia samorzutny przepływ ciepła od przepływu wymuszonego działaniem urządzenia."
  },
  "04:informator-23:23.3": {
    plain:"Oblicz najmniejszą pracę potrzebną do dostarczenia podanej ilości ciepła w ciągu godziny. Skorzystaj z granicy efektywności.",
    skill:"Wyznaczam minimalną pracę pompy ciepła z granicy jej efektywności.",
    hints:[
      "Ustal, która temperatura dotyczy obszaru chłodniejszego, a która cieplejszego. Obie przelicz na kelwiny.",
      "Podstaw temperatury do EPC_max = T_2/(T_2 − T_1). Najmniejszej pracy przy zadanym cieple oddanym odpowiada największa efektywność.",
      "Z EPC_max = Q_odd/W_cal wyznacz W_cal = Q_odd/EPC_max. Użyj całej ilości ciepła oddanej w godzinę i pozostaw wynik w kJ."
    ],
    explain:"Przy stałej ilości oddawanego ciepła wzrost efektywności oznacza mniejsze zapotrzebowanie na pracę. Granicę efektywności wyznaczają temperatury bezwzględne zbiorników, a nie temperatury w skali Celsjusza."
  },
  // Wiązka fizLOGOS T04
  "04:own:4.1": {
    plain:"Wyznacz pole wnętrza cyklu. Następnie osobno oblicz ciepło w każdej przemianie, podczas której gaz się ogrzewa, i wyznacz sprawność.",
    skill:"Obliczam sprawność silnika z wykresu cyklu i ciepeł molowych gazu.",
    hints:[
        "Rozpoznaj odcinki izochoryczne i izobaryczne. Na każdym sprawdź, jak zmienia się iloczyn pV.",
        "Na izochorze użyj C_v, na izobarze C_p. Pamiętaj, że nR·ΔT jest równe zmianie iloczynu pV.",
        "Dodaj dodatnie ciepła z A–B i B–C. Pole wnętrza prostokąta podziel przez otrzymaną sumę."
    ],
    explain:"Praca użyteczna jest różnicą prac rozprężania i sprężania. Całkowite ciepło pobrane obejmuje oba odcinki ogrzewania, a wybór ciepła molowego zależy od rodzaju przemiany."
  },
  "04:own:4.2": {
    plain:"Oblicz różnicę między pracą dostarczoną a odzyskaną. Następnie wyznacz brakujące ciepło z bilansu energii całego cyklu.",
    skill:"Rozróżniam pracę sprężania, pracę rozprężania i pracę netto w cyklu odwróconym.",
    hints:[
        "Rozpoznaj, która z prac oznacza dopływ energii do czynnika, a która odpływ.",
        "Przypisz pracom przeciwne znaki zgodnie z konwencją W. Pamiętaj o zerowej zmianie energii wewnętrznej w całym cyklu.",
        "W_cal = |W_spr| − |W_roz|. Z równania 0 = Q_pob − Q_odd + W_cal wyznacz Q_pob."
    ],
    explain:"Podczas sprężania energia dopływa do czynnika, a podczas rozprężania część tej energii jest oddawana w postaci pracy. W pełnym cyklu do ciepła pobranego dodaje się tylko różnicę tych prac, nie ich sumę, aby otrzymać ciepło oddane."
  },
  "04:own:4.3": {
    plain:"Oblicz efektywność na podstawie podanych wartości energii. Następnie wyznacz niezależnie jej teoretyczną granicę z temperatur obu zbiorników.",
    skill:"Odróżniam rzeczywistą efektywność pompy od granicy wynikającej z temperatur zbiorników.",
    hints:[
        "Ustal, która wartość oznacza użyteczne ciepło oddane, a która pracę wykonaną nad urządzeniem.",
        "Podziel ciepło oddane przez pracę. Przed drugim obliczeniem przelicz temperatury zgodnie z podaną zależnością.",
        "Aby wyznaczyć granicę teoretyczną, podziel temperaturę cieplejszego zbiornika w kelwinach przez różnicę temperatur obu zbiorników."
    ],
    explain:"EPC opisuje efekt grzewczy przypadający na jednostkę dostarczonej pracy. EPC_max jest niezależną granicą wyznaczoną przez temperatury zbiorników i nie musi być osiągana przez rzeczywiste urządzenie."
  }
};

// Mechanika (wskazówki do zadań CKE)
Object.assign(extraCoaching, {
  // czerwiec 2025 · 1.1
  "M1:czerwiec-2025:1.1": {
    plain:"Wyznacz całkowitą drogę oraz wartość średniej prędkości wektorowej z wykresu położenia.",
    skill:"Rozróżniam drogę od wartości przemieszczenia.",
    hints:[
      "Sprawdź, czy przez cały czas ciało porusza się w tym samym zwrocie.",
      "Odczytaj położenie początkowe, końcowe oraz położenie, w którym ciało zawraca.",
      "Zsumuj wartości zmian położenia przed zawróceniem i po nim. Do drugiego pola użyj wartości Δx_C podzielonej przez Δt_C."
    ],
    explain:"Droga zależy od całego ruchu, a przemieszczenie tylko od położeń granicznych. Średnia prędkość wektorowa nie jest średnią szybkością."
  },
  // czerwiec 2025 · 1.2
  "M1:czerwiec-2025:1.2": {
    plain:"Sprawdź trzy wielkości opisujące ruch w podanej chwili.",
    skill:"Rozpoznaję parametry ruchu jednostajnie zmiennego z równania położenia.",
    hints:[
      "Użyj równania obowiązującego w rozpatrywanej chwili.",
      "Porównaj wyrazy równania z x = x_0 + v_0x·t + a_x·t²/2.",
      "Współczynnik przy t² jest połową a_x; oblicz v_x = v_0x + a_x·t oraz x(t) w zadanej chwili i porównaj wartości z podanymi stwierdzeniami."
    ],
    explain:"Współczynniki równania opisują warunki początkowe i przyspieszenie. Wartość wektora jest nieujemna, nawet gdy jego składowa jest ujemna."
  },
  // czerwiec 2025 · 1.3
  "M1:czerwiec-2025:1.3": {
    plain:"Narysuj wykres składowej prędkości i odczytaj z niego żądane wartości.",
    skill:"Przechodzę od wykresu położenia do wykresu prędkości.",
    hints:[
      "Podziel wykres położenia zgodnie z przedziałami w treści.",
      "Prędkość wynika z nachylenia wykresu x(t); uwzględnij znak tego nachylenia.",
      "W pierwszym przedziale użyj v_x = v_0x + a_x·t, a w drugim odczytaj współczynnik przy t. Połącz odpowiednie odcinki na wykresie."
    ],
    explain:"Nachylenie paraboli zmienia się liniowo, a nachylenie prostej jest stałe. Poziomy odcinek wykresu v_x(t) nie musi leżeć na osi czasu."
  },
  // maj 2026 · 1.1
  "M1:maj-2026:1.1": {
    plain:"Oceń, które warunki początkowe wpływają na przyspieszenie oraz czas lotu.",
    skill:"Rozróżniam przyczynę przyspieszenia od warunków początkowych ruchu.",
    hints:[
      "Ustal, jakie siły działają podczas lotu.",
      "Porównaj iloraz siły grawitacji i masy oraz rozważ dwa rzuty z tej samej wysokości.",
      "Użyj F_g = mg i II zasady dynamiki; następnie sprawdź, czy zmiana v_0 zmienia rozwiązanie równania y(t) = 0 przy stałym h_0."
    ],
    explain:"W jednorodnym polu bez oporów przyspieszenie wynika z grawitacji. Czas dotarcia do podłoża zależy od przebiegu ruchu i jego warunków początkowych."
  },
  // maj 2026 · 1.2
  "M1:maj-2026:1.2": {
    plain:"Wyznacz początkową szybkość rzuconego ciała, korzystając z wykresu wysokości.",
    skill:"Łączę charakterystyczny punkt rzutu pionowego z równaniem prędkości.",
    hints:[
      "Znajdź punkt, w którym ciało przestaje się wznosić.",
      "Ustal prędkość w tym punkcie oraz czas od początku lotu.",
      "Przy osi skierowanej w górę podstaw odczytany czas do v_y = v_0 − g·t, używając warunku v_y = 0, i wyznacz v_0."
    ],
    explain:"Przyspieszenie jest stałe i skierowane w dół, więc pionowa składowa prędkości maleje liniowo. Wierzchołek wykresu wysokości odpowiada chwilowemu zatrzymaniu."
  },
  // maj 2026 · 1.3
  "M1:maj-2026:1.3": {
    plain:"Wyznacz początkową wysokość ciała nad podłożem, wykorzystując oba etapy lotu.",
    skill:"Odtwarzam wysokość początkową z czasu wznoszenia i opadania.",
    hints:[
      "Oddziel wysokość maksymalną od przyrostu wysokości podczas wznoszenia.",
      "Odczytaj czas wznoszenia i oblicz czas opadania od najwyższego położenia do podłoża.",
      "Użyj g·(Δt)²/2 dla obu odcinków liczonych od chwili, w której ciało osiąga najwyższe położenie i chwilowo się zatrzymuje, a następnie porównaj otrzymane wysokości."
    ],
    explain:"Ciało rozpoczyna spadanie z najwyższego położenia z zerową prędkością początkową. Przy analizie wznoszenia wstecz od najwyższego położenia obowiązuje taka sama zależność zmiany wysokości od czasu."
  },
  // maj 2025 · 1.1
  "M1:maj-2025:1.1": {
    plain:"Oceń zależności szybkości, przyspieszenia i czasu lotu od podanych warunków rzutu poziomego.",
    skill:"Analizuję niezależne składowe rzutu poziomego.",
    hints:[
      "Rozdziel ruch na składowe x oraz y.",
      "Zapisz oddzielnie prędkości i przyspieszenia obu składowych.",
      "Porównaj √(v_0x² + v_y²) z zależnością proporcjonalną do t oraz równanie y(t) z warunkiem uderzenia w podłoże."
    ],
    explain:"Szybkość jest wartością wektora prędkości złożonego z dwóch składowych. Ruch pionowy opisuje równanie niezawierające poziomej składowej prędkości."
  },
  // maj 2025 · 1.2
  "M1:maj-2025:1.2": {
    plain:"Wyznacz początkową szybkość kulki rzuconej pionowo, tak aby obie kulki spotkały się w przestrzeni.",
    skill:"Wyznaczam wspólną chwilę i położenie dla dwóch rzutów.",
    hints:[
      "Zderzenie wymaga zgodności położeń w tej samej chwili.",
      "Wyznacz chwilę, w której K_A dotrze do pionowej prostej, po której porusza się K_B.",
      "Zapisz y_A(t) = y_B(t) dla obliczonego czasu i wyznacz niewiadomą v_0B. Obie kulki mają to samo a_y."
    ],
    explain:"Położenie poziome K_A pozwala wyznaczyć chwilę spotkania. Równość współrzędnych pionowych w tej chwili łączy warunki początkowe obu ruchów."
  },
  // czerwiec 2026 · 1.1
  "M1:czerwiec-2026:1.1": {
    plain:"Oceń porównanie czasów lotu i stwierdzenie o składowej poziomej przyspieszenia.",
    skill:"Porównuję rzuty poziome z różnych wysokości.",
    hints:[
      "Oddziel ruch pionowy od poziomego.",
      "Ustal warunek osiągnięcia podłoża dla każdej kulki i kierunek siły grawitacji.",
      "Porównaj zależność t = √(2h/g) dla obu wysokości i ustal składową grawitacji wzdłuż osi poziomej."
    ],
    explain:"W rzucie poziomym ruch pionowy zaczyna się bez prędkości pionowej. Przy braku oporów przyspieszenie pochodzi od grawitacji."
  },
  // czerwiec 2026 · 1.2
  "M1:czerwiec-2026:1.2": {
    plain:"Wyznacz początkową szybkość drugiej kulki, wiedząc, że obie trafiają w ten sam punkt.",
    skill:"Łączę zasięgi i czasy lotu dwóch rzutów poziomych.",
    hints:[
      "Rozpatrz każdy lot oddzielnie, a następnie wykorzystaj wspólne miejsce upadku.",
      "Oblicz czasy lotu z wysokości obu słupów i zasięg K_A.",
      "Zapisz x_A + x_B = d, następnie użyj v_0B = x_B/t_B. Nie podstawiaj czasu lotu K_A w miejsce t_B."
    ],
    explain:"Odległość między słupami jest sumą poziomych odległości do wspólnego punktu P. Loty mogą trwać różnie długo, mimo że kończą się w tym samym miejscu."
  },
  // styczeń 2026 · 1.1
  "M2:styczen-2026:1.1": {
    plain:"Wyznacz wartość przyspieszenia z pierwszego odcinka wykresu pędu.",
    skill:"Łączę zmianę pędu ze zmianą prędkości.",
    hints:[
      "Odczytaj wielkości na końcach wskazanego odcinka.",
      "Zależność p_x = mv_x pozwala przeliczyć zmianę pędu na zmianę prędkości.",
      "Podziel różnicę pędów przez masę i czas trwania pierwszego etapu; porównaj wartość z odpowiedziami."
    ],
    explain:"Dla stałej masy zmiana pędu jest proporcjonalna do zmiany prędkości. Nachylenie wykresu p_x(t) określa składową siły wypadkowej."
  },
  // styczeń 2026 · 1.2
  "M2:styczen-2026:1.2": {
    plain:"Porównaj zwrot drugiej siły wypadkowej ze zwrotem ruchu i wartości obu wypadkowych.",
    skill:"Interpretuję znak i stromość wykresu pędu.",
    hints:[
      "Rozróżnij wysokość wykresu od jego nachylenia.",
      "Znak p_x określa zwrot ruchu, znak nachylenia – zwrot siły.",
      "Dla obu przedziałów wyznacz Δp_x/Δt i porównaj wartości bezwzględne; zwrot F_W2 porównaj ze znakiem p_x."
    ],
    explain:"Wykres pędu może maleć, choć ciało nadal porusza się w dodatnim zwrocie osi. Wartość siły zależy od tempa zmiany pędu, a nie od wartości pędu."
  },
  // styczeń 2026 · 1.3
  "M2:styczen-2026:1.3": {
    plain:"Wyznacz wartość jednej z sił tworzących drugą wypadkową.",
    skill:"Wyznaczam składową siły z bilansu sił w jednym wymiarze.",
    hints:[
      "Ustal najpierw drugą wypadkową ze zmiany pędu.",
      "Uwzględnij, że F_3 i F_4 mają przeciwne zwroty.",
      "Zapisz F_W2,x = Δp_x/Δt oraz F_W2,x = F_3 − F_4 i rozwiąż równanie względem dodatniej wartości F_4."
    ],
    explain:"Siły dodaje się wektorowo. Ujemna składowa wypadkowej nie oznacza ujemnej wartości siły."
  },
  // styczeń 2026 · 1.4
  "M2:styczen-2026:1.4": {
    plain:"Na podstawie wykresu pędu oblicz drogę przebytą w całym przedziale czasu.",
    skill:"Przeliczam wykres pędu na wykres prędkości i wykorzystuję pola.",
    hints:[
      "Sprawdź znak pędu w całym czasie ruchu.",
      "Podziel p_x przez masę na każdym odcinku; powstaną odcinki wykresu v_x(t).",
      "Policz pola obu trapezów pod wykresem v_x(t), uwzględniając znak prędkości przy ustalaniu drogi."
    ],
    explain:"Przy stałej masie pęd i prędkość mają ten sam zwrot. Pole pod wykresem szybkości ma jednostkę metra i określa drogę."
  },
  // czerwiec 2025 · 2.1
  "M2:czerwiec-2025:2.1": {
    plain:"Uzupełnij diagram o reakcję wagi i tarcie, zachowując skalę i kierunki.",
    skill:"Konstruuję wektory sił równoważących siłę grawitacji na równi.",
    hints:[
      "Ustal kierunek reakcji powierzchni oraz kierunek możliwego zsuwania.",
      "Rozłóż narysowany wektor grawitacji wzdłuż i prostopadle do powierzchni wagi.",
      "Narysuj od S wektory przeciwne do odpowiednich składowych grawitacji; odczytaj ich długości w kratkach."
    ],
    explain:"Klocek spoczywa, więc wypadkowa sił jest zerowa. Reakcja równoważy składową prostopadłą, a tarcie – równoległą."
  },
  // czerwiec 2025 · 2.2
  "M2:czerwiec-2025:2.2": {
    plain:"Porównaj wskazania wagi i wybierz uzasadnienie odnoszące się do nacisku.",
    skill:"Odróżniam siłę nacisku od siły grawitacji.",
    hints:[
      "Przeczytaj definicję wskazania wagi podaną w zadaniu.",
      "Rozważ składową grawitacji prostopadłą do wagi w obu ustawieniach.",
      "Porównaj mg z mg·cos α przy niezerowym kącie, a następnie podziel obie wartości nacisku przez g."
    ],
    explain:"Masa klocka się nie zmienia, ale wskazanie wagi zależy od siły nacisku. Nacisk i reakcja wagi mają równe wartości na mocy III zasady dynamiki."
  },
  // czerwiec 2025 · 2.3
  "M2:czerwiec-2025:2.3": {
    plain:"Oceń zależność tarcia statycznego od kąta gdy ciało pozostaje w spoczynku.",
    skill:"Wyznaczam siłę tarcia statycznego potrzebną do zachowania równowagi.",
    hints:[
      "Ustal, czy klocek pozostaje nieruchomy względem równi.",
      "Rozpatrz składowe sił równoległe do nachylonej powierzchni.",
      "Zapisz warunek F_Wx = 0 i porównaj sin α dla rosnącego kąta w zakresie fizycznym, w którym klocek nie zsuwa się."
    ],
    explain:"Wartość siły tarcia statycznego dostosowuje się do warunku równowagi aż do granicy poślizgu. Nie jest stale równe maksymalnej wartości μ_s·F_r."
  },
  // grudzień 2024 · 1.1
  "M3:grudzien-2024:1.1": {
    plain:"Narysuj dwie składowe przyspieszenia i ich sumę wektorową.",
    skill:"Rozkładam przyspieszenie w ruchu po okręgu na składowe.",
    hints:[
      "Rozróżnij zmianę szybkości i zmianę kierunku prędkości.",
      "Ustal zwrot składowej wzdłuż stycznej oraz składowej wzdłuż promienia.",
      "Przyłóż oba wektory w P, a następnie zbuduj na nich równoległobok i narysuj przekątną od P."
    ],
    explain:"Przyspieszenie styczne opisuje zmianę szybkości, a radialne – zmianę kierunku. Wektor przyspieszenia wypadkowego jest ich sumą."
  },
  // grudzień 2024 · 1.2
  "M3:grudzien-2024:1.2": {
    plain:"Sprawdź, które parametry są wspólne dla punktów platformy, a które zależą od położenia.",
    skill:"Porównuję wielkości kątowe i liniowe punktów obracającej się bryły.",
    hints:[
      "Wyobraź sobie dwa punkty na tym samym promieniu w różnych odległościach od środka.",
      "Rozważ, jakie kąty zakreślają w tym samym czasie.",
      "Porównaj ε, v = ωr i a_r = ω²r dla tych punktów w jednej chwili."
    ],
    explain:"W obrocie wokół nieruchomej osi parametry kątowe opisują całą bryłę. Parametry liniowe zależą dodatkowo od odległości od osi."
  },
  // grudzień 2024 · 1.3
  "M3:grudzien-2024:1.3": {
    plain:"Oblicz łączną liczbę obrotów w dwóch etapach ruchu.",
    skill:"Łączę ruch obrotowy jednostajnie przyspieszony z jednostajnym.",
    hints:[
      "Oddziel etap rozpędzania od etapu ze stałą prędkością kątową.",
      "Kąt obrotu w pierwszym etapie odpowiada jednemu pełnemu obrotowi; skorzystaj z ω_0 = 0 i stałego ε.",
      "Wyznacz ω z Δφ = (ω/2)·t_1, a następnie T = 2π/ω. Dodaj do jednego obrotu liczbę obrotów w pozostałym czasie."
    ],
    explain:"W pierwszym etapie średnia prędkość kątowa jest mniejsza od końcowej. W drugim stała prędkość kątowa pozwala obliczyć liczbę obrotów, dzieląc czas przez okres."
  },
  // maj 2026 · 2.1
  "M3:maj-2026:2.1": {
    plain:"Skonstruuj środek okręgu i zmierz promień w jednostkach kratki.",
    skill:"Wykorzystuję geometrię stycznej do okręgu.",
    hints:[
      "Wektor prędkości jest styczny do toru w danym punkcie.",
      "Poprowadź prostą prostopadłą do każdego wektora prędkości przez jego początek.",
      "Wyznacz punkt przecięcia prostych i zmierz odległość od niego do początku jednego wektora; sprawdź drugim pomiarem."
    ],
    explain:"Promień jest prostopadły do stycznej w punkcie styczności. Środek należy do obu prostych zawierających promienie."
  },
  // maj 2026 · 2.2
  "M3:maj-2026:2.2": {
    plain:"Wybierz diagram pokazujący rzeczywiste siły i właściwą relację ich wartości w najniższym położeniu.",
    skill:"Stosuję II zasadę dynamiki w kierunku radialnym.",
    hints:[
      "Ustal położenie środka okręgu względem kulki.",
      "Zaznacz kierunki napięcia nici i grawitacji, niezależnie od kierunku prędkości.",
      "Zapisz F_Wr = mv²/l dla osi skierowanej ku środkowi i wybierz diagram zgodny ze znakiem tej wypadkowej."
    ],
    explain:"W najniższym punkcie siła grawitacji i siła napięcia nici działają wzdłuż tej samej prostej i mają przeciwne zwroty. Radialna wypadkowa musi odpowiadać niezerowemu przyspieszeniu dośrodkowemu."
  },
  // maj 2026 · 2.3
  "M3:maj-2026:2.3": {
    plain:"Wyznacz stosunek skrajnych wartości napięcia, korzystając ze stosunku szybkości i bilansu energii.",
    skill:"Łączę energię mechaniczną z równaniem sił w pionowym ruchu po okręgu.",
    hints:[
      "Ustal położenia odpowiadające skrajnym szybkościom i napięciom.",
      "Rozpisz równanie radialne na dole i na górze; różnica wysokości to średnica.",
      "Zapisz v_max² − v_min² = 4gl oraz v_max² = 3v_min². Podstaw kwadraty szybkości wyrażone za pomocą g i l do obu równań opisujących napięcie nici i utwórz iloraz."
    ],
    explain:"Energia mechaniczna wyznacza zależność szybkości od wysokości, a II zasada dynamiki – radialną wypadkową. Grawitacja ma inne składowe radialne na górze i na dole."
  },
  // czerwiec 2026 · 2.1
  "M3:czerwiec-2026:2.1": {
    plain:"Wyznacz graniczną wartość przyspieszenia podczas podnoszenia kulki.",
    skill:"Analizuję graniczne napięcie linki w ruchu prostoliniowym.",
    hints:[
      "Wybierz oś skierowaną w górę i narysuj siły.",
      "Napięcie i siła grawitacji mają przeciwne zwroty.",
      "Do równania F_n − mg = ma podstaw dopuszczalne napięcie i wyznacz a_max."
    ],
    explain:"Napięcie nie jest wypadkową, gdy działa także grawitacja. Warunek zerwania dotyczy napięcia, a nie wartości wypadkowej."
  },
  // czerwiec 2026 · 2.2
  "M3:czerwiec-2026:2.2": {
    plain:"Wyprowadź wzór na największą dopuszczalną częstotliwość wahadła stożkowego.",
    skill:"Łączę geometrię wahadła z radialną składową siły i częstotliwością.",
    hints:[
      "Rozrysuj siły w przekroju pionowym i zaznacz promień poziomego okręgu.",
      "Zapisz F_n·sin θ = mω²r oraz r = l·sin θ dla niezerowego kąta.",
      "Podstaw r do równania radialnego, skróć niezerowy sin θ, użyj ω = 2πf i granicznego napięcia. Wyznacz f."
    ],
    explain:"Pozioma składowa napięcia odpowiada za przyspieszenie dośrodkowe, pionowa równoważy grawitację. Geometria wiąże promień z długością linki."
  },
  // Informator 1 · 1.1
  "M4:informator-1:1.1": {
    plain:"Wybierz diagram zgodny z kierunkiem i zwrotem siły zmieniającej ruch.",
    skill:"Konstruuję wektor zmiany pędu na podstawie dwóch prędkości.",
    hints:[
      "Porównaj ruch przed i po krótkim działaniu siły.",
      "Przenieś oba wektory prędkości do wspólnego początku, zachowując ich zwroty i skalę.",
      "Skonstruuj v_l − v_k jako wektor od końca v_k do końca v_l; porównaj jego zwrot z diagramami."
    ],
    explain:"Siła wypadkowa ma kierunek i zwrot zmiany pędu. Nie musi być skierowana wzdłuż toru przed działaniem siły ani po nim."
  },
  // Informator 1 · 1.2
  "M4:informator-1:1.2": {
    plain:"Oblicz wartość siły na podstawie przesunięć ciała i krótkiego czasu oddziaływania.",
    skill:"Wyznaczam wartość siły z dwuwymiarowej zmiany pędu.",
    hints:[
      "Odczytaj składowe przesunięć na prostych k i l.",
      "Przelicz je na prędkości, używając czasu między położeniami; oblicz różnice odpowiadających składowych.",
      "Oblicz √(Δv_x² + Δv_y²), pomnóż przez masę i podziel przez czas działania siły Δτ, nie czas między zdjęciami."
    ],
    explain:"Pęd zmienia się wektorowo, a siła jest związana ze zmianą pędu w czasie. Oba czasy w treści mają różne znaczenie."
  },
  // Informator 2 · 2.1
  "M4:informator-2:2.1": {
    plain:"Wyznacz czas ruchu od chwili, w której ciało znajduje się na podanej wysokości, do pierwszego kontaktu z podłożem.",
    skill:"Wyznaczam czas ruchu przy niezerowej prędkości początkowej.",
    hints:[
      "Ustal zwrot prędkości początkowej i przyspieszenia.",
      "Wybierz oś skierowaną w dół od punktu startu i zapisz równanie położenia.",
      "Użyj h = v_0·t + g·t²/2; rozwiąż równanie kwadratowe i wybierz fizycznie dopuszczalny czas."
    ],
    explain:"Prędkość początkowa i grawitacja zwiększają przemieszczenie w tym samym zwrocie. Ujemne rozwiązanie równania nie opisuje badanego przedziału lotu."
  },
  // Informator 2 · 2.2
  "M4:informator-2:2.2": {
    plain:"Wykaż za pomocą obliczeń, że szybkość przed uderzeniem ma wartość podaną w poleceniu.",
    skill:"Korzystam z zachowania energii mechanicznej przed zderzeniem.",
    hints:[
      "Wybierz poziom zerowej energii potencjalnej.",
      "Uwzględnij energię kinetyczną oraz potencjalną na początku i końcu swobodnego ruchu.",
      "Zapisz mv_0²/2 + mgh = mv_1²/2 i przekształć równanie względem v_1. Użyj danych, a wynik porównaj z poleceniem."
    ],
    explain:"Przed kontaktem z podłożem grawitacja zamienia energię potencjalną w kinetyczną. Energia kinetyczna na początku lotu nie jest zerowa."
  },
  // Informator 2 · 2.3
  "M4:informator-2:2.3": {
    plain:"Wyznacz wartość siły reakcji podłoża, uwzględniając utratę energii i zmianę zwrotu ruchu.",
    skill:"Łączę bilans energii podczas zderzenia z popędem sił.",
    hints:[
      "Ustal, jaka część energii mechanicznej pozostaje po odbiciu.",
      "Przy tym samym poziomie odniesienia tuż przed i po zderzeniu oblicz v_2 z E_k,po/E_k,przed. Zapisz składowe prędkości ze znakami.",
      "Dla osi skierowanej w górę użyj F_R − mg = m(v_2 + v_1)/Δt. Wyznacz F_R i dopiero na końcu zaokrąglij."
    ],
    explain:"Kulka zmienia zwrot, więc zmiana pędu nie jest różnicą samych szybkości. Reakcja podłoża i grawitacja razem dają popęd wypadkowy."
  },
  // styczeń 2026 · 2.1
  "M4:styczen-2026:2.1": {
    plain:"Narysuj parę sił wzajemnego oddziaływania w czasie kontaktu kul.",
    skill:"Rozpoznaję pary sił z III zasady dynamiki.",
    hints:[
      "Zaznacz dwa różne ciała jako miejsca przyłożenia sił.",
      "Ustal prostą łączącą środki kul i zwrot odpychania każdej z nich.",
      "Narysuj po jednym wektorze na każdej kuli, wzdłuż tej prostej, o tej samej długości i przeciwnych zwrotach."
    ],
    explain:"III zasada dynamiki wiąże siły działające na różne ciała. Ich wartości są jednakowe niezależnie od mas kul."
  },
  // styczeń 2026 · 2.2
  "M4:styczen-2026:2.2": {
    plain:"Wyznacz iloraz mas kul z warunków zderzenia doskonale sprężystego.",
    skill:"Rozwiązuję układ równań zachowania pędu i energii kinetycznej.",
    hints:[
      "Ustal dodatni zwrot osi i prędkości każdej kuli przed i po zderzeniu.",
      "Zapisz dwa bilanse z uwzględnieniem przeciwnych zwrotów po zderzeniu.",
      "Z bilansu pędu wyznacz v_1/v_2 = (m_2 − m_1)/m_1; z bilansu energii otrzymasz jego kwadrat jako (m_1 + m_2)/m_1. Porównaj te równania i odrzuć wartości mas, które nie mają sensu fizycznego."
    ],
    explain:"Pęd jest wielkością wektorową, a energia kinetyczna skalarną. W sprężystym zderzeniu izolowanych ciał oba bilanse muszą być spełnione jednocześnie."
  },
  // Informator 3 · 3.1
  "M4:informator-3:3.1": {
    plain:"Wykaż na podstawie pomiarów wykonanych na diagramie, że masa drugiego ciała ma podaną wartość.",
    skill:"Stosuję zasadę zachowania pędu do składowych ruchu na płaszczyźnie.",
    hints:[
      "Wybierz jednakowe odstępy czasu przed i po zderzeniu.",
      "Odczytaj składowe przesunięć obu ciał po zderzeniu; podziel je przez ten sam odstęp czasu.",
      "Użyj bilansu pędu w kierunku prostopadłym do początkowego ruchu A i wyznacz m_B. Możesz sprawdzić wynik z bilansu wzdłuż ruchu początkowego."
    ],
    explain:"Początkowy pęd poprzeczny całego układu jest zerowy. W bilansie można używać wspólnych jednostek umownych prędkości, bo ich przelicznik się skraca."
  },
  // Informator 3 · 3.2
  "M4:informator-3:3.2": {
    plain:"Porównaj energię kinetyczną układu po zderzeniu i przed nim, a następnie uzasadnij klasyfikację.",
    skill:"Rozpoznaję sprężystość zderzenia z bilansu energii kinetycznej.",
    hints:[
      "Ustal, które ciała poruszały się przed zderzeniem i które po nim.",
      "Oblicz kwadraty szybkości jako sumy kwadratów składowych wyznaczonych z diagramu.",
      "Zsumuj m·v²/2 osobno przed i po zderzeniu; podziel energię kinetyczną po zderzeniu przez energię kinetyczną przed zderzeniem i porównaj z jednością."
    ],
    explain:"W zderzeniu doskonale sprężystym całkowita energia kinetyczna układu jest zachowana. Wspólny przelicznik jednostek prędkości skraca się w ilorazie energii."
  },
  // grudzień 2024 · 2.1
  "M5:grudzien-2024:2.1": {
    plain:"Uzupełnij oba diagramy sił, zachowując skalę podanej siły wyporu.",
    skill:"Łączę warunek równowagi z zależnością siły wyporu od zanurzonej objętości.",
    hints:[
      "Sprawdź, jakie siły działają na każde nieruchome ciało.",
      "Porównaj zanurzone objętości obu ciał, pamiętając o równych wymiarach.",
      "Ustal F_g1 z równowagi C_1, wyznacz F_w2 z proporcji zanurzonych objętości i użyj równowagi C_2. Narysuj odpowiednie wektory."
    ],
    explain:"Równowaga wymaga zerowej wypadkowej dla każdego ciała oddzielnie. Prawo Archimedesa wiąże siłę wyporu z objętością wypartej cieczy."
  },
  // grudzień 2024 · 2.2
  "M5:grudzien-2024:2.2": {
    plain:"Wyznacz gęstość cieczy X z warunku pływania tego samego ciała w obu cieczach.",
    skill:"Porównuję siły wyporu dla różnych cieczy przy tej samej masie ciała.",
    hints:[
      "Zauważ, co pozostaje niezmienne po przeniesieniu ciała.",
      "Zapisz warunek równowagi w obu cieczach, używając odpowiednich ułamków objętości.",
      "Przyrównaj ρ_w·g·V_zan,w oraz ρ_X·g·V_zan,X; skróć wspólne czynniki i wyznacz ρ_X."
    ],
    explain:"Siła grawitacji działająca na ciało nie zmienia się po przeniesieniu. Mniejsza objętość wypartej cieczy przy tej samej sile wymaga większej gęstości płynu."
  },
  // Informator 24 · 24.1
  "M5:informator-24:24.1": {
    plain:"Wskaż kierunek przekazywania ciepła podczas parowania oraz określ, jak zachowuje się ciśnienie pary nad cieczą w rurce.",
    skill:"Rozróżniam przemianę fazową od równowagi pary nasyconej.",
    hints:[
      "Oddziel otwartą powierzchnię cieczy od zamkniętej przestrzeni w rurce.",
      "Rozważ energię potrzebną do przejścia cząsteczek do fazy gazowej i warunki panujące nad słupem.",
      "Użyj informacji o stałej temperaturze i maksymalnym ciśnieniu pary. Oceń kierunek przepływu ciepła potrzebnego do parowania."
    ],
    explain:"Parowanie i skraplanie są procesami wymiany energii. W zamkniętej przestrzeni para nasycona może pozostawać w równowadze dynamicznej z cieczą."
  },
  // Informator 24 · 24.2
  "M5:informator-24:24.2": {
    plain:"Sprawdź, czy uwzględnienie ciśnienia pary zmienia wysokość słupa po wymaganym zaokrągleniu.",
    skill:"Oceniam wpływ małego składnika na dokładność wyniku.",
    hints:[
      "Sprowadź oba ciśnienia do tych samych jednostek.",
      "Zapisz wysokość z poprawką p_pary oraz bez niej; porównaj względną zmianę.",
      "Oblicz h = (p_at − p_pary)/(ρg) i h_0 = p_at/(ρg) z danych kolejnego podzadania, a następnie zaokrąglij obie do czterech cyfr znaczących."
    ],
    explain:"Mały stosunek ciśnień oznacza małą względną zmianę wysokości. O tym, czy zmienia zaokrąglony wynik, rozstrzyga porównanie obu wartości przy zadanej dokładności."
  },
  // Informator 24 · 24.3
  "M5:informator-24:24.3": {
    plain:"Oblicz wysokość słupa rtęci i zaokrąglij wynik zgodnie z poleceniem.",
    skill:"Stosuję równanie hydrostatyczne barometru i przeliczam jednostki.",
    hints:[
      "Wybierz wspólny poziom w połączonych obszarach wypełnionych rtęcią.",
      "Zapisz równowagę ciśnień, uwzględniając ciśnienie nad słupem, i przelicz hPa na Pa.",
      "Wyznacz h = (p_at − p_pary)/(ρg) albo zastosuj uzasadnione wcześniej pominięcie p_pary. Przelicz metry na milimetry i zaokrąglij."
    ],
    explain:"Ciśnienie w połączonej cieczy na tym samym poziomie jest równe w stanie równowagi. Wysokość słupa zależy od różnicy ciśnień po obu stronach."
  }
});

// Dział III: Bryła sztywna
Object.assign(extraCoaching, {
  // czerwiec 2025 · 3.1
  "B3:czerwiec-2025:3.1": {"plain": "Wyznacz wartość prędkości kątowej walca z informacji o jego obrocie w podanym czasie.", "skill": "Przeliczam część obrotu na radiany i wyznaczam prędkość kątową.", "hints": ["Ustal, o jaką część pełnego obrotu obrócił się walec.", "Pełny obrót odpowiada 2π rad. Przelicz podaną część obrotu na radiany.", "Podziel otrzymaną wartość kąta przez czas trwania obrotu w sekundach i porównaj z odpowiedziami."], "explain": "Prędkość kątowa określa zmianę kąta w jednostce czasu. Przy stałej prędkości kątowej iloraz kąta i czasu daje jej wartość."},
  // czerwiec 2025 · 3.2
  "B3:czerwiec-2025:3.2": {"plain": "Wyznacz odległość między początkowym i końcowym położeniem punktu A. Podziel ją przez promień walca i zapisz również wynik dokładny.", "skill": "Wyznaczam wartość przemieszczenia punktu bryły z jego składowych.", "hints": ["Porównaj położenia punktu A na obu rysunkach względem podłoża, a nie względem walca.", "Przy braku poślizgu przesunięcie środka jest równe długości przetoczonego łuku. Osobno wyznacz pionową zmianę położenia A.", "Składowe pozioma i pionowa są prostopadłe. Użyj twierdzenia Pitagorasa i podziel otrzymane wyrażenie przez R przed zaokrągleniem."], "explain": "Przemieszczenie łączy początkowe i końcowe położenie punktu, niezależnie od kształtu toru. Toczenie bez poślizgu wiąże przesunięcie walca z kątem obrotu."},
  // czerwiec 2025 · 3.3
  "B3:czerwiec-2025:3.3": {"plain": "Zapisz całkowitą energię kinetyczną walca w postaci wymaganej w poleceniu i odczytaj współczynnik k.", "skill": "Łączę energię postępową i obrotową oraz upraszczam wyrażenie symboliczne.", "hints": ["Walec jednocześnie się przemieszcza i obraca.", "Zapisz oba składniki energii. W składniku obrotowym podstaw podany moment bezwładności i zależność ω = v/R.", "Wyłącz mv² przed nawias. Współczynnik stojący przy tym iloczynie jest szukanym k."], "explain": "Energia kinetyczna bryły jest sumą energii kinetycznej ruchu postępowego środka masy i energii kinetycznej ruchu obrotowego względem niego. Przy braku poślizgu obie można wyrazić przez szybkość środka masy."},
  // czerwiec 2026 · 4.1
  "B3:czerwiec-2026:4.1": {"plain": "Ustal, czy na poziomej drodze występuje tarcie statyczne i jaki mogłoby mieć zwrot.", "skill": "Wnioskuję o sile tarcia z przyspieszenia i pozostałych sił.", "hints": ["Sprawdź, czy szybkość środka masy na XY się zmienia.", "Rozpatrz siły działające wzdłuż poziomej drogi. Które mogą mieć składową poziomą?", "Zastosuj ΣF_x = ma_x dla odcinka XY i porównaj wniosek z odpowiedziami."], "explain": "Tarcie statyczne nie ma z góry ustalonej wartości. Jego występowanie wynika z warunków ruchu i działania pozostałych sił."},
  // czerwiec 2026 · 4.2
  "B3:czerwiec-2026:4.2": {"plain": "Ustal zwrot tarcia podczas wtaczania bryły na równię.", "skill": "Wyznaczam zwrot tarcia na podstawie momentu siły potrzebnego do zmiany prędkości kątowej.", "hints": ["Ustal zwrot obrotu i sprawdź, czy wartość prędkości kątowej rośnie, czy maleje.", "Rozważ momenty ciężaru, reakcji normalnej i tarcia względem środka O.", "Narysuj dwa możliwe zwroty tarcia w P_2. Wybierz ten, którego moment ma zwrot przeciwny do aktualnego obrotu."], "explain": "Warunek toczenia wiąże zmiany szybkości postępowej ze zmianami szybkości kątowej. Zwrot wypadkowego momentu musi odpowiadać przyspieszeniu kątowemu, nie prędkości środka masy."},
  // czerwiec 2026 · 4.3
  "B3:czerwiec-2026:4.3": {"plain": "Oceń oddzielnie moment ciężaru względem punktu styku i zachowanie momentu pędu względem środka masy.", "skill": "Rozróżniam momenty względem różnych punktów i sprawdzam warunek zachowania momentu pędu.", "hints": ["W każdym stwierdzeniu zaznacz osobno punkt odniesienia.", "Dla ciężaru wyznacz odległość punktu P_2 od pionowej prostej przechodzącej przez O. Dla momentu pędu sprawdź, czy I i ω są stałe.", "Porównaj ramię ciężaru z zerem, a następnie użyj L_S = I_{S}ω i warunku ΣM_S = 0 dla zachowania momentu pędu."], "explain": "Moment siły zależy od punktu odniesienia. Moment pędu obrotu jest zachowany tylko przy zerowym wypadkowym momencie zewnętrznym względem rozpatrywanej osi."},
  // czerwiec 2026 · 4.4
  "B3:czerwiec-2026:4.4": {"plain": "Wyprowadź podany wzór na moment bezwładności całej bryły z danych dla jej części.", "skill": "Sumuję momenty bezwładności części względem wspólnej osi.", "hints": ["Policz, ile elementów każdego rodzaju tworzy bryłę.", "Sprawdź, czy oś przechodzi przez środki wszystkich elementów. Zastosuj odpowiednie podane wzory.", "Zapisz sumę momentu bezwładności obręczy i dwóch jednakowych momentów bezwładności prętów. Podstaw masy i długości, a następnie wyłącz MR²."], "explain": "Każdy element masy wnosi wkład do momentu bezwładności względem danej osi. Ponieważ wszystkie podane wzory dotyczą tej samej osi, ich wartości można dodawać."},
  // czerwiec 2026 · 4.5
  "B3:czerwiec-2026:4.5": {"plain": "Wyznacz maksymalny przyrost wysokości środka masy bryły.", "skill": "Stosuję zasadę zachowania energii do toczenia z uwzględnieniem całej masy i obrotu.", "hints": ["Porównaj stan początkowy i chwilę osiągnięcia najwyższego położenia.", "Wyznacz masę całej bryły i uwzględnij oba składniki jej początkowej energii kinetycznej. Przy braku poślizgu dla wartości tych wielkości zachodzi zależność ω = v_B/R.", "Przyrównaj sumę energii początkowych do przyrostu energii potencjalnej całej bryły i wyznacz Δh_max. Użyj g z treści zadania."], "explain": "W idealnym toczeniu po nieruchomej drodze tarcie statyczne nie wykonuje pracy. Przy zatrzymaniu znika zarówno energia ruchu postępowego, jak i obrotowego, a ich początkowa suma odpowiada przyrostowi energii potencjalnej."},
  // styczeń 2026 · 3.1
  "B1:styczen-2026:3.1": {"plain": "Porównaj reakcje obu osi i wybierz poprawny związek między reakcjami a ciężarem płyty.", "skill": "Stosuję oba warunki równowagi do porównania sił reakcji.", "hints": ["Zaznacz środek masy płyty i zwroty wszystkich trzech sił.", "Porównaj odległości osi od środka masy; moment siły ciężkości względem tego punktu jest zerowy.", "Przyrównaj wartości przeciwnych momentów reakcji względem S i osobno zapisz sumę sił pionowych równą zeru."], "explain": "Równowaga wymaga zerowej sumy sił i zerowej sumy momentów. Gdy momenty sił mają jednakowe wartości i przeciwne zwroty reakcja o mniejszym ramieniu ma większą wartość."},
  // styczeń 2026 · 3.2
  "B1:styczen-2026:3.2": {"plain": "Wyznacz odległość klocka od środka masy samej płyty przy jednakowych reakcjach osi.", "skill": "Rozwiązuję układ równań równowagi dla bryły z dodatkowym obciążeniem.", "hints": ["Rozróżnij środek płyty S i środek odcinka między osiami.", "Z warunku równowagi sił pionowych wyznacz wspólną wartość reakcji, uwzględniając oba ciężary.", "Oblicz odległości obu osi od S i zapisz sumę momentów względem S. Uwzględnij moment ciężaru klocka o ramieniu x i wyznacz x."], "explain": "Jednakowe reakcje nie oznaczają jednakowych ramion względem środka samej płyty. Moment dodatkowego ciężaru równoważy różnicę momentów reakcji."},
  // grudzień 2024 · 3.1
  "B3:grudzien-2024:3.1": {"plain": "Oblicz wartości prędkości dwóch wskazanych punktów walca względem podłoża.", "skill": "Składam wektor prędkości środka masy z prędkością punktu względem środka.", "hints": ["Zaznacz prędkość środka masy oraz zwrot obrotu walca.", "W każdym punkcie narysuj prędkość względem środka, styczną do okręgu. Jej wartość wynika z warunku braku poślizgu.", "Dodaj wektory w A i w B osobno. Dla zgodnych zwrotów dodaj wartości, dla prostopadłych wektorów zastosuj twierdzenie Pitagorasa."], "explain": "Prędkość punktu względem podłoża jest sumą wektorową dwóch ruchów. Jednakowe wartości prędkości składowych nie oznaczają jednakowej wartości wypadkowej w różnych punktach."},
  // grudzień 2024 · 3.2
  "B3:grudzien-2024:3.2": {"plain": "Wyprowadź zależność współrzędnej tarcia od F. Ustal jej znak, narysuj wektor i wpisz iloraz kontrolny.", "skill": "Łączę równania dynamiki postępowej i obrotowej, wyznaczając znak siły tarcia.", "hints": ["Przyjmij dodatnią współrzędną tarcia w prawo. Oddziel ruch środka masy od obrotu wokół S.", "Zapisz ma = F + T_x. Dla dodatniego zwrotu obrotu zgodnego z ruchem wskazówek zegara momenty F i T_x mają przeciwne znaki.", "Zapisz I_{S}ε = R(F − T_x) dla tej konwencji, podstaw I_S i ε = a/R. Wyeliminuj ma, rozwiąż równanie względem T_x i odczytaj zwrot ze znaku."], "explain": "Siły przyłożone u góry i u dołu walca mogą mieć zgodne zwroty, lecz przeciwne momenty. Warunek toczenia łączy obie zasady dynamiki i pozwala ustalić zwrot tarcia bez zgadywania."},
  // maj 2025 · 2.1
  "B3:maj-2025:2.1": {"plain": "Porównaj rozkład masy, całkowitą energię kinetyczną i szybkości końcowe obu walców.", "skill": "Rozróżniam całkowitą energię kinetyczną od jej podziału na ruch postępowy i obrotowy.", "hints": ["Porównaj, w którym walcu więcej masy jest rozmieszczone dalej od osi.", "Sprawdź, czy oba walce tracą tę samą energię potencjalną oraz czy występują straty mechaniczne.", "Wyraź całkowitą energię kinetyczną przez m, v i współczynnik k. Przy tej samej energii porównaj wpływ k na v."], "explain": "Równa utrata energii potencjalnej oznacza równy przyrost całkowitej energii kinetycznej w tych warunkach. Rozkład masy wpływa jednak na to, jaka część energii przypada na ruch postępowy."},
  // maj 2025 · 2.2
  "B3:maj-2025:2.2": {"plain": "Wyprowadź wzór na przyspieszenie wydrążonego walca i sprawdź go za pomocą danych kontrolnych.", "skill": "Wyznaczam przyspieszenie toczącej się bryły na równi z równań dynamiki.", "hints": ["Rozłóż ciężar wzdłuż równi i prostopadle do niej. Ustal zwrot siły tarcia potrzebnej do zwiększenia prędkości kątowej walca.", "Zapisz ma = mg·sin β − T oraz I_{S}ε = TR, przyjmując dodatnie zwroty w dół równi i zgodnie z obrotem.", "Podstaw I_S = k_{2}mR² oraz ε = a/R. Wyeliminuj T i m, a potem wyznacz a i oblicz iloraz kontrolny."], "explain": "Składowa ciężaru rozpędza środek masy, a moment siły tarcia zwiększa prędkość kątową walca. Przyspieszenia nie są niezależne, ponieważ walec nie ślizga się po równi."},
  // maj 2026 · 3.1
  "B2:maj-2026:3.1": {"plain": "Wyznacz zależność wartości siły ciągnącej linę od danych w stanie spoczynku.", "skill": "Stosuję równowagę ciężarka i bloczka gdy siła naciągu liny działa stycznie do bloczka.", "hints": ["Zapisz równowagę sił działających na wiszący ciężarek.", "Porównaj ramiona sił naciągu po obu stronach bloczka. Lina jest styczna.", "Zapisz równość wartości przeciwnych momentów względem osi bloczka i połącz ją z równowagą ciężarka."], "explain": "Kąt liny względem poziomu nie zmienia ramienia siły stycznej do bloczka. W spoczynku oba przeciwne momenty się równoważą."},
  // maj 2026 · 3.2
  "B2:maj-2026:3.2": {"plain": "Wyprowadź wzór na zewnętrzną siłę F przy zadanym przyspieszeniu ciężarka. Następnie sprawdź wzór dla podanych wartości mas.", "skill": "Rozróżniam siły naciągu i łączę ruch ciężarka z dynamiką masywnego bloczka.", "hints": ["Rozpatrz osobno ciężarek i bloczek. Nie zakładaj jednakowego napięcia po obu stronach.", "Zapisz równanie m_{c}a = m_{c}g − F_n oraz I_{S}ε = R(F_n − F), wybierając zwrot obrotu odpowiadający opadaniu ciężarka.", "Podstaw a = g/2, ε = a/R i podany moment bezwładności. Wyznacz najpierw F_n, potem F; sprawdź znak i jednostkę."], "explain": "Nierozciągliwa lina bez poślizgu wiąże przyspieszenie ciężarka z przyspieszeniem kątowym bloczka. Różnica napięć powoduje powstanie wypadkowego momentu sił potrzebnego do rozpędzania bloczka."},
  // Informator 4 · 4.1
  "B2:informator-4:4.1": {"plain": "Ustal kierunek ruchu ciężarka m_1 po odblokowaniu kołowrotu. Uzasadnij wybór, porównując momenty sił dążących do wprawienia kołowrotu w ruch.", "skill": "Wyznaczam kierunek ruszania układu z przeciwnych momentów napędzających.", "hints": ["Zaznacz, że ciężarki usiłują obracać kołowrót w przeciwnych kierunkach.", "Rozważ hipotetyczny stan równowagi przed zwolnieniem: siły naciągu w tym stanie mają wartości ciężarów.", "Porównaj iloczyny m_{1}gR_1 i m_{2}gR_2 jako miary momentów sił dążących do wprawienia układu w ruch w przeciwnych kierunkach. Większy wskazuje kierunek ruszania; po ruszeniu napięcia nie są równe ciężarom."], "explain": "O kierunku ruszania decyduje znak różnicy momentów napędzających cały układ, a nie sama różnica mas. Bezwładność kołowrotu i ciężarków wpływa na wartość przyspieszenia, lecz nie zmienia znaku tej różnicy."},
  // Informator 4 · 4.2
  "B2:informator-4:4.2": {"plain": "Wyznacz przyspieszenie ciężarka m_1, uwzględniając oba walce i oba ciężarki.", "skill": "Rozwiązuję układ równań ruchu dla kołowrotu o dwóch promieniach.", "hints": ["Przyjmij dodatni zwrot obrotu zgodny z opadaniem ciężarka wskazanego w poprzednim podzadaniu.", "Zapisz osobno równania obu ciężarków i równanie momentów kołowrotu. Wyznacz jego I jako sumę momentów obu walców.", "Zastąp przyspieszenia liniowe wyrażeniami εR_1 i εR_2, wyeliminuj oba napięcia, a po wyznaczeniu ε pomnóż je przez promień właściwy dla m_1."], "explain": "Sztywno połączone walce mają jedno przyspieszenie kątowe, ale ze względu na różne promienie odpowiadają mu różne przyspieszenia liniowe ciężarków. Energia i bezwładność poruszających się ciężarków wpływają na dynamikę całego układu."}
});

// Dział IV: Grawitacja
Object.assign(extraCoaching, {
  // grudzień 2024 · 4.1
  "G1:grudzien-2024:4.1": {"plain":"Oceń osobno zdania o okresie, przyspieszeniu i prędkości orbitalnej.","skill":"Rozróżniam zależności opisujące okres, przyspieszenie i prędkość satelity.","hints":["Odczytaj z siatki promienie orbit. Zwróć uwagę, że oba satelity obiegają tę samą planetę.","Okres powiąż z III prawem Keplera, kierunek przyspieszenia z siłą wypadkową, a prędkość z dynamiką ruchu po okręgu.","Zapisz T_B²/T_A² = (r_B/r_A)³. W równaniu GM_{Z}m/r² = mv²/r sprawdź, co dzieje się z masą satelity i w którą stronę działa siła."],"explain":"Okres i prędkość ruchu po okręgu zależą od promienia orbity i masy centralnej. Siła grawitacji zmienia kierunek wektora prędkości, nadając satelicie przyspieszenie dośrodkowe."},
  // grudzień 2024 · 4.2
  "G1:grudzien-2024:4.2": {"plain":"Porównaj wartości sił grawitacji działających na oba satelity i wybierz właściwą zależność.","skill":"Porównuję siły grawitacji na podstawie stosunku odległości.","hints":["Sprawdź, które masy w obu przypadkach są jednakowe.","Zapisz prawo grawitacji oddzielnie dla A i B.","Podziel F_A przez F_B, skróć wspólne czynniki i podstaw odczytany z rysunku stosunek r_B/r_A do (r_B/r_A)²."],"explain":"Siła grawitacji maleje z kwadratem odległości od środka Ziemi. Przy jednakowych masach różnica sił wynika wyłącznie z różnych promieni orbit."},
  // grudzień 2024 · 4.3
  "G1:grudzien-2024:4.3": {"plain":"Wyraź pracę silników za pomocą podanych czterech wielkości. Wyodrębnij współczynnik liczbowy stojący przed GM_{Z}m/r_A.","skill":"Wyznaczam pracę dodatkowej siły z bilansu energii orbitalnej.","hints":["Rozpatrz dwa stany: ruch po początkowej i końcowej orbicie kołowej.","W każdym stanie uwzględnij zarówno energię potencjalną, jak i kinetyczną. Prędkość kołową powiąż z siłą grawitacji.","Zapisz W_{AB} = [mv_B²/2 − GM_{Z}m/r_B] − [mv_A²/2 − GM_{Z}m/r_A]. Wyeliminuj v_A i v_B za pomocą warunku ruchu po okręgu, a r_B zastąp odpowiednią wielokrotnością r_A."],"explain":"Praca silników zmienia energię mechaniczną, ponieważ siła grawitacji jest siłą zachowawczą. Podczas zmiany orbity zmieniają się oba składniki energii; nie wystarczy policzyć przyrostu energii potencjalnej."},
  // czerwiec 2026 · 6.1
  "G1:czerwiec-2026:6.1": {"plain":"Oceń zdania o sile grawitacji i warunkach panujących wewnątrz satelity.","skill":"Odróżniam osłabienie grawitacji od stanu nieważkości.","hints":["Ustal odległość satelity od środka planety w obu położeniach.","Użyj zależności F_g ∼ 1/r² i rozważ, co wskazywałaby waga w pojeździe orbitalnym.","Porównaj (R/r)² z wartością podaną w zdaniu; w drugim zdaniu rozróżnij siłę grawitacji i nacisk podpory podczas wspólnego swobodnego spadku."],"explain":"Grawitacja działa również na orbicie. Nieważkość wewnątrz małego, swobodnie spadającego pojazdu oznacza brak nacisku, a nie brak przyciągania grawitacyjnego."},
  // czerwiec 2026 · 6.2
  "G1:czerwiec-2026:6.2": {"plain":"Oblicz czas jednego pełnego obiegu satelity. Zapisz zależności i podstaw dane wyrażone w jednostkach SI.","skill":"Wyznaczam okres ruchu orbitalnego z równania dynamiki.","hints":["Określ siłę, która utrzymuje satelitę na orbicie.","Zapisz siłę dośrodkową za pomocą r i T, korzystając z v = 2πr/T.","Przekształć równanie GMm/r² = m·4π²r/T² tak, aby wyznaczyć T. Podstaw promień orbity w metrach, a nie promień planety."],"explain":"Grawitacja jest tutaj siłą dośrodkową, dlatego nie trzeba znać masy satelity. Okres zależy od rozmiaru orbity i masy ciała centralnego."},
  // czerwiec 2026 · 6.3
  "G1:czerwiec-2026:6.3": {"plain":"Wyznacz przyspieszenie grawitacyjne przy powierzchni planety i zaokrąglij wynik.","skill":"Obliczam lokalne przyspieszenie grawitacyjne na powierzchni ciała.","hints":["Zdecyduj, która z podanych odległości dotyczy powierzchni planety.","Połącz prawo grawitacji z II zasadą dynamiki dla ciała spadającego swobodnie.","Zapisz mg_P = GMm/R², skróć m i podstaw R w metrach. Zaokrąglij na końcu."],"explain":"Przy powierzchni odległość od środka planety jest równa jej promieniowi. Przyspieszenie grawitacyjne zależy od masy planety i odległości od środka, a nie od masy ciała próbnego."},
  // Informator 5 · 5.1
  "G1:informator-5:5.1": {"plain":"Wyznacz okres obiegu Wenus na podstawie skali rysunku i znanego okresu Ziemi.","skill":"Łączę pomiar względnych rozmiarów orbit z III prawem Keplera.","hints":["Ustal stosunek długości odpowiadających promieniom orbit.","Średnice mają ten sam stosunek co promienie; zastosuj III prawo Keplera dla obu planet.","Zapisz T_W²/T_Z² = (r_W/r_Z)³. Wyciągnij dodatni pierwiastek i użyj okresu Ziemi w latach."],"explain":"Pomiar na rysunku w jednej skali wystarcza do wyznaczenia stosunku promieni. Wspólna masa Słońca pozwala powiązać ten stosunek z okresami obiegu."},
  // Informator 5 · 5.2
  "G1:informator-5:5.2": {"plain":"Wyznacz prędkość orbitalną Wenus, wykorzystując prędkość Ziemi i rozmiary orbit.","skill":"Porównuję prędkości na orbitach kołowych wokół tej samej masy.","hints":["Zastanów się, jaką rolę pełni grawitacja na każdej z orbit.","Zapisz mv²/r = GM_{S}m/r² dla obu planet i wyeliminuj wspólne czynniki.","Podziel kwadrat prędkości Wenus przez kwadrat prędkości Ziemi; podstaw stosunek r_Z/r_W i wyciągnij pierwiastek przed pomnożeniem przez v_Z."],"explain":"Prędkość kołowa wynika z równości wymaganego przyspieszenia dośrodkowego i przyspieszenia grawitacyjnego. Na mniejszej orbicie wokół tej samej masy wartość prędkości jest większa."},
  // styczeń 2026 · 5
  "G1:styczen-2026:5": {"plain":"Wyprowadź wzór na przyrost prędkości podczas pracy silników. Oddziel prędkość po włączeniu silników od przyrostu i od prędkości w nieskończoności.","skill":"Łączę energię swobodnego lotu z prędkością na początkowej orbicie kołowej.","hints":["Zaznacz trzy prędkości i wybierz dwa stany, między którymi energia mechaniczna jest zachowana.","Porównaj energię tuż po wyłączeniu silników i bardzo daleko od Słońca, gdzie E_p dąży do zera.","W równaniu mv_A²/2 − GM_{S}m/r_A = mv_{∞A}²/2 zastąp GM_S/r_A przez kwadrat prędkości początkowej. Wyznacz dodatnią wartość v_A, a następnie odejmij v_{orA}."],"explain":"Zachowanie energii dotyczy odcinka lotu bez napędu, nie samego przyspieszania przez silniki. Prędkość na początkowej orbicie dostarcza informacji o parametrze GM_S/r_A, którego nie ma w żądanym wzorze."},
  // maj 2025 · 5.1
  "G2:maj-2025:5.1": {"plain":"Oceń zdania o przyspieszeniu, położeniu orbit i okresie obiegu Chirona.","skill":"Interpretuję geometrię orbity i ruch w polu centralnym.","hints":["Zlokalizuj źródło pola i porównaj minimalną odległość Chirona z promieniem orbity Ziemi.","Przyspieszenie ma zwrot siły wypadkowej; okres elipsy jest związany z jej półosią wielką.","Porównaj r_P z r_Z oraz (r_P+r_A)/2 z r_Z. Z III prawa Keplera ustal, jak zmiana półosi wpływa na okres."],"explain":"W polu Słońca przyspieszenie jest skierowane ku jego środkowi. Geometria elipsy pozwala ocenić możliwość przecięcia orbit, a jej półoś wielka decyduje o okresie obiegu."},
  // maj 2025 · 5.2
  "G2:maj-2025:5.2": {"plain":"Wybierz zależność między wartościami prędkości i uzasadniającą ją zasadę fizyczną.","skill":"Stosuję zasadę zachowania momentu pędu w skrajnych punktach elipsy.","hints":["Sprawdź kierunek siły grawitacji względem promienia wodzącego.","Ustal moment tej siły względem Słońca oraz kąt między wektorem prędkości a promieniem wodzącym w P i A.","Zapisz mv_{P}r_P = mv_{A}r_A i przekształć równanie tak, aby wyrazić v_P jako wielokrotność v_A. Wybierz wielkość, której zachowanie uzasadnia to równanie."],"explain":"Moment siły centralnej względem źródła pola jest zerowy. W skrajnych punktach elipsy moment pędu ma wartość mvr, lecz wartość pędu i energia kinetyczna mogą się zmieniać."},
  // maj 2025 · 5.3
  "G2:maj-2025:5.3": {"plain":"Oblicz okres obiegu Chirona w latach ziemskich.","skill":"Wyznaczam okres orbity eliptycznej z jej rozmiarów.","hints":["Zidentyfikuj odległości od ogniska w dwóch skrajnych punktach.","Suma tych odległości daje całą oś wielką. Potrzebujesz jej połowy.","Podstaw a_C = (r_P+r_A)/2 do T_C²/T_Z² = (a_C/a_Z)³ i rozwiąż równanie względem dodatniego T_C."],"explain":"III prawo Keplera obejmuje zarówno okręgi, jak i elipsy. Dla elipsy długością występującą w prawie jest półoś wielka, a nie chwilowa odległość od Słońca."},
  // czerwiec 2025 · 4.1
  "G2:czerwiec-2025:4.1": {"plain":"Wyznacz iloraz energii potencjalnej i kinetycznej satelity na orbicie kołowej.","skill":"Łączę dynamikę ruchu kołowego z energią w polu grawitacyjnym.","hints":["Sprawdź, gdzie przyjęto poziom zerowy energii potencjalnej.","Zapisz E_p i E_k, a kwadrat prędkości powiąż z warunkiem ruchu po okręgu.","W ilorazie (−GMm/r)/(mv²/2) podstaw v² = GM/r i skróć wspólne czynniki, zachowując znak."],"explain":"Przy przyjętym zerze w nieskończoności energia potencjalna jest ujemna. Na orbicie kołowej wartość energii kinetycznej jest ustalona przez grawitację i promień orbity."},
  // czerwiec 2025 · 4.2
  "G2:czerwiec-2025:4.2": {"plain":"Ustal, który satelita ma zadaną prędkość w punkcie P, i uzasadnij wybór. Wystarczy sprawdzić ruch jednego satelity.","skill":"Rozróżniam prędkość kołową i prędkość w perycentrum elipsy.","hints":["Wybierz orbitę. Dla okręgu wykorzystaj warunek ruchu kołowego. Dla elipsy porównaj dwa punkty skrajne.","Dla S1 zapisz F_g = mv_1²/r_P. Dla S2 zapisz bilans energii między P i A oraz v_{2P}r_P = v_{2A}r_A.","Jeśli liczysz dla S1, oblicz √(GM_Z/r_P). Jeśli liczysz dla S2, wyeliminuj v_{2A} z równań. Porównaj obliczoną prędkość w km/s z podaną wartością i zapisz wniosek."],"explain":"Na orbicie kołowej grawitacja jednoznacznie określa wartość prędkości dla danego promienia. Na elipsie prędkość zależy również od energii orbity, dlatego wspólny punkt nie oznacza równości prędkości."},
  // czerwiec 2025 · 4.3
  "G2:czerwiec-2025:4.3": {"plain":"Wyznacz iloraz okresu obiegu satelity na orbicie kołowej i okresu obiegu satelity na orbicie eliptycznej.","skill":"Porównuję okresy dla różnych kształtów orbit wokół wspólnego centrum.","hints":["Określ półoś wielką każdej orbity.","Dla okręgu jest ona promieniem, dla elipsy połową sumy odległości skrajnych.","Zapisz T_1²/T_2² = (r_P/a_2)³. Podstaw a_2 wyrażone przez r_P i wyciągnij dodatni pierwiastek."],"explain":"Ponieważ oba satelity obiegają Ziemię, stała występująca w III prawie Keplera jest dla nich taka sama. Kształt elipsy uwzględnia się przez jej półoś wielką, a nie przez dowolną chwilową odległość."},
  // maj 2026 · 5.1
  "G2:maj-2026:5.1": {"plain":"Narysuj wektor siły działającej na planetoidę w oznaczonym punkcie i opisz go.","skill":"Rysuję wektor siły grawitacyjnej w polu centralnym.","hints":["Znajdź ciało, na które działa siła, oraz ciało, które ją wywiera.","Ognisko, w którym znajduje się Słońce nie jest środkiem geometrycznym elipsy.","Poprowadź prostą przez położenie planetoidy i centrum źródła pola. Na niej umieść strzałkę zaczepioną w ciele, na które działa siła, skierowaną ku źródłu pola."],"explain":"Siła grawitacji jest przyciągająca i działa wzdłuż prostej łączącej środki ciał. Jej kierunku nie wyznacza styczna do orbity ani położenie geometrycznego środka elipsy."},
  // maj 2026 · 5.2
  "G2:maj-2026:5.2": {"plain":"Oblicz okres obiegu planetoidy w latach ziemskich.","skill":"Stosuję III prawo Keplera, odróżniając oś wielką od półosi.","hints":["Długość odcinka PA odpowiada długości osi wielkiej elipsy.","Wyznacz jego połowę i porównaj ją z promieniem orbity Ziemi.","Podstaw a_R = |PA|/2 do T_R²/T_Z² = (a_R/r_Z)³ i wyznacz T_R w latach."],"explain":"III prawo Keplera wykorzystuje półoś wielką, czyli połowę największego wymiaru elipsy. Dla okrągłej orbity odniesienia odpowiednikiem tej długości jest promień."},
  // maj 2026 · 5.3
  "G2:maj-2026:5.3": {"plain":"Wybierz wyrażenie opisujące stosunek przyspieszeń w P i A.","skill":"Porównuję przyspieszenia w polu centralnym.","hints":["Zidentyfikuj źródło przyspieszenia planetoidy.","Zastosuj II zasadę dynamiki i prawo grawitacji w obu punktach.","Zapisz iloraz (GM_S/|SP|²)/(GM_S/|SA|²) i uprość go, kontrolując kolejność licznika i mianownika."],"explain":"Przyspieszenie grawitacyjne jest odwrotnie proporcjonalne do kwadratu odległości od Słońca. Zmiana prędkości orbitalnej nie wymaga wprowadzania osobnej siły do tego porównania."},
  // maj 2026 · 5.4
  "G2:maj-2026:5.4": {"plain":"Oblicz prędkość planetoidy w aphelium, korzystając z danych o jej orbicie.","skill":"Wyznaczam prędkość w skrajnym punkcie elipsy z zachowania momentu pędu.","hints":["Ustal odległość Słońca od A, odróżniając ją od długości osi wielkiej.","W P i A prędkości są prostopadłe do promieni wodzących, a moment pędu jest zachowany.","Oblicz r_A = |PA| − r_P; przekształć mv_{P}r_P = mv_{A}r_A względem v_A. W ilorazie odległości można pozostawić wartości wyrażone w au."],"explain":"Grawitacja nie wywiera momentu względem Słońca. W punktach skrajnych iloczyn masy, odległości i wartości prędkości jest zatem taki sam."},
  // Informator 6 · 6
  "G2:informator-6:6": {"plain":"Wybierz rysunek przedstawiający rzeczywisty ruch w równych odstępach czasu i uzasadnij wybór.","skill":"Interpretuję odstępy położeń na orbicie w świetle II prawa Keplera.","hints":["Sprawdź, czy kolejne kropki oznaczają równe czasy czy równe odległości.","Rozważ zmianę energii kinetycznej przy zbliżaniu do masy centralnej lub równość pól zakreślanych w jednakowych odstępach czasu.","Wybierz układ, w którym krótkim, jednakowym odstępom czasu odpowiadają dłuższe łuki tam, gdzie ciało ma większą prędkość. Uzasadnij wybór prawem fizycznym, nie samym wyglądem rysunku."],"explain":"Równe odstępy czasu nie oznaczają równych długości łuków na elipsie. Energia i moment pędu są zachowane, lecz wartość prędkości zależy od odległości od centrum pola."},
  // Informator 7 · 7.1
  "G2:informator-7:7.1": {"plain":"Wyznacz mimośród, korzystając z prędkości w dwóch skrajnych punktach orbity.","skill":"Łączę geometrię elipsy z zasadą zachowania momentu pędu.","hints":["Zapisz e = c/a i wyraź c oraz a przez odległości skrajne.","Wykorzystaj zachowanie momentu pędu do zastąpienia stosunku odległości stosunkiem prędkości.","Podziel licznik i mianownik (r_A−r_P)/(r_A+r_P) przez r_A. Wstaw r_P/r_A = v_A/v_P i zaokrąglij dopiero wynik końcowy."],"explain":"Mimośród opisuje geometrię orbity, a moment pędu wiąże tę geometrię z prędkościami w punktach skrajnych. Dla elipsy mimośród jest nieujemny i mniejszy od jedności."},
  // Informator 7 · 7.2
  "G2:informator-7:7.2": {"plain":"Wyznacz półoś wielką orbity Eris w jednostkach astronomicznych.","skill":"Przekształcam równanie opisujące III prawo Keplera, aby wyznaczyć półoś wielką.","hints":["Wybierz orbitę odniesienia wokół Słońca o znanym okresie i półosi wielkiej.","Zapisz a_E³/a_Z³ = T_E²/T_Z².","Wyciągnij pierwiastek sześcienny z kwadratu stosunku okresów, pomnóż przez a_Z i zaokrąglij do trzech cyfr znaczących."],"explain":"III prawo Keplera ustala zależność okresu i półosi dla orbit wokół tej samej masy. Użycie orbity Ziemi pozwala uniknąć przeliczania lat na sekundy i au na metry."},
  // Informator 7 · 7.3
  "G2:informator-7:7.3": {"plain":"Wyprowadź oba podane wzory na prędkości w skrajnych punktach elipsy. Pokaż przekształcenia, a nie tylko wzór końcowy.","skill":"Eliminuję niewiadomą z równań zachowania energii i momentu pędu.","hints":["Wybierz dwie wielkości zachowane w polu centralnym podczas lotu bez napędu.","Zapisz energię mechaniczną i moment pędu oddzielnie w P i A. W skrajnych punktach prędkość jest prostopadła do promienia.","Z równania momentu pędu wyznacz jedną prędkość przez drugą. Wstaw ją do bilansu energii, rozłóż różnicę kwadratów na iloczyn i zastąp r_A+r_P przez 2a przed wyciągnięciem pierwiastka."],"explain":"Obie zasady zachowania są potrzebne, ponieważ początkowo występują dwie niewiadome prędkości. Geometria elipsy pozwala następnie zastąpić sumę odległości skrajnych półosią wielką."},
  // grudzień 2024 · 8.1
  "G3:grudzien-2024:8.1": {"plain":"Wyznacz długość wektora prędkości β i narysuj go w odpowiednim miejscu i kierunku.","skill":"Stosuję prawo Hubble’a do skalowania i rysowania wektorów prędkości recesji.","hints":["Rozdziel skalę odległości od skali prędkości.","Porównaj odległości Oα i Oβ; obie prędkości opisuje ten sam współczynnik H.","Pomnóż długość wektora α przez d_β/d_α. Wektor β zaczep w β, wzdłuż prostej Oβ, ze zwrotem oddalania."],"explain":"W przyjętym modelu prędkość recesji jest proporcjonalna do odległości. Kierunek wektora prędkości względnej wyznacza prosta łącząca obserwatora i rozpatrywaną galaktykę."},
  // grudzień 2024 · 8.2
  "G3:grudzien-2024:8.2": {"plain":"Zrekonstruuj położenie galaktyki β w wcześniejszej epoce i podaj odległość od O.","skill":"Odtwarzam położenia galaktyk przy jednorodnej zmianie skali.","hints":["Porównaj położenia α w obu epokach na tej samej siatce.","Ustal czynnik zmiany odległości między wcześniejszą a obecną epoką.","Pomnóż dzisiejszą długość odcinka Oβ przez d_α(t_p)/d_α(dzisiaj). Zachowaj kierunek od O do β i zaznacz otrzymany punkt."],"explain":"W wyniku jednorodnego rozszerzania się Wszechświata odległości między wszystkimi współporuszającymi się galaktykami zwiększają się w tym samym stosunku. W tym modelu kierunki odcinków między galaktykami pozostają niezmienione."},
  // Informator 8 · 8.1
  "G3:informator-8:8.1": {"plain":"Oblicz iloraz prędkości względnych dla dwóch wskazanych par galaktyk.","skill":"Stosuję prawo Hubble’a niezależnie od wyboru galaktyki odniesienia.","hints":["Odczytaj odległości dla obu par, zwracając uwagę na kolejność symboli.","Dla każdej pary zapisz v = Hd w tej samej epoce.","Podziel H·d_{αβ} przez H·d_{βγ}. Po skróceniu H podstaw odległości odczytane w tych samych jednostkach."],"explain":"Przy jednorodnej ekspansji prawo Hubble’a opisuje prędkość względną dowolnej pary współporuszających się galaktyk. Nie potrzeba znać liczbowej wartości H do obliczenia stosunku prędkości."},
  // Informator 8 · 8.2
  "G3:informator-8:8.2": {"plain":"Wybierz rysunek przedstawiający możliwy układ galaktyk po długim czasie.","skill":"Rozpoznaję skutki jednorodnej ekspansji na diagramach położeń.","hints":["Porównaj kształt i względne rozmiary trójkąta galaktyk w każdym wariancie.","Sprawdź, czy wszystkie odległości wzrosły i czy stosunki długości oraz kąty pozostały takie same.","Dla każdego wariantu porównaj współczynniki wzrostu odległości αβ i βγ oraz kierunek względnego położenia. Odrzuć te, w których czynniki są różne lub zmienił się kształt."],"explain":"W tym modelu jednorodna ekspansja zachowuje proporcje i kąty między względnymi położeniami galaktyk. Zmienia skalę odległości, a nie kształt układu."},
  // Informator 9 · 9.1
  "G3:informator-9:9.1": {"plain":"Porównaj odpowiadające sobie linie widmowe i uzasadnij kierunek ruchu źródła.","skill":"Interpretuję zmianę długości fali i częstotliwości w efekcie Dopplera.","hints":["Dobierz tę samą linię w widmie źródła i widmie odebranym.","Ustal, czy długość fali wzrosła, czy zmalała; użyj zależności c = λf.","Porównaj otrzymaną zależność między f a f_Z z dwoma podanymi wzorami Dopplera i wybierz odpowiadający jej kierunek ruchu."],"explain":"Prędkość światła w próżni pozostaje stała, więc dłuższej fali odpowiada mniejsza częstotliwość. Podane wzory Dopplera pozwalają rozpoznać, czy źródło oddala się od obserwatora, czy się do niego zbliża wzdłuż kierunku obserwacji."},
  // Informator 9 · 9.2
  "G3:informator-9:9.2": {"plain":"Oblicz prędkość źródła z jednej pary odpowiadających sobie linii, używając dokładnej zależności podanej w zadaniu.","skill":"Przekształcam relatywistyczny wzór Dopplera do postaci umożliwiającej obliczenie prędkości.","hints":["Wybierz wzór opisujący oddalanie się źródła i zastąp częstotliwości długościami fal.","Wprowadź β = v/c. Podnieś do kwadratu równanie λ/λ_Z = √((1+β)/(1−β)).","Pomnóż obie strony przez λ_Z²(1−β), zbierz wyrazy zawierające β po jednej stronie, a następnie pomnóż wyznaczone β przez c w m/s."],"explain":"Stosunek długości fal jest odwrotnością stosunku częstotliwości. Dokładna zależność jest nieliniowa; przybliżenie dla v znacznie mniejszej od c nie jest tutaj wymaganym przybliżeniem."},
  // Informator 9 · 9.3
  "G3:informator-9:9.3": {"plain":"Wyznacz odległość innego źródła z podanej prędkości oddalania i stałej Hubble’a.","skill":"Przekształcam prawo Hubble’a z zachowaniem zgodności jednostek.","hints":["Użyj prędkości drugiego źródła podanej w tym podzadaniu.","W prawie Hubble’a v = Hd szukaną wielkością jest odległość.","Podziel prędkość w km/s przez H w km/(s·Mpc). Sprawdź, jaka jednostka pozostaje, i zaokrąglij do dwóch cyfr znaczących."],"explain":"Prawo Hubble’a wiąże prędkość recesji z odległością w uproszczonym modelu ekspansji. Jeżeli jednostki prędkości i H są zgodne, wynik dzielenia ma jednostkę Mpc."}
});

// Dział V: Drgania
Object.assign(extraCoaching, {
  // maj 2024 · 3.1
  "D1:maj-2024:3.1": {"plain":"Oceń trzy stwierdzenia, korzystając z wykresu prędkości. Rozróżnij wartość prędkości, przyspieszenie i energię kinetyczną.","skill":"Rozpoznaję stan oscylatora na podstawie wykresu prędkości.","hints":["Zwróć uwagę na miejsca zerowe i ekstrema funkcji przedstawionej na wykresie.","Przyspieszenie wyznaczasz na podstawie nachylenia stycznej do wykresu v_y(t), a nie wartości odczytanej z osi pionowej. Energia kinetyczna zależy od kwadratu prędkości.","Porównaj nachylenia stycznych w chwilach 0,2 s, 0,4 s i 0,5 s oraz kwadraty współrzędnych prędkości w chwilach 0,1 s i 0,3 s."],"explain":"W ruchu harmonicznym przejście przez równowagę i chwilowe zatrzymanie w skrajnym położeniu to różne stany. Siła wypadkowa wynika z przyspieszenia, a energia kinetyczna nie zależy od zwrotu ruchu."},
  // maj 2024 · 3.2
  "D1:maj-2024:3.2": {"plain":"Narysuj dwa wektory sił działających na ciężarek w punkcie P. Porównaj ich wartości.","skill":"Rysuję wektory sił i porównuję ich wartości w pionowym oscylatorze.","hints":["Rozpatrz każdą siłę osobno. Co wyznacza jej zwrot?","Porównaj długość sprężyny w punkcie P z jej długością w równowadze. Czy zmiana położenia wpływa na ciężar?","W równowadze F_s = F_g. Z prawa Hooke'a ustal zmianę F_s, a następnie narysuj obie strzałki zaczepione w P, dobierając ich długości proporcjonalnie do wartości."],"explain":"Ciężar jest stały w jednorodnym polu grawitacyjnym, natomiast siła sprężystości zależy od odkształcenia. Długości wektorów powinny odzwierciedlać relację wartości sił, a zwroty — kierunki oddziaływań."},
  // maj 2024 · 3.3
  "D1:maj-2024:3.3": {"plain":"Oblicz wartość siły sprężystości w najniższym położeniu. Użyj danych z wykresu i uwzględnij obie działające siły.","skill":"Łączę parametry ruchu harmonicznego z II zasadą dynamiki.","hints":["Znajdź okres oraz maksymalną wartość prędkości na wykresie.","Połącz v_max = ωA i a_max = ω²A, eliminując amplitudę. Ustal zwrot przyspieszenia w najniższym położeniu.","Dla osi zwróconej w górę zapisz m·a_max = F_s − mg. Wyznacz F_s, użyj ω = 2π/T i masy w kilogramach."],"explain":"W najniższym położeniu przyspieszenie ma największą wartość i jest skierowane ku równowadze. Iloczyn masy i przyspieszenia określa siłę wypadkową, nie samą siłę sprężystości."},
  // czerwiec 2024 · 3.1
  "D1:czerwiec-2024:3.1": {"plain":"Oceń, jak w podanym przedziale zmieniają się wartość prędkości, odległość od równowagi i wartość siły wypadkowej.","skill":"Wnioskuję o zmianach ruchu i siły z wykresu przyspieszenia.","hints":["Odczytaj wartość bezwzględną przyspieszenia na początku i na końcu przedziału.","W ruchu harmonicznym a_x = −ω²x. Z tej zależności wywnioskuj, jak zmienia się |x|.","Położenie względem równowagi określa etap ruchu; porównaj energię kinetyczną w kolejnych położeniach oraz zastosuj F_w = m|a_x|."],"explain":"Przy stałych parametrach oscylatora wartość przyspieszenia jest proporcjonalna do odległości od równowagi. Gdy układ bez strat oddala się od równowagi, energia kinetyczna maleje na rzecz energii potencjalnej."},
  // czerwiec 2024 · 3.2
  "D1:czerwiec-2024:3.2": {"plain":"Z wykresu wyznacz maksymalną wartość siły wypadkowej i liczbę pełnych drgań przypadających na sekundę.","skill":"Odczytuję amplitudę przyspieszenia i okres oraz wyznaczam siłę i częstotliwość.","hints":["Znajdź największą wartość |a_x| i dwa kolejne maksima o tym samym znaku.","Skorzystaj z masy ciała oraz różnicy między chwilami wystąpienia obu maksimów.","Zastosuj F_max = m·a_max i f = 1/T, gdzie T jest odczytanym odstępem czasu."],"explain":"Masa jest stała, więc największej wartości przyspieszenia odpowiada największa wartość siły. Pełny okres łączy dwa identyczne stany fazowe, a częstotliwość jest jego odwrotnością."},
  // czerwiec 2024 · 3.3
  "D1:czerwiec-2024:3.3": {"plain":"Oblicz wartość prędkości w podanej chwili. Najpierw ustal, w jakim położeniu jest wtedy ciało.","skill":"Wyznaczam wartość prędkości z parametrów wykresu przyspieszenia.","hints":["Odczytaj a_x w chwili 0,8 s i ustal odpowiadające mu wychylenie.","Odczytaj T i a_max. Ustal, czy poszukiwana wartość prędkości jest ekstremalna.","Z zależności a_max = ω²A i v_max = ωA usuń A. Wstaw ω = 2π/T."],"explain":"W ruchu harmonicznym przyspieszenie i wychylenie są proporcjonalne, ale mają przeciwne zwroty. Zależności amplitud prędkości i przyspieszenia pozwalają wyeliminować nieznaną amplitudę wychylenia."},
  // czerwiec 2025 · 5.1
  "D2:czerwiec-2025:5.1": {"plain":"Narysuj trzy wykresy współrzędnych sił w zależności od położenia. Ustal znak każdej współrzędnej zgodnie z osią x.","skill":"Konstruuję wykresy sił z prawa Hooke'a, warunku równowagi i sumowania współrzędnych.","hints":["Odróżnij położenie, w którym sprężyna ma długość swobodną, od położenia równowagi.","W równowadze siły mają równe wartości. To pozwala obliczyć k z wydłużenia sprężyny, a nie z dowolnej współrzędnej x.","Dla dowolnego x zapisz F_{s x} = k(0,10 m − x) i F_{c x} = −F_c, używając x w metrach. Dodaj współrzędne sił i narysuj trzy odcinki na zadanym przedziale."],"explain":"Współrzędna siły sprężystości zmienia się liniowo, a współrzędna ciężaru jest stała. Punkt przecięcia wykresu siły wypadkowej z osią położeń odpowiada równowadze."},
  // czerwiec 2025 · 5.2
  "D2:czerwiec-2025:5.2": {"plain":"Oblicz okres drgań klocka, wykorzystując dane o jego położeniu równowagi.","skill":"Eliminuję nieznane parametry oscylatora za pomocą warunku równowagi.","hints":["Zapisz wzór na okres drgań ciężarka na sprężynie.","W położeniu równowagi ciężar ma tę samą wartość co siła sprężystości. Ustal wtedy wydłużenie względem długości swobodnej.","Z mg = kΔl_0 wyznacz m/k i podstaw do T = 2π√(m/k). Przelicz wydłużenie na metry."],"explain":"Okres zależy od ilorazu masy i współczynnika sprężystości. W tym zadaniu ten iloraz można uzyskać z równowagi statycznej, bez wyznaczania osobno masy i k."},
  // czerwiec 2023 · 4.1
  "D2:czerwiec-2023:4.1": {"plain":"Ustal, ile pełnych drgań wykonano podczas pomiaru. Zapisz obliczenie uzasadniające odpowiedź.","skill":"Łączę całkowity czas pomiaru z okresem i liczbą cykli.","hints":["Okres to czas jednego pełnego cyklu.","Całkowity czas pomiaru jest iloczynem liczby pełnych cykli i okresu.","Przekształć t_n = nT względem n i podstaw zmierzone czasy w tych samych jednostkach."],"explain":"Jeżeli okres jest stały, każdy pełny cykl zwiększa czas pomiaru o tę samą wartość. Liczba cykli jest bezwymiarowa."},
  // czerwiec 2023 · 4.2
  "D2:czerwiec-2023:4.2": {"plain":"Wyznacz g z dwóch pomiarów: wydłużenia nieruchomej sprężyny pod obciążeniem i okresu jej drgań.","skill":"Łączę pomiar statyczny i dynamiczny w celu wyznaczenia przyspieszenia ziemskiego.","hints":["Zapisz warunek równowagi nieruchomego ciężarka i wzór na okres.","W obu zależnościach występuje iloraz k/m. Wyraź go osobno z każdej z nich.","Przyrównaj k/m = g/x do k/m = (2π/T)², wyznacz g i podstaw wydłużenie w metrach."],"explain":"Wydłużenie statyczne zawiera informację o ciężarze i sztywności, a okres o masie i sztywności. Po połączeniu obu pomiarów masa i współczynnik sprężystości nie muszą być znane."},
  // czerwiec 2026 · 3.1
  "D3:czerwiec-2026:3.1": {"plain":"Oceń dwa stwierdzenia o siłach sprężystości i prędkości względnej w chwili największego ściśnięcia sprężyny.","skill":"Analizuję oddziaływania za pośrednictwem lekkiej sprężyny i ruch względny dwóch ciał.","hints":["Rozpatrz siły działające na oba końce sprężyny oraz zmianę odległości między klockami.","Przy pomijalnej masie sprężyny siły działające na jej końce równoważą się. Analizując ruch względny, uwzględnij różnicę współrzędnych prędkości.","Użyj III zasady dynamiki dla każdego kontaktu klocek–sprężyna. Ustal, jaka jest chwilowa szybkość zmiany długości sprężyny w chwili osiągnięcia przez nią wartości ekstremalnej."],"explain":"Równe wartości sił na końcach lekkiej sprężyny wynikają z modelu jej pomijalnej masy i zasad dynamiki. Ekstremum długości sprężyny w płynnym ruchu oznacza chwilowe ustanie zmiany odległości, a nie koniecznie spoczynek względem stołu."},
  // czerwiec 2026 · 3.2
  "D3:czerwiec-2026:3.2": {"plain":"Wyprowadź wzór na maksymalne ściśnięcie wyłącznie w funkcji k, m i v_1. Zapisz równania; dane liczbowe wykorzystaj dopiero do kontroli wzoru.","skill":"Łączę zasady zachowania pędu i energii mechanicznej dla układu dwóch ciał ze sprężyną.","hints":["Porównaj stan przed kontaktem i stan największego ściśnięcia. Które ciała poruszają się w każdym z nich?","Z zachowania pędu wyznacz wspólną prędkość w stanie ściśnięcia; przyjmij dodatni zwrot zgodny z v_1.","Zapisz mv_1²/2 = 2m·v_2²/2 + kΔx_max²/2. Podstaw v_2 wyznaczone z pędu, przenieś energię kinetyczną na lewą stronę i wyciągnij dodatni pierwiastek."],"explain":"Siły wewnętrzne zmieniają pędy poszczególnych ciał, ale nie pęd całego izolowanego układu wzdłuż osi ruchu. Energia kinetyczna w trakcie kontaktu częściowo przechodzi w energię sprężystości, przy zachowaniu energii mechanicznej układu."}
});

// Dział VII: Elektrostatyka
Object.assign(extraCoaching, {
  // maj 2026 · 7.1
  "E1:maj-2026:7.1": {"plain":"Wybierz rysunek przedstawiający wypadkową siłę działającą na Q_3. Uwzględnij oba pozostałe ładunki.","skill":"Wyznaczam kierunek i zwrot wypadkowej siły elektrycznej.","hints":["Rozpatrz osobno oddziaływanie każdego z dwóch źródeł z Q_3.","Ustal, która para ładunków się przyciąga, a która odpycha. Porównaj odległości od Q_3.","Siła wywierana przez ładunek oddalony o długość przekątnej ma połowę wartości siły wywieranej przez ładunek oddalony o długość boku. Dodaj wektory w tej proporcji."],"explain":"Prawo Coulomba określa wartość każdego oddziaływania, a znak ładunków — jego zwrot. Wypadkowa jest sumą wektorową, więc jej zwrot zależy od obu kierunków i względnych wartości sił."},
  // maj 2026 · 7.2
  "E1:maj-2026:7.2": {"plain":"Wyprowadź wzór na wartość natężenia w P w zależności od k, Q i a. W polu liczbowym wpisz jedynie wartość współczynnika występującego we wzorze.","skill":"Wyznaczam wypadkowe natężenie pola wytwarzanego przez kilka ładunków punktowych.","hints":["Narysuj w punkcie P wektory natężenia pola wytwarzanego przez każde ze źródeł.","Dwa źródła leżą w odległości a, a trzecie w odległości a√2. Zastosuj prawo odwrotnego kwadratu odległości.","Najpierw dodaj dwa prostopadłe wektory o równych wartościach; następnie porównaj zwrot ich sumy ze zwrotem trzeciego wektora. Wyłącz wspólny czynnik kQ/a²."],"explain":"Każdy ładunek wytwarza w P własne pole. Natężenie wypadkowe uwzględnia zarówno wartości, jak i zwroty poszczególnych wektorów."},
  // maj 2024 · 6
  "E1:maj-2024:6": {"plain":"Narysuj w S wektor wypadkowego natężenia i wyprowadź wzór na jego wartość. W polu kontrolnym wpisz wartość współczynnika przy kq/a².","skill":"Rozpoznaję symetrię układu ładunków i wyznaczam wypadkowe pole.","hints":["Porównaj odległości wszystkich źródeł od S oraz wartości i znaki ich ładunków.","Dwa równe ładunki leżą na przeciwległych końcach jednej przekątnej. Sprawdź zwroty ich wektorów w S.","Dla pola wytwarzanego przez pozostały ładunek, użyj odległości równej połowie przekątnej i ustal zwrot wynikający ze znaku źródła."],"explain":"Równe wektory o przeciwnych zwrotach dają wektor zerowy. Wartość pozostałego natężenia zależy od rzeczywistej odległości między źródłem i punktem obserwacji."},
  // Informator 15 · 15.1
  "E2:informator-15:15.1": {"plain":"Określ rozmieszczenie ładunków w obojętnym klocku oraz rodzaj jego oddziaływania z kulką.","skill":"Przewiduję skutki indukcji elektrostatycznej w obojętnym przewodniku.","hints":["Przypomnij sobie, które składniki materii mogą swobodnie zmieniać położenie w metalu.","Ustal zwrot siły wywieranej na te składniki przez dodatnio naładowaną kulkę. Całkowity ładunek klocka pozostaje stały.","Porównaj odległości kulki od obszarów z nadmiarem i niedoborem elektronów oraz wynikające z nich wartości oddziaływań."],"explain":"W izolowanym przewodniku indukcja zmienia rozkład ładunku, a nie jego sumę. Oddziaływanie z zewnętrzną kulką zależy od całego rozkładu ładunku i odległości od poszczególnych obszarów."},
  // Informator 15 · 15.2
  "E2:informator-15:15.2": {"plain":"Ustal znak całkowitego ładunku klocka w D2 i uzasadnij go, uwzględniając indukcję oraz oddziaływania elektryczne.","skill":"Wnioskuję o znaku ładunku przewodnika na podstawie równowagi oddziaływań.","hints":["Brak wypadkowego oddziaływania nie oznacza, że nie ma żadnych ładunków.","Porównaj D2 z D1. Zastanów się, jak indukcja wpływa na oddziaływanie obojętnego przewodnika.","Aby wypadkowa siła na dodatnią kulkę zniknęła, oddziaływanie odpychające musi równoważyć przyciągające. Ustal, jaki nadmiar ładunku może to zapewnić."],"explain":"W przewodniku następuje zmiana rozkładu ładunków. Zanik siły wypadkowej może wynikać z równoważenia się oddziaływań przyciągających i odpychających, a nie z zaniku pola w całym otoczeniu."},
  // czerwiec 2025 · 9.1
  "E3:czerwiec-2025:9.1": {"plain":"Skonstruuj w punkcie B wektor p_B z właściwym kierunkiem, zwrotem i długością. Odczytaj jego wartość w jednostkach kratki.","skill":"Dodaję wektor zmiany pędu do pędu początkowego.","hints":["Wyznacz zwrot siły elektrycznej działającej na proton na podstawie znaku jego ładunku.","Zmiana pędu ma zwrot stałej siły wypadkowej. Narysuj ją w skali kratek zgodnej z poleceniem.","Przesuń równolegle wektor p_A tak, aby jego początek znalazł się w punkcie B i dodaj wektor zmiany pędu metodą trójkąta lub równoległoboku. Zwróć uwagę na pionowe składowe."],"explain":"II zasada dynamiki wiąże zmianę pędu z siłą i czasem jej działania. Pęd końcowy otrzymuje się przez dodawanie wektorów, nie przez dodawanie samych ich długości."},
  // czerwiec 2025 · 9.2
  "E3:czerwiec-2025:9.2": {"plain":"Oblicz natężenie pola na podstawie zmiany pędu protonu i czasu jego ruchu w polu.","skill":"Łączę zmianę pędu z siłą elektryczną i natężeniem pola.","hints":["Najpierw wyznacz pęd początkowy z masy i prędkości.","Zmiana wartości pędu nie jest tym samym co wartość wektora zmiany pędu. Użyj podanej wartości Δp_{AB} jako części p_A.","Połącz Δp_{AB} = F·Δt oraz F = eE; wyznacz E i przelicz mikrosekundy na sekundy."],"explain":"W jednorodnym polu siła działająca na proton jest stała. Wartość wektora zmiany pędu jest równa iloczynowi wartości tej siły i czasu jej działania."},
  // czerwiec 2024 · 8.1
  "E3:czerwiec-2024:8.1": {"plain":"Określ, jak zmienia się wartość przyspieszenia poruszającej się kulki, i wybierz uzasadnienie odnoszące się do siły.","skill":"Wnioskuję o zmianie przyspieszenia na podstawie zależności siły od odległości.","hints":["Sprawdź, czy odległość kulek podczas ruchu rośnie, czy maleje.","Ustal na podstawie wykresu albo prawa Coulomba, jak zmienia się wtedy wartość siły.","Masa kulki jest stała. Zastosuj II zasadę dynamiki w postaci a = F/m do porównania kolejnych położeń."],"explain":"Jeżeli masa jest stała, wartość przyspieszenia jest proporcjonalna do wartości siły wypadkowej. W polu niejednorodnym siła elektryczna zależy od położenia."},
  // czerwiec 2024 · 8.2
  "E3:czerwiec-2024:8.2": {"plain":"Wyznacz pracę siły elektrycznej podczas ruchu od A do B, a następnie szybkość kulki w B. Zapisz rachunek i jednostki.","skill":"Wyznaczam zmianę energii kinetycznej z pracy zmiennej siły elektrycznej.","hints":["Ustal, czy siła ma zwrot zgodny z przemieszczeniem i jaką energię kinetyczną kulka miała na początku.","Wyznacz pole pod krzywą F(r) w przedziale między podanymi odległościami. Możesz też skorzystać ze zmiany energii potencjalnej ładunków różnoimiennych.","Dla drugiej metody użyj E_p = −k|Q_1·Q_2|/r i F = k|Q_1·Q_2|/r², aby powiązać energię potencjalną z danymi z wykresu. Wstaw pracę do ΔE_k = W i wyznacz szybkość."],"explain":"Praca siły wypadkowej jest równa zmianie energii kinetycznej. W elektrostatyce tę samą pracę można obliczyć z ubytku energii potencjalnej, dlatego zmienność siły nie wymaga stosowania wzoru dla stałego przyspieszenia."}
});
