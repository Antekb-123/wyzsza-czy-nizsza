import { Fragment } from 'react'
import { CENA, GRY_DZIENNIE, ileGier } from '../gra/sprzedaz'
import { Naglowek } from './Naglowek'

// SZKICE. Miejsca w [nawiasach kwadratowych] uzupełnia i sprawdza właściciel gry, najlepiej z prawnikiem.
// Dopóki są w tekście, na górze strony jest ostrzeżenie. Adresy: ?strona=regulamin i ?strona=prywatnosc
export type Dokument = 'regulamin' | 'prywatnosc'
type Tresc = { tytul: string; punkty: [naglowek: string, akapity: string[]][] }

const DOKUMENTY: Record<Dokument, Tresc> = {
  regulamin: {
    tytul: 'Regulamin',
    punkty: [
      [
        '1. Kto prowadzi grę',
        [
          'Grę „Wyższa czy niższa” prowadzi [imię i nazwisko albo nazwa firmy], [adres do kontaktu], e-mail: [adres e-mail].',
          'Regulamin obowiązuje od [data].',
        ],
      ],
      [
        '2. Czego potrzebujesz',
        ['Wystarczy aktualna przeglądarka z włączonym JavaScriptem i internet. Konto nie jest potrzebne.', 'Nie wolno używać gry do działań niezgodnych z prawem ani zakłócać jej działania.'],
      ],
      [
        '3. Wersja darmowa',
        [`Za darmo dostajesz codzienny Wyścig dnia, ${ileGier(GRY_DZIENNIE)} dziennie w trybach Gra bez końca i Na czas oraz wybrane paczki aut. W tej wersji mogą pojawiać się reklamy.`],
      ],
      [
        '4. Wersja Bez limitu',
        [
          `Wersja Bez limitu kosztuje ${CENA} [potwierdź cenę i czy zawiera podatek]. Płacisz raz, to nie jest subskrypcja.`,
          'Zdejmuje dzienny limit gier i reklamy oraz otwiera wszystkie paczki i całe archiwum. Dostęp trwa [jak długo, np. dopóki gra jest prowadzona].',
          'Sprzedaż i płatność obsługuje [nazwa operatora płatności]. [Sprawdź: jeśli operator działa jako merchant of record, to on jest sprzedawcą i wystawia rachunek.]',
        ],
      ],
      [
        '5. Kod licencyjny',
        [
          'Po zakupie dostajesz kod. Wpisujesz go raz na każdym swoim urządzeniu, a gra zapamiętuje go w przeglądarce.',
          'Kod jest dla Ciebie i nie wolno go odsprzedawać ani publikować. [Ustal, na ilu urządzeniach może działać.] Jeśli go zgubisz, napisz na [adres e-mail].',
        ],
      ],
      [
        '6. Odstąpienie od umowy',
        [
          'Konsument może co do zasady odstąpić od umowy zawartej przez internet w ciągu 14 dni bez podania przyczyny.',
          '[Do sprawdzenia: przy treściach cyfrowych to prawo może wygasnąć po ich dostarczeniu, ale tylko gdy kupujący wcześniej wyraźnie się na to zgodził i dostał potwierdzenie. Zdecyduj, czy zbierasz taką zgodę, czy po prostu zwracasz pieniądze przez 14 dni.]',
        ],
      ],
      [
        '7. Reklamacje',
        [
          'Jeśli coś nie działa, napisz na [adres e-mail]. Opisz problem i podaj urządzenie oraz przeglądarkę. Odpowiemy w ciągu 14 dni.',
          'Ten regulamin nie ogranicza praw, które konsument ma z mocy ustawy. [Dopisz informację o pozasądowym rozwiązywaniu sporów.]',
        ],
      ],
      [
        '8. Dane aut i zdjęcia',
        [
          'Dane aut służą do zabawy i mogą zawierać błędy. Nie kieruj się nimi przy zakupie auta.',
          'Nazwy marek i modeli należą do ich właścicieli, a gra nie jest z nimi związana. Autorów i licencje zdjęć znajdziesz w Profilu, w części „Źródła zdjęć”.',
        ],
      ],
      ['9. Zmiany', ['Regulamin może się zmienić, np. gdy dojdą nowe funkcje. Zmiany nie odbiorą Ci tego, co już zostało kupione. [Opisz, jak poinformujesz o zmianach.]']],
    ],
  },
  prywatnosc: {
    tytul: 'Prywatność',
    punkty: [
      ['1. Kto odpowiada za dane', ['Administratorem danych jest [imię i nazwisko albo nazwa firmy], [adres do kontaktu], e-mail: [adres e-mail].']],
      [
        '2. Co zapisuje gra',
        [
          'Gra zapisuje w Twojej przeglądarce wyniki, rekordy, serię dni, garaż, osiągnięcia, ustawienia, dzienny limit gier, decyzję o cookies i kod licencyjny. Tych zapisów nie wysyła na żaden serwer.',
          'Postępy możesz skasować w Profilu. Kod i ustawienia znikną, gdy wyczyścisz dane strony w przeglądarce.',
          'Plik z postępami powstaje na Twoim urządzeniu i tylko Ty decydujesz, komu go dasz.',
        ],
      ],
      [
        '3. Hosting',
        ['Strona gry działa na GitHub Pages. Firma GitHub może zapisywać adres IP osób, które ją otwierają, ze względów bezpieczeństwa. [Dodaj link do polityki prywatności GitHuba i sprawdź podstawę prawną.]'],
      ],
      [
        '4. Zakup',
        [
          'Dane do płatności podajesz tylko operatorowi: [nazwa operatora i link do jego polityki prywatności]. Gra nie widzi numeru karty ani kodu BLIK.',
          'Od operatora dostajemy [lista danych, np. e-mail i numer zamówienia], żeby wysłać kod i obsłużyć reklamacje. Przechowujemy je przez [okres].',
        ],
      ],
      [
        '5. Reklamy, cookies, statystyki i zgłoszenia',
        [
          'W wersji darmowej mogą pojawiać się reklamy. Zanim załaduje się pierwsza, gra pyta, czy zgadzasz się na cookies do dobierania reklam. Bez Twojej zgody reklamy nie są dobierane do Ciebie i nie używają cookies reklamowych.',
          'Twoją decyzję gra zapisuje w przeglądarce na rok. Zmienisz ją w Profilu przyciskiem „Cookies i reklamy”. Wersja Bez limitu nie ma reklam ani tego pytania.',
          '[Uzupełnij przed włączeniem reklam: nazwa dostawcy, lista jego partnerów, jakie cookies zapisują i na jak długo. Sprawdź, czy dostawca naprawdę potrafi działać bez cookies.]',
          'Statystyki odwiedzin prowadzi Umami, bez cookies i bez rozpoznawania osób. Widać w nich np. liczbę wejść, skąd ktoś trafił na stronę, kraj, rodzaj urządzenia oraz to, czy wyścig został dojechany. [Usuń ten akapit, jeśli nie włączysz statystyk. Jeśli włączysz, dodaj link do polityki prywatności Umami i sprawdź podstawę prawną.]',
          'Zgłoszenie błędu w danych trafia przez serwis Formspree: auto, wybrana kategoria i to, co wpiszesz. [Usuń, jeśli nie włączysz zgłoszeń. Jeśli włączysz, dodaj link do polityki prywatności Formspree i czas przechowywania.]',
        ],
      ],
      [
        '6. Twoje prawa',
        [
          'Możesz poprosić o dostęp do swoich danych, ich poprawienie, usunięcie, ograniczenie przetwarzania albo przeniesienie, a także sprzeciwić się przetwarzaniu. Napisz na [adres e-mail].',
          'Możesz też złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych.',
        ],
      ],
      ['7. Dzieci', ['[Zdecyduj, od jakiego wieku można kupować i zgadzać się na reklamy personalizowane. W Polsce zgodę za osobę poniżej 16 lat daje rodzic.]']],
    ],
  },
}

