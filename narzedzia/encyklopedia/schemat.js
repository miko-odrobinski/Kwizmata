// Schemat haseł Encyklopedii (Q12a). Jedno źródło prawdy dla walidatora i generatora.
//
// Plik hasla/<temat>.json:
//   { "temat": "<temat>", "hasla": [ Haslo, ... ] }
//
// Haslo:
//   id                 "<temat>.<nazwa>" – stabilny, nie zmienia się po publikacji
//   tytul              tekst bez znaczników (tytuł globalny)
//   tytulyKlasowe      (opc.) { "<klasa>": tytuł } – tytuł dla klasy z `klasy`; brak wariantu = tytuł globalny
//   temat              jeden z TEMATY, zgodny z nazwą pliku i z prefiksem id
//   typ                jeden z TYPY
//   klasy              niepusta lista klas 4–8 (rosnąco, bez powtórzeń)
//   zagadnienia        niepusta lista id zagadnień z program.json
//   wymaganiaPodstawy  (opc.) kody wymagań z program.json, zawarte w powiązanych zagadnieniach
//   synonimy           (opc.) alternatywne nazwy do wyszukiwania (we wszystkich klasach hasła)
//   synonimyKlasowe    (opc.) { "<klasa>": [synonimy] } – synonimy działające tylko w wyszukiwaniu w tej klasie (klasa z `klasy`)
//   streszczenie       (opc.) { "<klasa>": tekst } – wariant krótkiego opisu dla klasy z `klasy`
//   bloki              niepusta lista Blok
//   wzory              (opc.) lista Wzor
//   kroki              (opc.) lista Krok – ogólny schemat rozwiązania
//   przyklady          (opc.) lista Przyklad
//   grafiki            (opc.) lista Grafika – lokalne rysunki SVG (Q12g)
//   typoweBledy        (opc.) lista Blad
//   prerekwizyty       (opc.) id haseł, które trzeba znać wcześniej (graf bez cykli)
//   powiazane          (opc.) id haseł pokrewnych
//
// Grafika (Q12g): { id, plik, opis, podpis?, klasy? }
//   plik    ścieżka względna do public/data/encyklopedia/grafiki/ (małe litery, cyfry, myślniki, „/” jako separator,
//           rozszerzenie .svg), np. „liczby/os-liczbowa.svg”; plik musi istnieć i przejść kontrolę SVG (grafiki.js)
//   opis    wymagany tekst alternatywny (zwykły tekst, bez znaczników, $ i HTML)
//   podpis  (opc.) podpis pod rysunkiem (tekst ze wzorami $…$)
//
// Warianty dla klas IV–VIII: każdy element listy (Blok, Wzor, Krok, Przyklad, Blad) może mieć
// pole `klasy` – podzbiór klas hasła. Brak pola oznacza „wszystkie klasy hasła”.
//
// Znaczniki matematyczne: w tekstach $...$ zawiera zapis w podzbiorze TeX-a (FORMAT_MATEMATYCZNY),
// dosłowny znak dolara to \$. W Wzor.zapis cały tekst jest zapisem matematycznym (bez $).
// HTML jest zabroniony (znaki < i >).

export const WERSJA_SCHEMATU = 1;
export const KLASY = [4, 5, 6, 7, 8];
export const TEMATY = ['liczby', 'podzielnosc', 'ulamki', 'miary', 'calkowite', 'procenty', 'algebra',
  'rownania', 'proporcje', 'potegi-pierwiastki', 'geometria', 'bryly', 'uklad', 'dane', 'praktyczne'];
export const TYPY = ['pojecie', 'wzor', 'metoda', 'twierdzenie', 'zestawienie'];
export const RODZAJE_BLOKU = ['tekst', 'definicja', 'uwaga', 'wskazowka'];

export const RE_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*\.[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const RE_ID_LOKALNE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Dozwolone polecenia TeX-a i liczba obowiązkowych argumentów w klamrach.
export const POLECENIA_TEX = {
  frac: 2, sqrt: 1, text: 1, cdot: 0, times: 0, div: 0, pi: 0, le: 0, ge: 0, ne: 0, approx: 0,
  circ: 0, pm: 0, left: 0, right: 0, quad: 0, ldots: 0, mid: 0, angle: 0, triangle: 0, parallel: 0,
  perp: 0, cup: 0, cap: 0, in: 0, notin: 0, subset: 0, Rightarrow: 0, rightarrow: 0, cdots: 0,
  overline: 1, sum: 0, bar: 1, lt: 0, gt: 0,
};

// Jedyny format wejściowy wzorów: ograniczony TeX (bez HTML, bez MathML, bez zewnętrznych bibliotek).
// Walidator i renderer Q12b (lokalny, bez obowiązkowego CDN) korzystają z tej samej specyfikacji.
//  - polecenia: POLECENIA_TEX (nazwa → liczba obowiązkowych argumentów w { }); \left/\right z ogranicznikiem;
//  - symbole ze znakiem \: znaki z `symbole` (np. \% \{ \} \, \;); ^ i _ z jednym argumentem; grupy { };
//  - \sqrt przyjmuje opcjonalny stopień w [ ] z listy `stopnieNiestandardowe` (\sqrt[3]{x} – pierwiastek sześcienny);
//  - poza zapisem: $…$ w tekście, dosłowny dolar jako \$; znaki < i > zabronione (użyj \lt i \gt).
export const FORMAT_MATEMATYCZNY = Object.freeze({
  nazwa: 'tex-ograniczony',
  wersja: 1,
  polecenia: POLECENIA_TEX,
  symbole: Object.freeze(['%', '{', '}', ',', ';', '!', '$', '_', ' ']),
  ogranicznikiLeftRight: Object.freeze(['(', ')', '[', ']', '|', '.', '/']),
  stopnieNiestandardowe: Object.freeze(['3']),
});

// Grafiki SVG (Q12g). Katalog jest względem public/data/encyklopedia/; adres w przeglądarce: data/encyklopedia/grafiki/<plik>.
export const KATALOG_GRAFIK = 'grafiki';
export const RE_SCIEZKA_GRAFIKI = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*\.svg$/;
export const LIMITY_GRAFIK = Object.freeze({ bajty: 102400, najwiecejNaHaslo: 8, opisMin: 10, opisMax: 600, wymiarMax: 2000 });

export const POLA_HASLA = {
  wymagane: ['id', 'tytul', 'temat', 'typ', 'klasy', 'zagadnienia', 'bloki'],
  opcjonalne: ['tytulyKlasowe', 'wymaganiaPodstawy', 'synonimy', 'synonimyKlasowe', 'streszczenie', 'wzory', 'kroki', 'przyklady',
    'typoweBledy', 'grafiki', 'prerekwizyty', 'powiazane'],
};
