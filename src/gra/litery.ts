// Przybliżona szerokość znaków w czcionce Jersey 25, w wielokrotnościach jej wysokości.
// Dzięki temu długa nazwa auta i duża cena zawsze mieszczą się na karcie.
export const szerokoscNapisu = (tekst: string) =>
  [...tekst].reduce((suma, znak) => suma + (/[\s.,'ilIjt!()]/.test(znak) ? 0.27 : /[MWmw]/.test(znak) ? 0.71 : 0.52), 0)
