import type { Jokery } from '../gra/zasady'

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
    <div className="flex gap-1.5">
      {przycisk(jokery.podpowiedz, onPodpowiedz, '💡', 'Podpowiedź')}
      {przycisk(jokery.pomin, onPomin, '⏭️', 'Pomiń')}
      {/* To nie przycisk: druga szansa włącza się sama. */}
      <p title="Druga szansa" className={`joker ${jokery.szansa ? '' : 'opacity-40'}`}>
        <span aria-hidden="true">❤️</span>
        <span className="joker-nazwa">Druga szansa</span>
        <span className="sr-only">{jokery.szansa ? ': masz' : ': zużyta'}</span>
      </p>
    </div>
  )
}
