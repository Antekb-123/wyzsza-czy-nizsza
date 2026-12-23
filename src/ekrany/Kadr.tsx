import { useState, type CSSProperties } from 'react'
import type { Kadr as KadrAuta, Zdjecie } from '../gra/typy'

type Props = { zdjecie: Zdjecie; kadr?: KadrAuta; onBlad?: () => void }

/**
 * Zdjęcie ustawione tak, żeby auto było w środku i w całości.
 * Kadr to okno 16:9 wokół auta. Zawsze mieści się w ramce, a gdy ramka ma inny kształt,
 * widać trochę więcej zdjęcia. Jeśli zdjęcia nie starcza, brzegi wypełnia jego rozmyta kopia.
 * Liczenie jest w CSS (.kadr), dlatego działa w ramce o każdym rozmiarze.
 */
export function Kadr({ zdjecie, kadr, onBlad }: Props) {
  // Własny render nie musi mieć wpisanych proporcji: wtedy odczytujemy je z pliku.
  const [zPliku, setZPliku] = useState(1.5)
  const src = `${import.meta.env.BASE_URL}auta/${zdjecie.plik}`
  const { x, y, zoom } = kadr ?? { x: 50, y: 50, zoom: 1 }
  return (
    <div
      className="kadr"
      style={{ '--kx': x / 100, '--ky': y / 100, '--zoom': zoom, '--proporcje': zdjecie.proporcje ?? zPliku } as CSSProperties}
    >
      <img src={src} alt="" className="kadr-tlo" draggable={false} />
      <img
        src={src}
        alt=""
        className="kadr-zdjecie"
        draggable={false}
        onLoad={(e) => !zdjecie.proporcje && setZPliku(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
        onError={onBlad}
      />
    </div>
  )
}
