import type { Jokery } from '../gra/zasady'
import { T } from '../teksty'

type Props = { jokery: Jokery; aktywne: boolean; onPodpowiedz: () => void; onPomin: () => void }

export function PasekJokerow({ jokery, aktywne, onPodpowiedz, onPomin }: Props) {
  const przycisk = (dostepny: boolean, onClick: () => void, ikona: string, nazwa: string) => (
    <button
      type="button"
      // Po zużyciu przygasa. W trakcie odliczania tylko nie reaguje, żeby nie migał.
      disabled={!dostepny}
      onClick={() => aktywne && onClick()}
      title={nazwa}
      className="joker przycisk przycisk-ciemny"
    >
      <span aria-hidden="true">{ikona}</span>
      <span className="joker-nazwa">{nazwa}</span>
    </button>
  )

  // Na telefonie widać same ikony, a nazwy czyta tylko czytnik ekranu.
  return (
    <div className="jokery flex">
      {przycisk(jokery.podpowiedz, onPodpowiedz, '💡', T.pasekJokerow.podpowiedz)}
      {przycisk(jokery.pomin, onPomin, '⏭️', T.pasekJokerow.pomin)}
      {/* To nie przycisk: druga szansa włącza się sama. */}
      <p title={T.pasekJokerow.drugaSzansa} className={`joker ${jokery.szansa ? '' : 'opacity-40'}`}>
        <span aria-hidden="true">❤️</span>
        <span className="joker-nazwa">{T.pasekJokerow.drugaSzansa}</span>
        <span className="sr-only">{jokery.szansa ? ': masz' : T.pasekJokerow.zuzyta}</span>
      </p>
    </div>
  )
}
