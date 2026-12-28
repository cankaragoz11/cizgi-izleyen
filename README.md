# Çizgi İzleyen Robot

Okul projesi: kitteki parçalarla (Arduino UNO, L298N, 4'lü kızılötesi sensör, iki katlı pleksi şasi) siyah çizgiyi izleyen robot.

Robotumuz **Versiyon 2** yerleşiminde (tekerlekler arkada, sensörler ön kenarda); koddaki ayarlar buna göre: `TABAN_HIZ 130`, `KP 30`.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| [`cizgi_izleyen/cizgi_izleyen.ino`](cizgi_izleyen/cizgi_izleyen.ino) | Arduino kodu. Arduino IDE ile açıp karta yükle. |
| [`robot.html`](robot.html) | 3D model, pist simülasyonu (5 hazır pist + kendi pistini çizme), ölçüler, parça listesi (eksikler ve toplam tutar), kablolama şeması, pisti A4 parçalara bölüp gerçek boyunda yazdırma, ayar defteri (kronometre, her turun süresi ve ayarları), sorun çözme rehberi, yarış günü kontrol listesi ve ayar menülü kod üretici (claude.ai sayfasının kaynağı). Köşedeki "Bölümler" düğmesi her bölüme götürür. |
| [`v2.html`](v2.html) | Versiyon 2: yarışma afişindeki yerleşim, farklar ve iki robotun yan yana simülasyonu. |
| [`index.html`](index.html) | GitHub Pages sürümü. `robot.html` değişince `node tools/build-index.js` ile yeniden üret. |
| [`tools/check.js`](tools/check.js) | Sayfaya gömülü kodun `.ino` ile aynı olduğunu ve satır sonlarını kontrol eder. CI bunu ve derlemeyi her push'ta çalıştırır. |

Sayfa: https://cankaragoz11.github.io/cizgi-izleyen/
claude.ai kopyası: https://claude.ai/artifact/7p15a4Bj83Es5iEGig92bk (sadece paylaşılan kişiler açabilir).

## Kodun modları

Kodun başındaki `MOD` ayarını değiştirip tekrar yükle:

- `MOD = 1` sensör testi: Seri Monitör 9600'de sensörleri gösterir, trimpot ayarı için.
- `MOD = 2` motor testi: tekerlekler havadayken motorları sırayla döndürür.
- `MOD = 0` yarış: robot çizgiyi izler.

## Düzlükte hızlanma (isteğe bağlı)

`DUZ_HIZ` 0 iken kapalıdır. `TABAN_HIZ`'dan büyük bir değer verirsen çizgi `DUZ_BEKLEME` (0,3 saniye) boyunca ortada kalınca robot yavaş yavaş o hıza çıkar, çizgi ortadan kayınca hemen `TABAN_HIZ`'a döner. Simülasyondaki köşeli pistte `DUZ_HIZ 180` ile tur 14,9 saniyeden 13,9 saniyeye iniyor; gerçek robotta henüz denenmedi, önce pisti rahat dönen bir ayar bulun.

## Bağlantılar

| Nereden | Nereye |
|---|---|
| L298N ENA / ENB | D5 / D6 (ENA ve ENB jumper'larını çıkar) |
| L298N IN1 / IN2 / IN3 / IN4 | D7 / D8 / D9 / D10 |
| L298N 12V / GND | Arduino VIN / GND |
| Sensör OUT1…OUT4 (soldan sağa) | A0…A3 |
| Sensör VCC / GND | 5V / GND |
| Pil jakı | Arduino güç jakı |

## English

A school-team line-following robot built from a standard kit: Arduino UNO (CH340), an L298N dual motor driver, a 4-channel digital IR line sensor, two 6 V 250 RPM gear motors and 6 × AA batteries.

- **Sketch:** [`cizgi_izleyen/cizgi_izleyen.ino`](cizgi_izleyen/cizgi_izleyen.ino), proportional control on a 4-sensor weighted error (weights −3, −1, 1, 3). Optionally (`DUZ_HIZ`, off by default) it speeds up on straights and drops back as soon as the line leaves the centre. If the line is lost the robot pivots toward the side it was last seen on; all four sensors black for more than 400 ms means stop. `MOD` 1 is a sensor test, `MOD` 2 a motor test (wheels in the air). Comments are in Turkish.
- **Page:** https://cankaragoz11.github.io/cizgi-izleyen/ has an exploded 3D model, a track simulator running the same rules as the sketch (five ready-made tracks, or draw your own), dimensions, a parts list that adds up the prices you type, a wiring diagram, a troubleshooting guide, a race-day checklist and a code generator for pins, speeds and gains. The page is in Turkish.
- **Wiring:** ENA D5, IN1 D7, IN2 D8, IN3 D9, IN4 D10, ENB D6 (remove the ENA/ENB jumpers), sensors left to right on A0 to A3, L298N 12 V to Arduino VIN with a common ground.

Not yet tested on the real robot.
