// Zwykłe strony HTML dla wyszukiwarek: jedna na auto, lista wszystkich i „Jak grać”.
// Tworzy je skrypty/podstrony.ts przy `npm run build`, a w `npm run dev` działają pod tymi samymi adresami.
import { AUTA } from '../dane/paczki'
import uslugi from '../dane/uslugi.json'
import { KATEGORIE } from '../gra/kategorie'
import type { Auto } from '../gra/typy'
import { opisWersji } from '../gra/wersja'
import { wartosc } from '../gra/zasady'
import { JEZYK, T } from '../teksty'

const t = T.podstrony
const html = (s: string) => s.replace(/[&<>"]/g, (z) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[z]!)

const samaNazwa = (a: Auto) => `${a.marka} ${a.model}`
const ILE = new Map<string, number>()
for (const a of AUTA) ILE.set(samaNazwa(a), (ILE.get(samaNazwa(a)) ?? 0) + 1)
/** Gdy ten sam model jest w grze dwa razy, w nazwie jest też wersja, żeby tytuły stron się nie powtarzały. */
const nazwa = (a: Auto) => (ILE.get(samaNazwa(a))! > 1 ? `${samaNazwa(a)} (${opisWersji(a.wersja)})` : samaNazwa(a))

const liczba = (a: Auto, id: (typeof KATEGORIE)[number]['id']) => {
  const w = wartosc(a, id)
  return w === null ? null : KATEGORIE.find((k) => k.id === id)!.formatuj(w)
}

type Strona = { sciezka: string; tytul: string; opis: string; tresc: string }

function szablon({ sciezka, tytul, opis, tresc }: Strona, adres: string) {
  const korzen = '../'.repeat(sciezka.split('/').length - 1)
  const umami = uslugi.umami.id && adres ? `\n<script defer src="${html(uslugi.umami.skrypt)}" data-website-id="${html(uslugi.umami.id)}" data-do-not-track="true"></script>` : ''
  const pelny = adres && `
<link rel="canonical" href="${adres}${sciezka}">
<meta property="og:url" content="${adres}${sciezka}">
<meta property="og:image" content="${adres}podglad.png?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`
  return `<!doctype html>
<html lang="${JEZYK}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#0b0b2b">
<title>${html(tytul)}</title>
<meta name="description" content="${html(opis)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${t.gra}">
<meta property="og:title" content="${html(tytul)}">
<meta property="og:description" content="${html(opis)}">${pelny}
<link rel="icon" type="image/svg+xml" href="${korzen}favicon.svg">
<link rel="stylesheet" href="${korzen}auto/styl.css">${umami}
</head>
<body>
<header><a class="szyld" href="${korzen}"><img src="${korzen}favicon.svg" alt="" width="44" height="44">${t.gra}</a></header>
<main>
${tresc}
</main>
<footer><a href="${korzen}">${t.zagrajOgolnie}</a> <a href="${korzen}auto/">${t.wszystkie}</a> <a href="${korzen}jak-grac/">${T.pomoc.tytul}</a> <a href="${korzen}?strona=prywatnosc">${T.profil.prywatnosc}</a><p>${t.zastrzezenie}</p></footer>
</body>
</html>
`
}

function stronaAuta(a: Auto): Strona {
  const n = nazwa(a)
  const [moc, setka, vmax, rok] = (['moc', 'przyspieszenie', 'vmax', 'rok'] as const).map((id) => liczba(a, id))
  const odpowiedz = [moc && t.odpowiedz(n, moc), setka && t.setka(setka), vmax && t.vmax(vmax), rok && t.rok(rok)].filter(Boolean).join(' ')
  const z = a.zdjecie
  const alt = html(`${samaNazwa(a)}, ${opisWersji(a.wersja)}`)
  const foto = z
    ? `<figure><img src="../../auta/${z.plik}"${z.szerokosc ? ` srcset="../../auta/${z.plik} 800w, ../../auta/duze/${z.plik} ${z.szerokosc}w" sizes="(min-width: 720px) 680px, 100vw"` : ''} alt="${alt}"${z.proporcje ? ` style="aspect-ratio:${z.proporcje}"` : ''}>${
        z.zrodlo === 'commons'
          ? `<figcaption><a href="${html(z.link)}">${html(t.foto(z.autor, z.licencja))}</a></figcaption>`
          : ''
      }</figure>`
    : ''
  const wiersze = KATEGORIE.map((k) => {
    const w = liczba(a, k.id)
    return `<tr><th scope="row">${html(k.nazwa)}</th><td>${w === null ? `<small>${t.brak}</small>` : html(`${w} ${k.jednostka}`.trim())}</td></tr>`
  }).join('\n')
  const mocLiczba = wartosc(a, 'moc')
  const podobne =
    mocLiczba === null
      ? []
      : AUTA.filter((b) => b !== a && wartosc(b, 'moc') !== null)
          .sort((b, c) => Math.abs(wartosc(b, 'moc')! - mocLiczba) - Math.abs(wartosc(c, 'moc')! - mocLiczba))
          .slice(0, 6)
  return {
    sciezka: `auto/${a.id}/`,
    tytul: moc ? t.tytulMoc(n, moc) : `${t.pytanieInne(n)} | ${t.gra}`,
    opis: `${odpowiedz} ${t.zacheta}`,
    tresc: `<h1>${html(moc ? t.pytanieMoc(n) : t.pytanieInne(n))}</h1>
<p class="odpowiedz">${html(odpowiedz)}</p>
${foto}
<a class="przycisk" href="../../?auto=${a.id}">${t.zagraj}</a>
<h2>${t.dane}</h2>
<p>${html(t.wersja(opisWersji(a.wersja)))}</p>
<table>
${wiersze}
</table>
${a.cena_zrodlo && wartosc(a, 'cena') !== null ? `<p><small>${html(t.cena(a.cena_zrodlo))}</small></p>` : ''}
${a.ciekawostka ? `<h2>${t.ciekawostka}</h2>\n<p>${html(a.ciekawostka)}</p>` : ''}
${podobne.length ? `<h2>${t.podobne}</h2>\n<ul>${podobne.map((b) => `<li><a href="../${b.id}/">${html(nazwa(b))}</a> <b>${liczba(b, 'moc')} KM</b></li>`).join('')}</ul>` : ''}`,
  }
}

function lista(): Strona {
  const marki = [...new Set(AUTA.map((a) => a.marka))].sort((a, b) => a.localeCompare(b, JEZYK))
  const grupy = marki.map((m) => {
    const auta = AUTA.filter((a) => a.marka === m).map((a) => {
      const moc = liczba(a, 'moc')
      return `<li><a href="${a.id}/">${html(nazwa(a))}</a>${moc ? ` <b>${moc} KM</b>` : ''}</li>`
    })
    return `<h2>${html(m)}</h2>\n<ul>${auta.join('')}</ul>`
  })
  return {
    sciezka: 'auto/',
    tytul: `${t.listaTytul} | ${t.gra}`,
    opis: t.listaOpis(AUTA.length),
    tresc: `<h1>${t.listaNaglowek}</h1>\n<p class="odpowiedz">${t.listaOpis(AUTA.length)}</p>\n<a class="przycisk" href="../">${t.zagrajOgolnie}</a>\n${grupy.join('\n')}`,
  }
}

function pomoc(): Strona {
  const p = T.pomoc
  const faq = uslugi.formspree ? [...p.faq, p.faqBlad] : p.faq
  const punkty = (lista: [string, string][], h: string) => lista.map(([a, b]) => `<${h}>${html(a)}</${h}>\n<p>${html(b)}</p>`).join('\n')
  return {
    sciezka: 'jak-grac/',
    tytul: `${p.tytul} | ${t.gra}`,
    opis: t.pomocOpis,
    tresc: `<h1>${p.tytul}</h1>\n${punkty(p.zasady, 'h2')}\n<a class="przycisk" href="../">${t.zagrajOgolnie}</a>\n<h2>${p.pytania}</h2>\n${punkty(faq, 'h3')}`,
  }
}

/** Ścieżka pliku → treść. `adres` = pełny adres gry z ukośnikiem na końcu albo ''. */
export function podstrony(adres: string): Record<string, string> {
  const strony = [lista(), pomoc(), ...AUTA.map(stronaAuta)]
  const pliki = Object.fromEntries(strony.map((s) => [`${s.sciezka}index.html`, szablon(s, adres)]))
  // Mapę strony trzeba raz zgłosić w Google Search Console.
  if (adres)
    pliki['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', ...strony.map((s) => s.sciezka)].map((s) => `<url><loc>${adres}${s}</loc></url>`).join('\n')}
</urlset>
`
  return pliki
}

export const ileAut = AUTA.length
