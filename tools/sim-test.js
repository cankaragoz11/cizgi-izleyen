// Pist testleri: node tools/sim-test.js
// robot.html'deki simülasyon kodunu olduğu gibi alır ve robotu her hazır pistte varsayılan ayarlarla sürer.
// Simülasyon ideal motor ve zemin varsayar; burada geçmek gerçek robotun da geçeceği anlamına gelmez.
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'robot.html'), 'utf8');
const a = html.indexOf("// cizgi_izleyen.ino'daki ayarlar ve kurallar"), b = html.indexOf('  const $ = (s) =>');
if (a < 0 || b < a) throw new Error('robot.html içinde simülasyon kodu bulunamadı');
const S = new Function(html.slice(a, b) + '\nreturn { AYAR, PISTLER, KAGIT, parcala, buildTrack, pistSiniri, cizimdenPist, newSim, simStep, segDist };')();

let failed = 0;
const say = (tamam, msg) => { console.log((tamam ? 'tamam ' : 'HATA  ') + msg); if (!tamam) failed++; };

// Robotu sürer: tur süreleri, çizgiden en çok ne kadar uzaklaştığı (cm) ve kaybolup kaybolmadığı
function sur(tr, saniye) {
  const sim = S.newSim(tr), sinir = S.pistSiniri(tr);
  let uzak = 0;
  for (let k = 0; k < saniye * 240 && !sim.fell; k++) {
    S.simStep(sim, tr, 1 / 240, sinir);
    if (k % 12 === 0) {
      let d = 1e9;
      for (let i = 0; i < tr.N; i++) d = Math.min(d, S.segDist(sim.x, sim.z, tr.pts[i], tr.pts[(i + 1) % tr.N]));
      uzak = Math.max(uzak, d);
    }
  }
  return { tur: sim.laps, uzak, dustu: sim.fell, kod: sim.out.kod };
}
module.exports = { S, sur };
if (require.main !== module) return;

for (const p of S.PISTLER) {
  const tr = S.buildTrack(p.nokta, p.kose), r = sur(tr, 60);
  say(!r.dustu && r.tur.length >= 3 && r.uzak < 12,
    `${p.ad}: ${Math.round(tr.len)} cm, 60 sn'de ${r.tur.length} tur, son tur ${r.tur.length ? r.tur[r.tur.length - 1].toFixed(1) : '-'} sn, çizgiden en çok ${r.uzak.toFixed(1)} cm`);
}

// Düzlükte hızlanma: açıkken de bütün pistler dönülmeli, düzlüğü olan pistte tur kısalmalı
{
  const son = (r) => r.tur[r.tur.length - 1];
  const kose = S.PISTLER.find((p) => p.ad === 'Köşeli'), yol = S.buildTrack(kose.nokta, kose.kose), once = son(sur(yol, 40));
  S.AYAR.DUZ_HIZ = 180;
  for (const p of S.PISTLER) {
    const r = sur(S.buildTrack(p.nokta, p.kose), 60);
    say(!r.dustu && r.tur.length >= 3 && r.uzak < 12, `${p.ad}, DUZ_HIZ 180: ${r.tur.length} tur, son tur ${r.tur.length ? son(r).toFixed(1) : '-'} sn, çizgiden en çok ${r.uzak.toFixed(1)} cm`);
  }
  const sonra = son(sur(yol, 40));
  say(sonra < once, `Köşeli pistte tur ${once.toFixed(2)} sn'den ${sonra.toFixed(2)} sn'ye indi`);
  S.AYAR.DUZ_HIZ = 0;
}

// Elle çizim: titrek ama kapanan bir elips pist olur; kısa ya da açık çizgi olmaz
const elips = (son) => Array.from({ length: 200 }, (_, i) => {
  const t = i / 200 * son;
  return [70 * Math.cos(t) + Math.sin(i * 2.1) * 0.6, 34 * Math.sin(t) + Math.cos(i * 1.7) * 0.6];
});
const cizim = S.cizimdenPist(elips(Math.PI * 2));
say(!!cizim.nokta, 'titrek elips pist oldu');
if (cizim.nokta) { const r = sur(S.buildTrack(cizim.nokta), 40); say(r.tur.length >= 2 && !r.dustu, `çizilen pistte ${r.tur.length} tur`); }
say(S.cizimdenPist(elips(Math.PI)).sorun === 'acik', 'yarım elips: uçlar birleşmiyor');
say(S.cizimdenPist(elips(Math.PI * 2).map((q) => [q[0] / 6, q[1] / 6])).sorun === 'kisa', 'küçük karalama: çok kısa');

// Kâğıda basılan pist: her boyda robot dönebilmeli, çizginin tamamı parçalarda olmalı, adlar tek olmalı
for (const p of S.PISTLER) for (const o of [0.6, 0.8]) {
  const tr = S.buildTrack(p.nokta.map((a) => [a[0] * o, a[1] * o]), p.kose), b = S.parcala(tr.pts), r = sur(tr, 40), yari = S.KAGIT.bant / 2;
  const icinde = (x, z) => b.sayfalar.some((s) => x >= s.x - 1e-6 && x <= s.x + b.en + 1e-6 && z >= s.z - 1e-6 && z <= s.z + b.boy + 1e-6);
  const tam = tr.pts.every((q, i) => [-yari, 0, yari].every((k) => icinde(q[0] - tr.tan[i][1] * k, q[1] + tr.tan[i][0] * k)));
  const adlar = new Set(b.sayfalar.map((s) => s.ad));
  say(tam && adlar.size === b.sayfalar.length && !r.dustu && r.tur.length >= 3 && r.uzak < 12,
    `${p.ad}, kâğıtta %${o * 100}: ${b.sayfalar.length} parça, ${r.tur.length} tur`);
}

process.exit(failed ? 1 : 0);
