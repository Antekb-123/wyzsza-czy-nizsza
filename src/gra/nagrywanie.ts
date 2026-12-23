/** Tryb do kręcenia Shortsów: adres z ?nagrywanie=1. Gra ma wtedy kształt 9:16 i nie pokazuje menu. */
export const czyNagrywanie = new URLSearchParams(window.location.search).get('nagrywanie') === '1'
