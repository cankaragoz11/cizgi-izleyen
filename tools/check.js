// Depo kontrolleri (CI çalıştırır): node tools/check.js
//  1) robot.html'e gömülü Arduino kodu cizgi_izleyen.ino ile birebir aynı mı?
//     Sayfadaki kod üretici varsayılan ayarlarda bu metni verir; dosya değişirse sayfaya da gömülmeli.
//  2) Sayfa ve kod dosyaları LF satır sonlu mu? (CRLF bir kez sayfadaki bağlantıları bozmuştu.)
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let failed = 0;
const fail = (msg) => { console.error('HATA  ' + msg); failed++; };
const ok = (msg) => console.log('tamam ' + msg);

const ino = read('cizgi_izleyen/cizgi_izleyen.ino');
const html = read('robot.html');
const m = html.match(/<script type="text\/plain" id="ino-src">([\s\S]*?)<\/script>/);
if (!m) fail('robot.html içinde <script id="ino-src"> bulunamadı');
else {
  // Sayfa baştaki tek satır sonunu atıyor (textContent.replace(/^\n/, '')).
  const embedded = m[1].replace(/^\n/, '');
  if (embedded !== ino) {
    const a = embedded.split('\n'), b = ino.split('\n');
    const i = a.findIndex((line, k) => line !== b[k]);
    fail(`robot.html'deki gömülü kod .ino dosyasından farklı (ilk fark satır ${i + 1}):\n      sayfa: ${a[i]}\n      dosya: ${b[i]}`);
  } else ok('gömülü kod .ino ile aynı');
}

for (const f of ['robot.html', 'v2.html', 'index.html', 'cizgi_izleyen/cizgi_izleyen.ino', 'README.md']) {
  if (read(f).includes('\r\n')) fail(f + ' CRLF satır sonu içeriyor, LF olmalı');
  else ok(f + ' LF');
}

process.exit(failed ? 1 : 0);
