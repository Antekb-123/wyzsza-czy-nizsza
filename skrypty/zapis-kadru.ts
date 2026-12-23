import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import type { Plugin } from 'vite'

const folder = new URL('../src/dane/paczki/', import.meta.url)

/** Tylko w `npm run dev`: przycisk „Zapisz” w narzędziu ?kadrowanie=1 zmienia pole „kadr” w pliku z danymi. */
export function zapisKadru(): Plugin {
  const wlasnyZapis = new Map<string, number>()
  return {
    name: 'zapis-kadru',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__kadr', (req, res) => {
        const odpowiedz = (kod: number, tekst: string) => {
          res.statusCode = kod
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.end(tekst)
        }
        // Obca strona nie wyśle takiego nagłówka bez zgody serwera, więc nie zmieni danych.
        if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json')) return odpowiedz(405, 'Tylko POST z JSON')
        let tresc = ''
        req.on('data', (czesc) => (tresc += czesc))
        req.on('end', () => {
          try {
            const { id, kadr } = JSON.parse(tresc)
            const liczby = [kadr?.x, kadr?.y, kadr?.zoom]
            if (!/^[a-z0-9-]+$/.test(id) || !liczby.every(Number.isFinite)) return odpowiedz(400, 'Złe dane')
            const [x, y, zoom] = liczby
            const wzor = new RegExp(`("id": "${id}",[^]*?"kadr": )\\{[^}]*\\}`)
            for (const nazwa of readdirSync(folder)) {
              const url = new URL(nazwa, folder)
              const tekst = readFileSync(url, 'utf8')
              if (!tekst.includes(`"id": "${id}",`)) continue
              if (!wzor.test(tekst)) break
              wlasnyZapis.set(nazwa, Date.now())
              writeFileSync(url, tekst.replace(wzor, (_, przed) => `${przed}{"x": ${x}, "y": ${y}, "zoom": ${zoom}}`))
              return odpowiedz(200, 'ok')
            }
            odpowiedz(404, `Nie ma auta ${id} z polem kadr`)
          } catch (e) {
            odpowiedz(400, String(e))
          }
        })
      })
    },
    // Po naszym zapisie strona nie przeładowuje się sama, ale po odświeżeniu widzi nowe dane.
    handleHotUpdate({ file, modules, server }) {
      const kiedy = wlasnyZapis.get(file.split('/').pop()!)
      if (!kiedy || Date.now() - kiedy > 3000) return
      for (const m of modules) server.moduleGraph.invalidateModule(m)
      return []
    },
  }
}
