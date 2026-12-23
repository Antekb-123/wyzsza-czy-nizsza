import { useState } from 'react'
import { wpiszKod } from '../gra/sprzedaz'
import { T } from '../teksty'

export function FormularzKodu({ onOdblokowane }: { onOdblokowane: () => void }) {
  const [kod, setKod] = useState('')
  const [zly, setZly] = useState(false)
  return (
    <form
      className="mt-3 flex flex-wrap gap-2"
      onSubmit={async (e) => {
        e.preventDefault()
        if (await wpiszKod(kod)) onOdblokowane()
        else setZly(true)
      }}
    >
      <input
        value={kod}
        onChange={(e) => {
          setKod(e.target.value)
          setZly(false)
        }}
        aria-label={T.formularzKodu.kodLicencyjny}
        aria-invalid={zly}
        aria-describedby={zly ? 'zly-kod' : undefined}
        placeholder={T.formularzKodu.testXxxxXxxxXxxx}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={60}
        required
        className="my-1 min-h-12 min-w-0 flex-[1_1_15rem] bg-powierzchnia px-3 text-lg uppercase placeholder:text-przygaszony"
      />
      <button type="submit" className="przycisk przycisk-cyjan min-h-12 flex-[1_0_auto] px-5 text-2xl tytul">
        {T.formularzKodu.odblokuj}
      </button>
      {zly && (
        <p id="zly-kod" role="alert" className="w-full text-lg leading-snug text-zle">
          {T.formularzKodu.tenKodNieDziala}
        </p>
      )}
    </form>
  )
}
