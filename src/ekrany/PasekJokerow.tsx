import type { Jokery } from '../gra/zasady'

type Props = { jokery: Jokery; aktywne: boolean; onPodpowiedz: () => void; onPomin: () => void }

export function PasekJokerow({ jokery, aktywne, onPodpowiedz, onPomin }: Props) {
  const przycisk = (dostepny: boolean, onClick: () => void, ikona: string, nazwa: string) => (
    <button
      type="button"
      // Po zużyciu zostaje przekreślony. W trakcie odliczania tylko nie reaguje, żeby nie migał.
      disabled={!dostepny}
      onClick={() => aktywne && onClick()}
      className={`przycisk przycisk-ciemny min-h-11 px-2.5 text-sm max-[350px]:text-xs sm:text-lg leading-none font-bold whitespace-nowrap ${dostepny ? '' : 'line-through'}`}
    >
      <span aria-hidden="true" className="mr-1.5">
        {ikona}
      </span>
      {nazwa}
    </button>
  )

  return (
    <div className="flex items-center justify-center gap-1.5 sm:gap-2">
      {przycisk(jokery.podpowiedz, onPodpowiedz, '💡', 'Podpowiedź')}
      {przycisk(jokery.pomin, onPomin, '⏭️', 'Pomiń')}
      {/* To nie przycisk: druga szansa włącza się sama. */}
      <p className={`px-1 text-sm leading-none max-[350px]:text-xs sm:text-lg font-bold whitespace-nowrap ${jokery.szansa ? '' : 'line-through opacity-40'}`}>
        <span aria-hidden="true" className="mr-1.5">
          ❤️
        </span>
        Druga szansa
        <span className="sr-only">{jokery.szansa ? ': masz' : ': zużyta'}</span>
      </p>
    </div>
  )
}
