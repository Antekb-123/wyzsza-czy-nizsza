# Dane do sprawdzenia przed premierą

Gdy potwierdzisz wartość, popraw ją przy aucie w `src/dane/paczki` i usuń nazwę pola z `do_sprawdzenia`.

## 0. Sprawdzone w źródłach 25 grudnia 2026

Wartość jest potwierdzona, gdy każdy odczytany katalog podaje to samo (różnica do 2%). Źródła to głównie auto-data.net i ultimatespecs.com. Część wartości potwierdza tylko jeden z nich.

| Auto | Co | Było | Jest | Źródła |
|---|---|---|---|---|
| **Łada Niva** | Moc (KM) | 80 | 76 | [Wikipedia](https://en.wikipedia.org/wiki/VAZ-2121) (w tabeli obok ma 80), [Ultimate Specs](https://www.ultimatespecs.com/pl/samochody-dane-techniczne/Lada/667/Lada-Niva-16.html) |
| **Dacia Spring** | Prędkość (km/h) | 130 | 125 | [broszura Dacia Polska](https://cdn.group.renault.com/dac/pl/pdf/broszury/spring-brochure.pdf) |
| **Dacia Sandero** | 0–100 (s) | 9,7 | 9,7 | [ADAC](https://www.adac.de/rund-ums-fahrzeug/autokatalog/marken-modelle/dacia/sandero/3generation-facelift/347804/), [Dacia Finlandia](https://www.dacia.fi/mallisto/sandero/tekniset-tiedot-sandero/) |
| **Jaguar E-Type** | Moc (KM) | 269 | 269 | [Wikipedia](https://en.wikipedia.org/wiki/Jaguar_xke): 265 bhp, 198 kW, czyli 269 KM. To moc brutto. |
| **DeLorean DMC-12** | 0–100 (s) | 8,8 | poza grą | Fabryka 8,8 (do 60 mph), [testy](https://www.0-60specs.com/delorean/dmc-12-0-60-times) 9,5–10,5, [auto-data](https://www.auto-data.net/en/de-lorean-dmc-12-2.9-v6-132hp-1724) 9,4. |
| **Nissan Pulsar GTI-R** | 0–100 (s) | 5,4 | poza grą | [Evo](https://www.evo.co.uk/nissan/207735/used-nissan-sunny-gti-r-1990-1994-review-and-specs-of-the-unknown-rally-special) podaje i 5,4, i 6,4. |
| **Toyota Corolla** | 0–100 (s) | 9,1 | 9,2 | auto-data, Ultimate Specs |
| **Volkswagen Polo VI** | Masa (kg) | 1105 | 1132 | auto-data (1132), Ultimate Specs (1133) |
| **Volkswagen Golf I GTI** | 0–100 (s) | 9,2 | 9,1 | auto-data (9,0), Ultimate Specs (9,1) |
| **Škoda Kodiaq RS** | Masa (kg) | 1780 | 1784 | auto-data |
| **BMW M5 E60** | Masa (kg) | 1755 | 1780 | auto-data |
| **Honda Civic Type R FK8** | 0–100 (s) | 5,7 | 5,8 | auto-data |
| **Volkswagen Golf IV** | Masa (kg) | 1190 | 1200 | auto-data |
| **Opel Astra G** | Masa (kg) | 1110 | 1115 | auto-data |
| **Honda Civic VIII** | Prędkość (km/h) | 205 | 207 | auto-data |
| **BMW 2002 Turbo** | 0–100 (s) | 7,0 | 6,9 | auto-data |
| **Range Rover** | Prędkość (km/h) | 156 | 155 | Ultimate Specs |
| **Ferrari 288 GTO** | 0–100 (s) | 5,0 | 4,9 | auto-data |
| **BMW 507** | Prędkość (km/h) | 200 | 196 | Ultimate Specs |
| **BMW 507** | 0–100 (s) | 11,0 | 11,1 | Ultimate Specs |
| **Audi Sport quattro** | Prędkość (km/h) | 250 | 248 | auto-data |
| **Ford RS200** | Prędkość (km/h) | 230 | 229 | Ultimate Specs |
| **Škoda Favorit** | Prędkość (km/h) | 150 | 152 | auto-data |
| **Łada 2107** | Masa (kg) | 1030 | 1035 | auto-data |

Potwierdzonych jest razem 117 wartości. Gra już ich używa, więc zniknęły z tamtej listy.

## 1. Podejrzane wartości, których gra **już używa**

Znalezione przez porównanie mocy z pojemnością, przyspieszenia z mocą i masą oraz prędkości z mocą, a potem przejrzane. Uwagi bez linku są z mojej wiedzy, nie ze źródła.

| Auto | Wersja | Co | Teraz | Dlaczego podejrzane | Poprawna |
|---|---|---|---|---|---|
| **Ferrari 458 Italia** | 4.5 V8 | Masa (kg) | 1565 | Cięższy o 90 kg od nowszego 488 GTB (1475 kg). Źródła podają 1380 (na sucho), 1485 i 1565 kg. | |
| **Ferrari 488 GTB** | 3.9 V8 twin-turbo | Masa (kg) | 1475 | Ta sama para: możliwe, że jedno auto ma masę liczoną inaczej niż drugie. | |
| **Ferrari LaFerrari** | 6.3 V12 hybryda | Masa (kg) | 1585 | Dużo jak na auto z włókna węglowego. Prawdopodobnie masa z płynami, a przy innych Ferrari jest na sucho. | |
| **Ferrari Enzo** | 6.0 V12 | Masa (kg) | 1480 | Cięższe o 250 kg od F50, które ma podobną budowę. Do ustalenia, która masa jest na sucho. | |
| **Ferrari F40** | 2.9 V8 twin-turbo | Masa (kg) | 1254 | Na sucho podaje się ok. 1100 kg, więc to pewnie masa z płynami. | |
| **Lamborghini Murciélago** | 6.2 V12 | Masa (kg) | 1841 | Cięższe o ponad 260 kg od Diablo i Aventadora. Tamte mają zapewne masę na sucho, a to z płynami. | |
| **McLaren F1** | 6.1 V12 | Masa (kg) | 1138 | To masa na sucho, a McLaren P1 (1490 kg) ma raczej masę z płynami. | |

**Masa na sucho czy z płynami?** Przy supersamochodach producenci podają raz jedną, raz drugą, a różnica to nawet 100–200 kg. Najlepiej wybrać jedną i trzymać się jej wszędzie. **Do tego czasu gra nie pyta o masę supersamochodów.** Pytania włączysz z powrotem w `src/gra/zasady.ts`, zmieniając `PYTAJ_O_MASE_SUPERSAMOCHODOW` na `true`.

## 2. Odstają, ale mają wyjaśnienie

| Auto | Wersja | Co | Teraz | Wyjaśnienie |
|---|---|---|---|---|
| Škoda Kodiaq II | 1.5 TSI mHEV | Moc (KM) | 160 | Starsze cenniki mają 150 KM, ale [polski przewodnik z grudnia 2026](https://autoblog.spidersweb.pl/skoda/kodiaq) podaje 160 KM. |
| Mercedes-Benz Klasa C | C 200 sedan po liftingu | Moc (KM) | 177 | Mało jak na C 200, ale tyle ma [wersja po liftingu](https://www.autocentrum.pl/newsy/mercedes-klasy-c-po-liftingu-juz-w-polsce-cena-spadla-silnik-urosl/). |
| Hyundai i10 | 1.0 MPI Pure | Prędkość (km/h) | 143 | Mało, ale tyle podaje [Hyundai Polska](https://www.hyundai.com/pl/pl/modele/nowy-i10/features.html), razem z 15,6 s do setki. |
| Mercedes-AMG GT Black Series | 4.0 V8 | Masa (kg) | 1540 | Lekki jak na tę klasę. Tyle podaje [Auto Bild](https://www.autobild.de/artikel/mercedes-amg-gt-black-series-2020-preis-ps-motor-17010219.html), inne źródła mają 1615 kg. |
| Mazda RX-8 | 1.3 Wankel | Moc (KM) | 231 | Bardzo dużo jak na 1,3 l, ale to silnik Wankla, więc pojemności nie da się porównać wprost. |
| Ford Model T | 2.9 | Moc (KM) | 20 | Bardzo mało jak na 2,9 l, ale to auto z 1908 roku. |

## 3. Pola oznaczone `do_sprawdzenia` (94 aut, 118 wartości)

Gra ich **nie używa**, dopóki ich nie potwierdzisz. Puste pole znaczy, że tej wartości nie trzeba sprawdzać.

### Auta wszech czasów

| Auto | Wersja | Moc (KM) | 0–100 (s) | Prędkość (km/h) | Masa (kg) | Rok |
|---|---|---|---|---|---|---|
| **Fiat Seicento** | 1.1 | 54 | 13,8 |  |  |  |
| **Dacia Logan I** | 1.4 MPI |  |  |  | 975 |  |
| **Škoda Scala** | 1.0 TSI |  |  |  | 1192 |  |
| **Škoda Kamiq** | 1.0 TSI |  |  |  | 1216 |  |
| **Škoda Karoq** | 1.0 TSI |  |  |  | 1315 |  |
| **Škoda Superb IV** | 1.5 TSI mHEV |  |  |  | 1590 |  |
| **Škoda Kodiaq II** | 1.5 TSI mHEV |  |  |  | 1682 |  |
| **Volkswagen up! GTI** | 1.0 TSI |  |  |  |  | 2018 |
| **Citroën C3 IV** | Turbo YOU |  |  |  |  | 2023 |
| **MG MG3** | 1.5 Standard |  |  |  | 1285 |  |
| **Suzuki Swift** | 1.2 Mild Hybrid |  |  |  | 949 |  |
| **Honda Jazz** | e:HEV Elegance |  |  |  | 1228 |  |
| **Honda Civic XI** | 2.0 e:HEV Elegance |  |  |  | 1517 |  |
| **Alfa Romeo Junior** | 1.2 Ibrida |  |  |  | 1305 |  |
| **Mercedes-Benz Klasa C** | C 200 sedan po liftingu |  |  |  | 1650 |  |
| **Daewoo Lanos** | 1.5 8V |  |  |  | 1010 |  |
| **Nissan Leaf I** | 24 kWh |  |  |  | 1521 |  |
| **Polski Fiat 125p** | 1300 |  |  | 140 |  |  |
| **FSO Polonez** | 1500 | 82 |  | 150 |  |  |
| **FSO Syrena 105** | 0.8 dwusuw |  |  |  | 950 |  |
| **Trabant 601** | 0.6 dwusuw | 26 |  |  |  |  |
| **Wartburg 353 W** | 1.0 dwusuw |  |  |  |  | 1975 |
| **Škoda 120 L** | 1.2 |  |  | 140 |  |  |
| **Volkswagen Garbus** | 1200 Export |  |  |  |  | 1954 |
| **Citroën 2CV** | Type A |  |  |  | 495 |  |
| **Citroën DS** | 19 |  |  |  | 1215 |  |
| **Ford Model T** | 2.9 |  |  |  | 540 |  |
| **Lamborghini Miura** | P400 |  |  | 280 |  |  |
| **Lamborghini Countach** | LP400 |  |  | 300 |  |  |
| **Ford Sierra RS Cosworth** | 2.0 Turbo |  | 6,5 |  |  |  |
| **Opel Calibra Turbo** | 2.0 4x4 |  |  |  | 1400 |  |
| **Volkswagen Golf VIII R** | 2.0 TSI po liftingu |  |  |  | 1548 |  |
| **Mercedes-AMG A 45 S** | 4MATIC+ |  |  |  | 1635 |  |
| **Audi RS 5** | 2.9 V6 PHEV |  |  | 285 |  |  |
| **Nissan GT-R** | 3.8 V6 |  | 3,6 |  |  |  |
| **Hyundai Ioniq 5 N** | AWD |  |  |  | 2200 |  |
| **Cupra Formentor VZ5** | 2.5 TSI |  |  |  | 1683 |  |
| **Alfa Romeo 4C** | 1.75 Turbo |  |  |  | 920 |  |
| **Lexus LFA** | 4.8 V10 |  |  |  | 1480 |  |
| **Ferrari Testarossa** | 4.9 V12 |  |  |  | 1506 |  |
| **Ferrari F355** | 3.5 V8 |  |  |  | 1350 |  |
| **Ferrari F50** | 4.7 V12 |  |  |  | 1230 |  |
| **Ferrari SF90 Stradale** | 4.0 V8 hybryda |  |  |  | 1570 |  |
| **Lamborghini Diablo** | 5.7 V12 |  |  |  | 1576 |  |
| **Lamborghini Gallardo** | 5.0 V10 |  |  |  | 1520 |  |
| **Lamborghini Aventador** | 6.5 V12 |  |  |  | 1575 |  |
| **Lamborghini Revuelto** | 6.5 V12 hybryda |  |  |  | 1772 |  |
| **Lamborghini Temerario** | 4.0 V8 hybryda |  |  |  | 1690 |  |
| **Bugatti EB110 GT** | 3.5 V12 |  | 3,5 |  |  |  |
| **Bugatti Chiron** | 8.0 W16 |  | 2,4 |  |  |  |
| **Rimac Nevera** | elektryczna |  | 1,9 |  |  |  |
| **Ferrari 296 GTB** | 3.0 V6 hybryda |  |  |  | 1470 |  |
| **Ferrari 812 Superfast** | 6.5 V12 |  |  |  | 1744 |  |
| **Maserati MC20** | 3.0 V6 |  |  |  | 1475 |  |
| **Volkswagen Golf IV** | 1.9 TDI |  | 12,6 |  |  |  |
| **Volkswagen Passat B5** | 1.9 TDI po liftingu |  |  |  | 1395 |  |
| **Opel Corsa C** | 1.2 16V |  |  |  | 980 |  |
| **Škoda Fabia I** | 1.4 16V |  | 13,0 |  |  |  |
| **Peugeot 206** | 1.4 |  | 13,2 |  |  |  |
| **Honda Civic VIII** | 1.8 i-VTEC |  | 8,6 |  |  |  |

### Klasyki

| Auto | Wersja | Moc (KM) | 0–100 (s) | Prędkość (km/h) | Masa (kg) | Rok |
|---|---|---|---|---|---|---|
| **Jaguar E-Type** | 3.8 |  | 7,1 |  |  |  |
| **Ferrari 250 GTO** | 3.0 V12 |  |  |  | 880 |  |
| **Dino 246 GT** | 2.4 V6 |  | 7,1 |  | 1080 |  |
| **BMW 2002 turbo** | 2.0 |  |  |  | 1080 |  |
| **Porsche 356 A** | 1600 |  |  | 160 |  |  |
| **Toyota 2000GT** | 2.0 |  | 8,6 | 220 |  |  |
| **Alpine A110** | 1600 S | 138 |  | 215 |  |  |
| **DeLorean DMC-12** | 2.8 V6 |  | 8,8 | 200 |  |  |
| **Aston Martin DB5** | 4.0 |  | 8,0 |  |  |  |
| **Fiat Nuova 500** | 0.5 |  |  | 85 |  |  |
| **Land Rover Range Rover** | 3.5 V8 | 135 |  |  | 1724 |  |
| **Volkswagen T1** | 1.1 |  |  | 80 | 975 |  |

### Auta z PRL

| Auto | Wersja | Moc (KM) | 0–100 (s) | Prędkość (km/h) | Masa (kg) | Rok |
|---|---|---|---|---|---|---|
| **FSO Syrena 100** | 0.7 dwusuw |  |  | 105 | 950 |  |
| **FSO Syrena 104** | 0.8 dwusuw |  |  | 120 | 950 |  |
| **FSO Warszawa 223** | 2.1 |  |  | 130 |  |  |
| **Nysa 522** | 2.1 |  |  | 105 | 1490 | 1969 |
| **FSC Żuk** | A-03, 2.1 |  |  | 95 | 1350 | 1958 |
| **Wartburg 311** | 0.9 dwusuw | 37 |  | 115 |  |  |
| **Wartburg 1.3** | czterosuw |  |  | 143 |  |  |
| **Škoda 1000 MB** | 1.0 |  |  |  | 755 |  |
| **Škoda 100** | 1.0 | 48 |  | 125 | 805 |  |
| **Škoda 105** | 1.0 |  |  | 130 | 855 |  |
| **Zastava 750** | 0.8 | 25 |  | 110 | 640 |  |
| **Zastava 1100** | 1.1 |  |  | 135 | 835 |  |
| **GAZ 69** | 2.1 4x4 |  |  |  | 1525 |  |

### Elektryki

| Auto | Wersja | Moc (KM) | 0–100 (s) | Prędkość (km/h) | Masa (kg) | Rok |
|---|---|---|---|---|---|---|
| **Škoda Enyaq** | iV 80 |  |  |  | 2090 |  |
| **Kia EV6 GT** | AWD, 77 kWh |  |  |  | 2185 |  |

### Legendy rajdów

| Auto | Wersja | Moc (KM) | 0–100 (s) | Prędkość (km/h) | Masa (kg) | Rok |
|---|---|---|---|---|---|---|
| **Ford RS200** | 1.8 Turbo |  | 6,1 |  |  |  |
| **Toyota Celica GT-Four** | 2.0 Turbo |  | 5,9 | 245 |  |  |
| **Fiat 131 Abarth Rally** | 2.0 16V |  |  | 190 | 980 |  |
| **Lancia Fulvia Coupé** | 1.6 HF |  |  | 180 | 850 |  |
| **Mitsubishi Pajero Evolution** | 3.5 V6 | 280 |  |  |  |  |
| **Nissan Pulsar GTI-R** | 2.0 Turbo |  | 5,4 |  |  |  |
| **Hyundai i20 N** | 1.6 Turbo |  | 6,2 |  |  |  |
