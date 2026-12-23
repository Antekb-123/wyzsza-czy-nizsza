import type { Auto, Kadr, Zdjecie } from '../gra/typy'

const FOLDER = `${import.meta.env.BASE_URL}auta/`

/** Adresy zdjęcia. Przeglądarka sama bierze większą wersję, gdy karta jest duża albo ekran ma gęste piksele (Retina). */
export function adresyZdjecia(zdjecie: Zdjecie, kadr?: Kadr, miniatura = false) {
  const zoom = Math.max(kadr?.zoom ?? 1, 1)
  return {
    sizes: `(orientation: landscape) ${Math.ceil(40 * zoom)}vw, ${Math.ceil(95 * zoom)}vw`,
    srcSet: !miniatura && zdjecie.szerokosc && zdjecie.szerokosc > 800 ? `${FOLDER}${zdjecie.plik} 800w, ${FOLDER}duze/${zdjecie.plik} ${zdjecie.szerokosc}w` : undefined,
    src: FOLDER + zdjecie.plik,
  }
}

/** Pobiera zdjęcia zawczasu, żeby przy wolnym internecie auto było widać od razu, a nie w połowie odliczania. */
export function wczytajZawczasu(auta: Auto[]) {
  for (const { zdjecie, kadr } of auta) {
    if (!zdjecie) continue
    const { sizes, srcSet, src } = adresyZdjecia(zdjecie, kadr)
    const obraz = new Image()
    obraz.sizes = sizes
    if (srcSet) obraz.srcset = srcSet
    obraz.src = src
  }
}
