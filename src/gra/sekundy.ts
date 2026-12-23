import { JEZYK, T } from '../teksty'

const dziesietna = new Intl.NumberFormat(JEZYK, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
/** 2430 → „2,4 s”. Zaokrągla w dół, żeby 2,99 s nie wyglądało na 3 s bez premii. */
export const naSekundy = (ms: number) => T.limit.sekundy(dziesietna.format(Math.floor(ms / 100) / 10))
