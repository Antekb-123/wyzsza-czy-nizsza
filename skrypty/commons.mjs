// Wspólne funkcje do rozmowy z API Wikimedia Commons.
const API = 'https://commons.wikimedia.org/w/api.php'
export const NAGLOWKI = { 'User-Agent': 'car-image-fetcher/1.0 (node)' }
const spij = (ms) => new Promise((r) => setTimeout(r, ms))

export async function pobierz(url, proby = 5) {
  for (let i = 1; ; i++) {
    const odp = await fetch(url, { headers: NAGLOWKI }).catch((blad) => ({ ok: false, status: String(blad), headers: new Headers() }))
    if (odp.ok) return odp
    if (i === proby) throw new Error(`${odp.status}: ${url}`)
    await spij((Number(odp.headers.get('retry-after')) || 15 * i) * 1000)
  }
}

// Bez danych kontaktowych w nagłówku Wikimedia pozwala na 10 zapytań na minutę.
const CO_ILE = 6500
let nastepne = 0

export async function zapytaj(parametry) {
  for (let proba = 1; ; proba++) {
    await spij(Math.max(nastepne - Date.now(), 0))
    nastepne = Date.now() + CO_ILE
    const dane = await (await pobierz(`${API}?${new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', ...parametry })}`)).json()
    if (!dane.error) return dane
    // API zgłasza część błędów z kodem 200. Nie wolno ich pomylić z „nic nie znaleziono”.
    if (proba === 3 || !/busy|lag|rate/.test(dane.error.code)) throw new Error(`${dane.error.code}: ${dane.error.info}`)
    await spij(10_000 * proba)
  }
}

// Tylko wolne licencje: CC0, CC BY, CC BY-SA i domena publiczna. Reszta (np. GFDL, NC, ND) odpada.
export const wolnaLicencja = (nazwa = '') => /^(CC0|CC BY(-SA)? \d|Public domain|PDM)/i.test(nazwa) && !/NC|ND/.test(nazwa)

const bezHtml = (html = '') =>
  html
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/([([]) /g, '$1')
    .replace(/ ([)\],.])/g, '$1')
    .trim()

/** Z odpowiedzi API robi prosty opis zdjęcia. */
export function opis(strona) {
  const info = strona.imageinfo?.[0]
  if (!info) return null
  const m = info.extmetadata ?? {}
  return {
    tytul: strona.title,
    szer: info.width,
    wys: info.height,
    mime: info.mime,
    miniatura: info.thumburl,
    link: info.descriptionurl,
    autor: bezHtml(m.Artist?.value) || bezHtml(m.Credit?.value),
    licencja: bezHtml(m.LicenseShortName?.value),
    licencjaLink: m.LicenseUrl?.value?.replace(/^http:/, 'https:') ?? null,
  }
}

export const INFO = { prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiextmetadatafilter: 'Artist|Credit|LicenseShortName|LicenseUrl' }
