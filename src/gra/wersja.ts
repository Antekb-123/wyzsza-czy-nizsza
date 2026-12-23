/** Dopisuje litry do pojemności: „1.3” → „1.3 l”, „2.0 TSI” → „2.0 l TSI”. */
export const opisWersji = (wersja: string) => wersja.replace(/(^|[ ,])(\d{1,2}\.\d{1,2})(?=$|[ ,])/, '$1$2 l')