/** Miejsca do uzupełnienia świecą na żółto, żeby żadne nie umknęło. */
const zLukami = (tekst: string) =>
  tekst.split(/(\[[^\]]+\])/).map((czesc, i) =>
    czesc.startsWith('[') ? (
      <mark key={i} className="bg-akcent px-1 text-tlo">
        {czesc}
      </mark>
    ) : (
      <Fragment key={i}>{czesc}</Fragment>
    ),
  )

export function EkranDokumentu({ ktory, powrot, onPowrot }: { ktory: Dokument; powrot: string; onPowrot: () => void }) {
  const { tytul, punkty } = DOKUMENTY[ktory]
  const szkic = punkty.some(([, akapity]) => akapity.some((a) => a.includes('[')))
  return (
    <main className="panel mx-auto flex max-w-2xl flex-col gap-6 p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <Naglowek tytul={tytul} powrot={powrot} onPowrot={onPowrot} />
      {szkic && (
        <p role="note" className="border-2 border-dashed border-akcent p-4 text-lg leading-snug">
          <strong className="text-akcent">To szkic, który jeszcze nie obowiązuje.</strong> Wymaga sprawdzenia przez właściciela gry. Żółte miejsca trzeba uzupełnić.
        </p>
      )}
      {punkty.map(([naglowek, akapity]) => (
        <section key={naglowek}>
          <h2 className="text-2xl leading-tight tytul">{naglowek}</h2>
          {akapity.map((a) => (
            <p key={a} className="mt-2 max-w-prose text-lg leading-normal wrap-anywhere">
              {zLukami(a)}
            </p>
          ))}
        </section>
      ))}
    </main>
  )
}
