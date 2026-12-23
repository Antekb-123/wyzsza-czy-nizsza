import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { type Plugin, runnerImport } from 'vite'

type Modul = { podstrony: (adres: string) => Record<string, string>; ileAut: number }
const MODUL = fileURLToPath(new URL('../src/podstrony/strony.ts', import.meta.url))
const STYL = new URL('../src/podstrony/styl.css', import.meta.url)
const CZCIONKI = {
  '%JERSEY%': 'jersey-25-latin-400-normal',
  '%JERSEY_EXT%': 'jersey-25-latin-ext-400-normal',
  '%BARLOW%': 'barlow-latin-600-normal',
  '%BARLOW_EXT%': 'barlow-latin-ext-600-normal',
}
const wczytaj = async () => (await runnerImport<Modul>(MODUL, { configFile: false, logLevel: 'error' })).module

function styl(adresCzcionki: (nazwa: string) => string) {
  let css = readFileSync(STYL, 'utf8')
  for (const [znak, nazwa] of Object.entries(CZCIONKI)) css = css.replaceAll(znak, adresCzcionki(nazwa))
  return css
}

/** Tworzy strony dla wyszukiwarek (auto/…, jak-grac/, sitemap.xml) i wpisuje zaokrągloną liczbę aut („ponad 250”) do opisu gry. */
export function podstrony(adres: string): Plugin {
  return {
    name: 'podstrony',
    async transformIndexHtml(kod) {
      return kod
        .replaceAll('%ILE_AUT%', String(Math.floor(((await wczytaj()).ileAut - 1) / 10) * 10))
        .replace(/^.*%KANONICZNY%.*\n/m, adres ? `    <link rel="canonical" href="${adres}" />\n` : '')
    },
    async generateBundle(_, bundle) {
      const nazwy = Object.keys(bundle)
      const css = styl((n) => {
        const plik = nazwy.find((f) => f.includes(`/${n}-`) && f.endsWith('.woff2'))
        if (!plik) this.error(`Nie ma czcionki ${n}`)
        return `../${plik}`
      })
      this.emitFile({ type: 'asset', fileName: 'auto/styl.css', source: css })
      for (const [fileName, source] of Object.entries((await wczytaj()).podstrony(adres))) this.emitFile({ type: 'asset', fileName, source })
    },
    configureServer(server) {
      const znajdz = createRequire(import.meta.url)
      server.middlewares.use(async (req, res, next) => {
        const sciezka = req.url!.split('?')[0]
        if (!/^\/(auto|jak-grac)(\/|$)/.test(sciezka)) return next()
        if (sciezka === '/auto/styl.css') {
          res.setHeader('Content-Type', 'text/css')
          return res.end(styl((n) => encodeURI(`/@fs${znajdz.resolve(`@fontsource/${n.startsWith('jersey') ? 'jersey-25' : 'barlow'}/files/${n}.woff2`)}`)))
        }
        if (!sciezka.endsWith('/')) return res.writeHead(302, { Location: `${sciezka}/` }).end()
        const tresc = ((await server.ssrLoadModule(MODUL)) as Modul).podstrony('')[`${sciezka.slice(1)}index.html`]
        if (!tresc) return next()
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(tresc)
      })
    },
  }
}
