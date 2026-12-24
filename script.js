/* =====================================================================
   KANTOR BARANG HILANG
   JavaScript biasa, tanpa library. Teksnya ada di isi.js.

   1. Alat bantu
   2. Petugas di loket
   3. Memeriksa laporan
   4. Cap dan tiket
   5. Tiket jadi gambar
   6. Buku laporan
   7. Rak barang temuan
   8. Formulir
   9. Buka kantor
   ===================================================================== */
'use strict';

/* ---------- 1. Alat bantu ---------- */
const $ = (selektor, induk = document) => induk.querySelector(selektor);
const $$ = (selektor, induk = document) => [...induk.querySelectorAll(selektor)];
const tunggu = (ms) => new Promise((selesai) => setTimeout(selesai, ms));
const rapikan = (teks) => String(teks ?? '').replace(/\s+/g, ' ').trim();
const hematGerak = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const formatTanggal = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
const formatPendek = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' });
const formatJam = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
const tanggalJam = (waktu) => `${formatTanggal.format(waktu)} pukul ${formatJam.format(waktu)}`;

/* localStorage bisa diblokir (mode privat, iframe). Kalau begitu, kantor
   tetap buka, hanya saja lupa semuanya begitu halaman ditutup. */
const simpanan = {
  ambil(kunci, bawaan) {
    try {
      return JSON.parse(localStorage.getItem(`kbh-${kunci}`)) ?? bawaan;
    } catch {
      return bawaan;
    }
  },
  taruh(kunci, nilai) {
    try {
      localStorage.setItem(`kbh-${kunci}`, JSON.stringify(nilai));
    } catch { /* tidak apa-apa */ }
  },
};

/* Bikin elemen dengan aman: isinya selalu teks, tidak pernah HTML. */
function buat(tag, atribut = {}, ...anak) {
  const elemen = document.createElement(tag);
  for (const [nama, nilai] of Object.entries(atribut)) {
    if (nilai === false || nilai == null) continue;
    elemen.setAttribute(nama, nilai === true ? '' : nilai);
  }
  elemen.append(...anak);
  return elemen;
}

/* Acak yang bisa diulang: benih yang sama, hasil yang sama. */
function acakTetap(benih) {
  let n = benih >>> 0;
  return () => {
    n = (n + 0x6d2b79f5) >>> 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const el = {
  papan: $('#papan'),
  hurufG: $('#huruf-g'),
  loket: $('#loket'),
  ucapan: $('#ucapan'),
  tumpukan: $('#tumpukan'),
  formulir: $('#formulir'),
  barang: $('#f-barang'),
  galat: $('#galat-barang'),
  artiPanik: $('#arti-panik'),
  serahkan: $('#tombol-serahkan'),
  tiket: $('#tiket'),
  tiketJudul: $('#tiket-judul'),
  cap: $('#cap'),
  unduh: $('#tombol-unduh'),
  bagikan: $('#tombol-bagikan'),
  hening: $('#hening'),
  jumlah: $('#jumlah-laporan'),
  ringkas: $('#buku-ringkas'),
  daftar: $('#buku-daftar'),
  bukuKosong: $('#buku-kosong'),
  rak: $('#rak-daftar'),
  suara: $('#tombol-suara'),
  singkat: $('#kabar-singkat'),
};

/* Data lama yang rusak atau diubah orang tidak boleh bikin kantor tutup. */
const daftarDari = (kunci) => {
  const nilai = simpanan.ambil(kunci, []);
  return Array.isArray(nilai) ? nilai : [];
};
const laporanUtuh = (l) => l && typeof l.barang === 'string' && Number.isFinite(l.waktu)
  && ['dicari', 'ketemu', 'ditolak'].includes(l.status);

const kantor = {
  laporan: daftarDari('laporan').filter(laporanUtuh),
  urut: Number(simpanan.ambil('urut', 0)) || 0,
  diambil: new Set(daftarDari('rak')),
  suara: simpanan.ambil('suara', true) !== false,
  tiketTampil: null, // laporan yang tiketnya sedang tampil
};

/* ---------- 2. Petugas di loket ---------- */
function ucap(teks, wajah = 'datar') {
  el.loket.dataset.wajah = wajah;
  if (el.ucapan.textContent === teks) return;
  el.ucapan.textContent = teks;
  el.ucapan.classList.remove('baru');
  void el.ucapan.offsetWidth; // supaya animasinya mulai lagi dari awal
  el.ucapan.classList.add('baru');
}

function putarJam() {
  const kini = new Date();
  const menit = kini.getMinutes();
  $('#jarum-menit').setAttribute('transform', `rotate(${menit * 6})`);
  $('#jarum-jam').setAttribute('transform', `rotate(${(kini.getHours() % 12) * 30 + menit / 2})`);
}

let audio = null;
function siapkanSuara() {
  if (!kantor.suara) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  } catch {
    audio = null;
  }
}

/* Bunyi cap kena meja: satu dentum rendah ditambah gesekan kertas. */
function bunyiCap() {
  navigator.vibrate?.(35);
  if (!kantor.suara || !audio) return;
  const t = audio.currentTime;

  const dentum = audio.createOscillator();
  const kerasDentum = audio.createGain();
  dentum.frequency.setValueAtTime(150, t);
  dentum.frequency.exponentialRampToValueAtTime(46, t + 0.13);
  kerasDentum.gain.setValueAtTime(0.55, t);
  kerasDentum.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
  dentum.connect(kerasDentum).connect(audio.destination);
  dentum.start(t);
  dentum.stop(t + 0.22);

  const lama = Math.floor(audio.sampleRate * 0.07);
  const buffer = audio.createBuffer(1, lama, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < lama; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / lama) ** 2;
  const gesek = audio.createBufferSource();
  const saring = audio.createBiquadFilter();
  const kerasGesek = audio.createGain();
  gesek.buffer = buffer;
  saring.type = 'lowpass';
  saring.frequency.value = 1100;
  kerasGesek.gain.value = 0.35;
  gesek.connect(saring).connect(kerasGesek).connect(audio.destination);
  gesek.start(t);
}

/* ---------- 3. Memeriksa laporan ---------- */
function buatPola(kata) {
  const pilihan = [...kata]
    .sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[-\\^$*+?.()|[\]{}]/g, '\\$&').replace(/ /g, '\\s+'))
    .join('|');
  return new RegExp(`(?:^|[^a-z0-9])(${pilihan})(?:ku|mu|nya)?(?![a-z0-9])`, 'i');
}

const DAFTAR_POLA = [
  ...KATEGORI.map((data) => ({ jenis: 'dicari', data, pola: buatPola(data.kata) })),
  ...BARANG.map((data) => ({ jenis: 'barang', data, pola: buatPola(data.kata) })),
  { jenis: 'hewan', data: HEWAN, pola: buatPola(HEWAN.kata) },
];

/* Kata yang muncul paling depan menentukan golongannya. Kalau mulainya
   sama, yang paling panjang yang dipakai ("jam tidur" menang atas "jam"). */
function kenali(barang) {
  let terbaik = null;
  for (const { jenis, data, pola } of DAFTAR_POLA) {
    const cocok = pola.exec(barang);
    if (!cocok) continue;
    const mulai = cocok.index + cocok[0].toLowerCase().indexOf(cocok[1].toLowerCase());
    const panjang = cocok[1].length;
    if (!terbaik || mulai < terbaik.mulai || (mulai === terbaik.mulai && panjang > terbaik.panjang)) {
      terbaik = { jenis, data, mulai, panjang };
    }
  }
  return terbaik ?? { jenis: 'dicari', data: UMUM };
}

/* Tulisan yang tidak boleh dijadikan bahan bercanda. */
function cekHening({ nama = '', barang = '', lokasi = '', ciri = '' }) {
  const semua = [barang, ciri, lokasi, nama].join(' . ');
  return HENING.find((lembar) => lembar.pola.test(lembar.di === 'barang' ? barang : semua));
}

function sebut(teks, barang) {
  const bersih = barang.replace(/[\s.,;:!?]+$/, '') || barang;
  const besar = bersih.charAt(0).toUpperCase() + bersih.slice(1);
  const kecil = /^\p{Lu}\p{Ll}/u.test(bersih) ? bersih.charAt(0).toLowerCase() + bersih.slice(1) : bersih;
  return teks.replaceAll('{X}', () => besar).replaceAll('{x}', () => kecil);
}

/* Jawaban digilir per kategori, jadi lapor hal yang sama dua kali
   tidak langsung dapat catatan yang sama. */
function giliran(id) {
  const catatan = simpanan.ambil('giliran', {});
  const ke = Number.isInteger(catatan[id]) ? catatan[id] + 1 : Math.floor(Math.random() * 6);
  simpanan.taruh('giliran', { ...catatan, [id]: ke });
  return ke;
}

function buatLaporan(isian) {
  const waktu = Date.now();
  const { jenis, data } = kenali(isian.barang);
  const ditolak = jenis !== 'dicari';
  const laporan = {
    id: `${waktu}-${Math.floor(Math.random() * 1e6)}`,
    waktu,
    status: ditolak ? 'ditolak' : 'dicari',
    ketemuPada: null,
    nomor: 'Tidak diberi nomor',
    ...isian,
  };

  if (ditolak) {
    laporan.catatan = sebut(jenis === 'hewan' ? data.catatan : TOLAK.catatan, isian.barang);
    const dicuri = DICURI.pola.test([isian.barang, isian.lokasi, isian.ciri].join(' '));
    laporan.saran = dicuri ? DICURI.saran : data.saran;
    return laporan;
  }

  kantor.urut += 1;
  simpanan.taruh('urut', kantor.urut);
  const d = new Date(waktu);
  const duaAngka = (n) => String(n).padStart(2, '0');
  laporan.nomor = `BH-${duaAngka(d.getDate())}${duaAngka(d.getMonth() + 1)}${duaAngka(d.getFullYear() % 100)}-${String(kantor.urut).padStart(3, '0')}`;

  const ke = giliran(data.id);
  laporan.catatan = sebut(data.catatan[ke % data.catatan.length], isian.barang);
  if (isian.sejak === 'Tidak yakin pernah punya') laporan.catatan += ` ${BELUM_PERNAH_PUNYA}`;
  laporan.dugaan = data.dugaan[(ke + Math.floor(ke / 3)) % data.dugaan.length];
  laporan.peluang = data.peluang;
  laporan.saran = data.saran[ke % data.saran.length];
  laporan.tangani = KEPANIKAN[isian.panik - 1].tangani;
  return laporan;
}

/* ---------- 4. Cap dan tiket ---------- */
const CAP = {
  dicari: { teks: 'MASIH DICARI', warna: '#4B32A6', status: 'Masih dicari' },
  ketemu: { teks: 'SUDAH KETEMU', warna: '#0B614E', status: 'Sudah ketemu' },
  ditolak: { teks: 'SALAH KANTOR', warna: '#B3202E', status: 'Salah kantor' },
};

const hurufSiap = () => Promise.all([
  document.fonts.load('800 40px Archivo'),
  document.fonts.load('400 40px "Courier Prime"'),
  document.fonts.load('700 40px "Courier Prime"'),
]).catch(() => {});

/* Teks di sepanjang lingkaran. Ukurannya mengecil sampai muat di busur,
   supaya tidak tertutup pita di tengah cap. */
function teksMelingkar(ctx, teks, tengah, jari, spasi, diAtas) {
  const huruf = [...teks];
  const muat = 2.36; // radian
  let ukuran = 44;
  let lebar;
  let busur;
  do {
    ukuran -= 1;
    ctx.font = `750 ${ukuran}px Archivo, Arial, sans-serif`;
    lebar = huruf.map((h) => ctx.measureText(h).width + spasi);
    busur = lebar.reduce((a, b) => a + b, 0) / jari;
  } while (busur > muat && ukuran > 16);
  const arah = diAtas ? 1 : -1;
  let sudut = arah * (-Math.PI / 2 - busur / 2);
  huruf.forEach((h, i) => {
    const langkah = lebar[i] / jari;
    const posisi = sudut + (arah * langkah) / 2;
    ctx.save();
    ctx.translate(tengah + Math.cos(posisi) * jari, tengah + Math.sin(posisi) * jari);
    ctx.rotate(posisi + (arah * Math.PI) / 2);
    ctx.fillText(h, 0, 0);
    ctx.restore();
    sudut += arah * langkah;
  });
}

/* Menggambar cap bundar ke canvas 640 x 640. Dipakai untuk tiket di
   halaman dan untuk tiket yang diunduh, jadi hasilnya selalu sama. */
function gambarCap(kanvas, laporan) {
  const { teks, warna } = CAP[laporan.status];
  const ctx = kanvas.getContext('2d');
  const T = 320;
  const lingkaran = (jari, tebal) => {
    ctx.lineWidth = tebal;
    ctx.beginPath();
    ctx.arc(T, T, jari, 0, Math.PI * 2);
    ctx.stroke();
  };

  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, 640, 640);
  ctx.fillStyle = ctx.strokeStyle = warna;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  lingkaran(300, 13);
  lingkaran(276, 5);
  lingkaran(196, 5);
  teksMelingkar(ctx, 'KANTOR BARANG HILANG', T, 236, 3, true);
  teksMelingkar(ctx, 'KHUSUS YANG BUKAN BARANG', T, 236, 3, false);

  // lambang kantor: kotak yang isinya tidak ada
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.setLineDash([13, 14]);
  ctx.strokeRect(T - 38, 153, 76, 72);
  ctx.setLineDash([]);
  ctx.font = '750 38px Archivo, Arial, sans-serif';
  ctx.fillText(formatPendek.format(laporan.ketemuPada ?? laporan.waktu).toUpperCase(), T, 424);
  ctx.font = '750 30px Archivo, Arial, sans-serif';
  ctx.fillText(String(new Date(laporan.ketemuPada ?? laporan.waktu).getFullYear()), T, 462);

  // pita status melintang di tengah
  ctx.clearRect(0, T - 73, 640, 146);
  ctx.fillRect(6, T - 66, 628, 11);
  ctx.fillRect(6, T + 55, 628, 11);
  let besar = 104;
  do {
    besar -= 2;
    // browser yang tidak kenal "condensed" mengabaikan baris kedua
    ctx.font = `900 ${besar}px Archivo, Arial, sans-serif`;
    ctx.font = `900 condensed ${besar}px Archivo, "Arial Narrow", Arial, sans-serif`;
  } while (ctx.measureText(teks).width > 604 && besar > 40);
  ctx.fillText(teks, T, T + 5);

  // tinta tidak pernah rata: titik kosong dan sisi yang kurang kena
  const acak = acakTetap(laporan.waktu % 2147483647);
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 1500; i++) {
    ctx.globalAlpha = 0.25 + acak() * 0.6;
    ctx.beginPath();
    ctx.arc(acak() * 640, acak() * 640, 0.6 + acak() ** 3 * 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const arahPudar = acak() * Math.PI * 2;
  const px = T + Math.cos(arahPudar) * 300;
  const py = T + Math.sin(arahPudar) * 300;
  const pudar = ctx.createRadialGradient(px, py, 20, px, py, 330);
  pudar.addColorStop(0, 'rgb(0 0 0 / .5)');
  pudar.addColorStop(1, 'rgb(0 0 0 / 0)');
  ctx.fillStyle = pudar;
  ctx.fillRect(0, 0, 640, 640);
  ctx.globalCompositeOperation = 'source-over';
}

/* HP hanya mengizinkan "bagikan" sesaat setelah tombol disentuh, jadi
   gambarnya disiapkan lebih dulu, bukan setelah tombolnya ditekan. */
let bisaBagikan = false;
let berkasSiap = null;
let waktuSiapkan = 0;
function siapkanBerkas(laporan) {
  berkasSiap = null;
  clearTimeout(waktuSiapkan);
  if (!bisaBagikan) return;
  waktuSiapkan = setTimeout(async () => {
    const berkas = await berkasTiket(laporan).catch(() => null);
    if (kantor.tiketTampil === laporan) berkasSiap = berkas;
  }, 1500);
}

function isiTiket(laporan) {
  const ditolak = laporan.status === 'ditolak';
  const tulis = (nama, teks) => { $(`[data-tiket="${nama}"]`, el.tiket).textContent = teks ?? ''; };

  kantor.tiketTampil = laporan;
  el.tiket.dataset.jenis = laporan.status;
  el.tiketJudul.textContent = ditolak ? 'Laporan dikembalikan' : 'Tanda terima';
  tulis('nomor', laporan.nomor);
  tulis('waktu', tanggalJam(laporan.waktu));
  tulis('status', `Status: ${CAP[laporan.status].status}`);
  tulis('barang', laporan.barang);
  for (const kolom of ['nama', 'lokasi', 'sejak', 'ciri']) tulis(kolom, laporan[kolom] || KOSONG[kolom]);
  for (const kolom of ['tangani', 'catatan', 'dugaan', 'peluang', 'saran']) tulis(kolom, laporan[kolom]);
  tulis('label-saran', ditolak ? 'Saran kami' : 'Sambil menunggu');
  for (const baris of $$('[data-baris]', el.tiket)) baris.hidden = ditolak;
  gambarCap(el.cap, laporan);
  siapkanBerkas(laporan);
}

/* Hanya satu lembar yang tampil: 'formulir', 'tiket', atau 'hening'. */
function tampilkanLembar(nama) {
  el.formulir.hidden = nama !== 'formulir';
  el.tiket.hidden = nama !== 'tiket';
  el.hening.hidden = nama !== 'hening';
  const pinkTerpakai = nama === 'tiket' && kantor.tiketTampil?.status !== 'ditolak';
  el.tumpukan.dataset.lembar = pinkTerpakai ? 'tiket' : nama === 'tiket' ? 'ditolak' : nama;
}

/* Gulir ke atas lembar kalau bagian atasnya tidak kelihatan. */
async function gulirKeLembar(lembar) {
  const batas = parseFloat(getComputedStyle(lembar).scrollMarginTop) || 0;
  const atas = lembar.getBoundingClientRect().top;
  if (atas >= batas - 4 && atas < innerHeight * 0.45) return;
  lembar.scrollIntoView({ block: 'start' });
  if (!hematGerak()) await tunggu(420);
}

async function capkan(laporan) {
  const ditolak = laporan.status === 'ditolak';
  el.serahkan.disabled = true;
  ucap(UCAPAN.proses, 'cap');
  await hurufSiap();
  isiTiket(laporan);

  if (hematGerak()) {
    tampilkanLembar('tiket');
    el.tiket.scrollIntoView({ block: 'start' });
    bunyiCap();
  } else {
    await gulirKeLembar(el.formulir);
    el.cap.style.visibility = 'hidden';
    if (ditolak) {
      // lembar putihnya tidak diterima, langsung dicap merah dan dikembalikan
      tampilkanLembar('tiket');
      await tunggu(260);
    } else {
      // lembar putih masuk ke loket, salinan merah mudanya tinggal di tangan pelapor
      el.tumpukan.dataset.lembar = 'tiket';
      el.tiket.hidden = false;
      el.formulir.classList.add('diserahkan');
      await tunggu(470);
    }
    el.cap.style.visibility = '';
    el.loket.classList.add('mengecap');
    el.tiket.classList.add('dicap');
    await tunggu(400);
    bunyiCap();
    await tunggu(560);
    tampilkanLembar('tiket');
    el.formulir.classList.remove('diserahkan');
    el.tiket.classList.remove('dicap');
    el.loket.classList.remove('mengecap');
  }

  el.serahkan.disabled = false;
  el.formulir.reset();
  tandaiPanik(false);
  ucap(ditolak ? UCAPAN.tolak : UCAPAN.selesai, ditolak ? 'datar' : 'lirik');
  el.tiketJudul.focus({ preventScroll: true });
}

function tampilkanHening(lembar) {
  $('#hening-judul').textContent = lembar.judul;
  $('#hening-isi').replaceChildren(...lembar.paragraf.map((teks) => buat('p', {}, teks)));
  $('#hening-tautan').replaceChildren(...lembar.tautan.map(({ teks, ke }) => (
    buat('a', { class: 'tombol utama', href: ke, rel: 'noopener', target: ke.startsWith('http') && '_blank' }, teks)
  )));
  tampilkanLembar('hening');
  ucap(UCAPAN.hening, 'lembut');
  gulirKeLembar(el.hening);
  $('#hening-judul').focus({ preventScroll: true });
}

function kembaliKeFormulir() {
  if (el.serahkan.disabled) return; // sedang dicap
  if (el.formulir.hidden) {
    el.formulir.reset();
    tandaiPanik(false);
    tandaiGalat(false);
    tampilkanLembar('formulir');
    ucap(UCAPAN.awal);
  }
  gulirKeLembar(el.formulir);
  el.barang.focus({ preventScroll: true });
}

/* ---------- 5. Tiket jadi gambar ---------- */
function potongBaris(ctx, teks, lebar) {
  const baris = [];
  let kini = '';
  for (const kata of teks.split(' ')) {
    const coba = kini ? `${kini} ${kata}` : kata;
    if (ctx.measureText(coba).width <= lebar) {
      kini = coba;
      continue;
    }
    if (kini) baris.push(kini);
    let sisa = [...kata];
    while (ctx.measureText(sisa.join('')).width > lebar) {
      let n = sisa.length - 1;
      while (n > 1 && ctx.measureText(sisa.slice(0, n).join('')).width > lebar) n -= 1;
      baris.push(sisa.slice(0, n).join(''));
      sisa = sisa.slice(n);
    }
    kini = sisa.join('');
  }
  if (kini) baris.push(kini);
  return baris;
}

function gambarTiket(laporan) {
  const L = 1080;
  const kertasX = 60;
  const kertasY = 206;
  const kertasL = L - kertasX * 2;
  const dalam = 54;
  const kiri = kertasX + dalam;
  const kanan = kertasX + kertasL - dalam;
  const tinta = '#241A4D';
  const ungu = '#4B32A6';
  const cetak = 'Archivo, Arial, sans-serif';
  const ketik = '"Courier Prime", "Courier New", monospace';
  const ditolak = laporan.status === 'ditolak';

  const kanvas = document.createElement('canvas');
  kanvas.width = L;
  kanvas.height = 10;
  const ctx = kanvas.getContext('2d');

  // Putaran pertama: susun semuanya dulu supaya tingginya ketahuan.
  const goresan = [];
  const teks = (isi, x, y, font, warna, rata = 'left') => goresan.push(() => {
    ctx.font = font;
    ctx.fillStyle = warna;
    ctx.textAlign = rata;
    ctx.fillText(isi, x, y);
  });
  const garis = (y, tebal, warna = tinta) => goresan.push(() => {
    ctx.fillStyle = warna;
    ctx.fillRect(kiri, y, kanan - kiri, tebal);
  });

  let y = kertasY + 124;
  const judul = ditolak ? ['Laporan', 'dikembalikan'] : ['Tanda terima'];
  for (const baris of judul) {
    teks(baris, kiri, y, `800 ${ditolak ? 64 : 72}px ${cetak}`, tinta);
    y += 66;
  }
  y += ditolak ? -4 : 6;
  teks(laporan.nomor, kiri, y, `700 ${ditolak ? 36 : 46}px ${ketik}`, ungu);
  y += 48;
  teks(tanggalJam(laporan.waktu), kiri, y, `400 32px ${ketik}`, ungu);
  y = Math.max(y + 62, kertasY + 404);
  garis(y, 9);
  garis(y + 14, 3);
  y += 26;

  const data = [
    ['Pelapor', laporan.nama || KOSONG.nama],
    ['Yang hilang', laporan.barang, true],
    ['Terakhir terlihat', laporan.lokasi || KOSONG.lokasi],
    ['Hilang sejak', laporan.sejak || KOSONG.sejak],
    ['Ciri-ciri', laporan.ciri || KOSONG.ciri],
    ...(ditolak ? [] : [['Penanganan', laporan.tangani]]),
  ];
  const catatan = ditolak
    ? [['Catatan petugas', laporan.catatan], ['Saran kami', laporan.saran]]
    : [
      ['Catatan petugas', laporan.catatan],
      ['Dugaan lokasi', laporan.dugaan],
      ['Peluang ketemu', laporan.peluang],
      ['Sambil menunggu', laporan.saran],
    ];

  const isiX = kiri + 286;
  const baris = (label, isi, besar, bergaris) => {
    const ukuran = besar ? 54 : 36;
    const jarak = besar ? 58 : 45;
    const font = `${besar ? 700 : 400} ${ukuran}px ${ketik}`;
    ctx.font = font;
    const potongan = potongBaris(ctx, isi, kanan - isiX);
    y += besar ? 60 : 50;
    teks(label, kiri, y, `600 30px ${cetak}`, tinta);
    potongan.forEach((p, i) => teks(p, isiX, y + i * jarak, font, ungu));
    y += (potongan.length - 1) * jarak + (besar ? 24 : 20);
    if (bergaris) garis(y, 2, 'rgb(36 26 77 / .22)');
  };
  for (const [label, isi, besar] of data) baris(label, isi, besar, true);
  y += 14;
  for (const [label, isi] of catatan) baris(label, isi, false, false);

  y += 26;
  const parafY = y;
  goresan.push(() => {
    ctx.save();
    ctx.translate(kanan - 262, parafY - 4);
    ctx.scale(1.18, 1.18);
    ctx.strokeStyle = ungu;
    ctx.lineWidth = 2.8;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.stroke(new Path2D($('#bentuk-paraf').getAttribute('d')));
    ctx.restore();
  });
  y += 116;
  teks('Bu Sirna, Loket 3', kanan, y, `600 30px ${cetak}`, tinta, 'right');
  y += 54;

  const kertasT = Math.max(y - kertasY, 1350 - kertasY - 128);
  kanvas.height = kertasY + kertasT + 128;

  // Putaran kedua: baru digambar.
  ctx.fillStyle = '#E1EEE7';
  ctx.fillRect(0, 0, L, kanvas.height);
  ctx.fillStyle = '#5F9F91';
  ctx.fillRect(0, 306, L, 14);
  ctx.fillStyle = '#93C7BA';
  ctx.fillRect(0, 320, L, kanvas.height);

  // papan nama satu baris, tetap tanpa huruf G (kecuali sudah dipasang lagi)
  ctx.font = `850 55px ${cetak}`;
  ctx.font = `850 expanded 55px ${cetak}`;
  ctx.fillStyle = tinta;
  ctx.textAlign = 'left';
  const papan = 'KANTOR BARANG HILAN';
  const skala = Math.min(1, (kertasL - 60) / ctx.measureText(papan).width);
  const ukuranPapan = 55 * skala;
  ctx.font = ctx.font.replace('55px', `${ukuranPapan}px`);
  ctx.fillText(papan, kertasX, 132);
  ctx.save();
  ctx.translate(kertasX + ctx.measureText(papan).width, 132 - ukuranPapan * 0.686);
  ctx.scale(ukuranPapan / 1000, ukuranPapan / 1000);
  const hurufG = new Path2D($('#bentuk-g').getAttribute('d'));
  if (kantor.diambil.has('huruf-g')) {
    ctx.fill(hurufG);
  } else {
    ctx.strokeStyle = tinta;
    ctx.lineWidth = 34;
    ctx.setLineDash([80, 64]);
    ctx.stroke(hurufG);
  }
  ctx.restore();

  const lembar = (warna, geserX, geserY, putar) => {
    ctx.save();
    ctx.translate(L / 2 + geserX, kertasY + kertasT / 2 + geserY);
    ctx.rotate((putar * Math.PI) / 180);
    ctx.shadowColor = 'rgb(36 26 77 / .28)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = warna;
    ctx.fillRect(-kertasL / 2, -kertasT / 2, kertasL, kertasT);
    ctx.restore();
  };
  lembar('#F7DF72', 12, 15, 0.5);
  if (ditolak) lembar('#F7C2CE', 5, 8, -0.3);
  lembar(ditolak ? '#FFFFFF' : '#F7C2CE', 0, 0, 0);

  ctx.textBaseline = 'alphabetic';
  goresan.forEach((gores) => gores());

  const cap = document.createElement('canvas');
  cap.width = cap.height = 640;
  gambarCap(cap, laporan);
  ctx.save();
  ctx.translate(kanan - 162, kertasY + 208);
  ctx.rotate((-9 * Math.PI) / 180);
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(cap, -196, -196, 392, 392);
  ctx.restore();

  const diInternet = /^https?:$/.test(location.protocol) && /\.[a-z]{2,}$/i.test(location.hostname);
  const alamat = diInternet ? (location.host + location.pathname).replace(/(index\.html)?$/, '').replace(/\/$/, '') : '';
  ctx.font = `650 32px ${cetak}`;
  ctx.fillStyle = tinta;
  ctx.textAlign = 'left';
  ctx.fillText(alamat || 'Khusus yang bukan barang.', kertasX, kanvas.height - 48);
  return kanvas;
}

async function berkasTiket(laporan) {
  await hurufSiap();
  const blob = await new Promise((selesai) => gambarTiket(laporan).toBlob(selesai, 'image/png'));
  const nama = laporan.status === 'ditolak' ? 'tiket-salah-kantor.png' : `tiket-${laporan.nomor}.png`;
  return new File([blob], nama, { type: 'image/png' });
}

async function unduhTiket() {
  if (!kantor.tiketTampil) return;
  el.unduh.disabled = true;
  try {
    const berkas = await berkasTiket(kantor.tiketTampil);
    const alamat = URL.createObjectURL(berkas);
    const tautan = buat('a', { href: alamat, download: berkas.name });
    document.body.append(tautan);
    tautan.click();
    tautan.remove();
    setTimeout(() => URL.revokeObjectURL(alamat), 10000);
    kabari('Tiket diunduh.');
  } catch {
    kabari('Tiket gagal diunduh. Coba screenshot saja.');
  }
  el.unduh.disabled = false;
}

async function bagikanTiket() {
  if (!kantor.tiketTampil) return;
  try {
    const berkas = berkasSiap ?? await berkasTiket(kantor.tiketTampil);
    await navigator.share({
      files: [berkas],
      text: `${sebut('Aku baru lapor kehilangan {x} di Kantor Barang Hilang.', kantor.tiketTampil.barang)} ${location.href.split('#')[0]}`,
    });
  } catch (galat) {
    if (galat.name !== 'AbortError') kabari('Tiket gagal dibagikan. Coba unduh dulu.');
  }
}

/* ---------- 6. Buku laporan ---------- */
const simpanLaporan = () => simpanan.taruh('laporan', kantor.laporan);

/* Semua kabar sampai saat ini, yang terbaru di atas. */
function kabarLaporan(laporan) {
  if (laporan.status === 'ditolak') return [{ waktu: laporan.waktu, kabar: KABAR_TOLAK }];
  const sampai = laporan.ketemuPada ?? Date.now();
  const daftar = LACAK
    .map(({ menit, kabar }) => ({ waktu: laporan.waktu + menit * 60000, kabar }))
    .filter(({ waktu }) => waktu <= sampai);
  if (laporan.ketemuPada) daftar.push({ waktu: laporan.ketemuPada, kabar: KABAR_KETEMU });
  return daftar.reverse();
}

function tulisKabar(kartu, laporan) {
  const kabar = kabarLaporan(laporan);
  if (kartu.dataset.kabar === String(kabar.length)) return;
  kartu.dataset.kabar = kabar.length;
  $('.berkas-kabar', kartu).textContent = kabar[0].kabar;
  $('.lacak', kartu).replaceChildren(...kabar.map((k) => buat('li', {},
    buat('time', { datetime: new Date(k.waktu).toISOString() }, `${formatPendek.format(k.waktu)}, ${formatJam.format(k.waktu)}`),
    buat('span', {}, k.kabar),
  )));
}

function buatKartu(laporan) {
  const idLacak = `lacak-${laporan.id}`;
  const tombol = (aksi, teks, atribut = {}) => buat('button', {
    type: 'button', class: 'tombol-teks', 'data-aksi': aksi, 'aria-label': `${teks}: ${laporan.barang}`, ...atribut,
  }, teks);

  const aksi = [];
  if (laporan.status === 'dicari') aksi.push(tombol('ketemu', 'Sudah ketemu'));
  if (laporan.status === 'ketemu') aksi.push(tombol('hilang-lagi', 'Hilang lagi'));
  if (laporan.status !== 'ditolak') aksi.push(tombol('lacak', 'Lacak', { 'aria-expanded': 'false', 'aria-controls': idLacak }));
  aksi.push(tombol('lihat', 'Lihat tiket'), tombol('hapus', 'Hapus'));

  const kartu = buat('li', { class: 'berkas', 'data-id': laporan.id, 'data-status': laporan.status },
    buat('div', { class: 'berkas-utama' },
      buat('h3', { class: 'berkas-nama' }, laporan.barang),
      buat('p', { class: 'berkas-nomor' }, `${laporan.nomor}, ${tanggalJam(laporan.waktu)}`),
      buat('p', { class: 'berkas-kabar' }),
    ),
    buat('p', { class: 'berkas-status' }, CAP[laporan.status].status),
    buat('div', { class: 'berkas-aksi' }, ...aksi),
    buat('ol', { class: 'lacak', id: idLacak, hidden: true }),
  );
  tulisKabar(kartu, laporan);
  return kartu;
}

function gambarBuku() {
  const terbuka = new Set($$('.lacak:not([hidden])', el.daftar).map((d) => d.id));
  el.daftar.replaceChildren(...kantor.laporan.map(buatKartu));
  for (const id of terbuka) bukaLacak(document.getElementById(id), true);

  const total = kantor.laporan.length;
  const ketemu = kantor.laporan.filter((l) => l.status === 'ketemu').length;
  el.jumlah.textContent = total;
  el.bukuKosong.hidden = total > 0;
  el.ringkas.textContent = total
    ? `${total} laporan, ${ketemu ? `${ketemu} sudah ketemu` : 'belum ada yang ketemu'}. Statusnya jalan terus walau halaman ini ditutup.`
    : '';
}

function bukaLacak(daftar, buka) {
  if (!daftar) return;
  daftar.hidden = !buka;
  $('[data-aksi="lacak"]', daftar.closest('.berkas'))?.setAttribute('aria-expanded', String(buka));
}

function fokusKartu(id, aksi) {
  $(`.berkas[data-id="${id}"] [data-aksi="${aksi}"]`, el.daftar)?.focus({ preventScroll: true });
}

const AKSI_BUKU = {
  lacak(laporan, kartu) {
    const daftar = $('.lacak', kartu);
    bukaLacak(daftar, daftar.hidden);
  },
  async lihat(laporan) {
    if (el.serahkan.disabled) return; // sedang mengecap yang lain
    await hurufSiap();
    isiTiket(laporan);
    tampilkanLembar('tiket');
    ucap(UCAPAN.lama, 'lirik');
    el.tiket.scrollIntoView({ block: 'start' });
    el.tiketJudul.focus({ preventScroll: true });
  },
  ketemu(laporan) {
    laporan.status = 'ketemu';
    laporan.ketemuPada = Date.now();
    siapkanSuara();
    bunyiCap();
    ucap(UCAPAN.ketemu, 'lembut');
    kabari(UCAPAN.ketemu);
    perbaruiLaporan(laporan);
    fokusKartu(laporan.id, 'hilang-lagi');
  },
  'hilang-lagi'(laporan) {
    laporan.status = 'dicari';
    laporan.ketemuPada = null;
    kabari('Dibuka lagi. Kami sudah menduga.');
    perbaruiLaporan(laporan);
    fokusKartu(laporan.id, 'ketemu');
  },
  hapus(laporan) {
    const posisi = kantor.laporan.indexOf(laporan);
    kantor.laporan.splice(posisi, 1);
    simpanLaporan();
    gambarBuku();
    if (kantor.tiketTampil === laporan && !el.tiket.hidden) {
      tampilkanLembar('formulir');
      ucap(UCAPAN.awal);
    }
    const tetangga = kantor.laporan[Math.min(posisi, kantor.laporan.length - 1)];
    if (tetangga) fokusKartu(tetangga.id, 'hapus');
    kabari('Laporan dihapus.', 'Batalkan', () => {
      kantor.laporan.splice(posisi, 0, laporan);
      simpanLaporan();
      gambarBuku();
      fokusKartu(laporan.id, 'hapus');
    });
  },
};

function perbaruiLaporan(laporan) {
  simpanLaporan();
  gambarBuku();
  if (kantor.tiketTampil === laporan) isiTiket(laporan);
}

/* ---------- Kabar singkat di bawah layar ---------- */
let waktuKabar = 0;
function kabari(teks, tombol, lakukan) {
  clearTimeout(waktuKabar);
  const isi = [buat('span', {}, teks)];
  if (tombol) {
    const t = buat('button', { type: 'button' }, tombol);
    t.addEventListener('click', () => {
      el.singkat.classList.remove('tampil');
      lakukan();
    });
    isi.push(t);
  }
  el.singkat.replaceChildren(...isi);
  el.singkat.classList.add('tampil');
  waktuKabar = setTimeout(() => el.singkat.classList.remove('tampil'), tombol ? 7000 : 3200);
}

/* ---------- 7. Rak barang temuan ---------- */
const SVG = 'http://www.w3.org/2000/svg';

function buatTemuan(temuan) {
  const gambar = document.createElementNS(SVG, 'svg');
  gambar.setAttribute('viewBox', '0 0 160 150');
  gambar.setAttribute('aria-hidden', 'true');
  const pakai = document.createElementNS(SVG, 'use');
  pakai.setAttribute('href', `#wadah-${temuan.gambar}`);
  gambar.append(pakai);

  const catatan = buat('p', { 'aria-live': 'polite' });
  const tombol = buat('button', { type: 'button', class: 'tombol-teks' });
  const butir = buat('li', { class: 'temuan' },
    buat('div', { class: 'wadah' }, gambar),
    buat('div', { class: 'temuan-papan' }),
    buat('div', { class: 'temuan-isi' }, buat('h3', {}, temuan.nama), catatan, tombol),
  );

  const perbarui = () => {
    const sudah = kantor.diambil.has(temuan.id);
    butir.classList.toggle('diambil', sudah);
    catatan.textContent = sudah ? temuan.diambil : temuan.catatan;
    tombol.textContent = sudah ? 'Kembalikan ke rak' : (temuan.tombol ?? 'Ini punyaku');
    tombol.setAttribute('aria-label', `${tombol.textContent}: ${temuan.nama}`);
  };
  tombol.addEventListener('click', () => {
    const sudah = kantor.diambil.has(temuan.id);
    if (sudah) kantor.diambil.delete(temuan.id);
    else kantor.diambil.add(temuan.id);
    simpanan.taruh('rak', [...kantor.diambil]);
    perbarui();
    if (temuan.id === 'huruf-g') pasangHurufG(!sudah);
  });
  perbarui();
  return butir;
}

/* Satu-satunya barang di kantor ini: huruf yang copot dari papan nama. */
async function pasangHurufG(dipasang) {
  if (!dipasang) {
    aturPapan();
    ucap(UCAPAN.hurufHilang);
    return;
  }
  scrollTo({ top: 0 });
  await tunggu(hematGerak() ? 0 : 650);
  el.papan.classList.add('baru-lengkap');
  aturPapan();
  ucap(UCAPAN.hurufPulang, 'lembut');
  siapkanSuara();
  setTimeout(bunyiCap, hematGerak() ? 0 : 380);
  setTimeout(() => el.papan.classList.remove('baru-lengkap'), 1300);
}

function aturPapan() {
  el.papan.classList.toggle('lengkap', kantor.diambil.has('huruf-g'));
}

/* ---------- 8. Formulir ---------- */
function bacaFormulir() {
  const isi = new FormData(el.formulir);
  return {
    nama: rapikan(isi.get('nama')),
    barang: rapikan(isi.get('barang')),
    lokasi: rapikan(isi.get('lokasi')),
    sejak: rapikan(isi.get('sejak')),
    ciri: rapikan(isi.get('ciri')),
    panik: Number(isi.get('panik')) || 2,
  };
}

function tandaiPanik(bicara = true) {
  const tingkat = bacaFormulir().panik;
  const { label, ucap: kata } = KEPANIKAN[tingkat - 1];
  el.artiPanik.textContent = label;
  if (bicara) ucap(kata, tingkat >= 4 ? 'kaget' : 'lirik');
}

function tandaiGalat(salah) {
  el.galat.hidden = !salah;
  if (salah) el.barang.setAttribute('aria-invalid', 'true');
  else el.barang.removeAttribute('aria-invalid');
}

/* Petugas ikut berkomentar selama pelapor mengetik. */
function tanggapiBarang() {
  const isian = bacaFormulir();
  if (!isian.barang) return ucap(UCAPAN.barang, 'lirik');
  if (cekHening(isian)) return ucap(UCAPAN.dengar, 'lembut');
  const { jenis, data } = kenali(isian.barang);
  if (jenis === 'barang') return ucap(TOLAK.ucap, 'kaget');
  return ucap(data.ucap, jenis === 'hewan' ? 'kaget' : 'lirik');
}

let waktuKetik = 0;

function pasangFormulir() {
  el.formulir.addEventListener('submit', (peristiwa) => {
    peristiwa.preventDefault();
    if (el.serahkan.disabled) return;
    clearTimeout(waktuKetik);
    const isian = bacaFormulir();
    if (!isian.barang) {
      tandaiGalat(true);
      ucap(UCAPAN.kosong, 'lirik');
      el.barang.focus();
      return;
    }
    const lembar = cekHening(isian);
    if (lembar) {
      tampilkanHening(lembar);
      return;
    }
    siapkanSuara();
    const laporan = buatLaporan(isian);
    kantor.laporan.unshift(laporan);
    simpanLaporan();
    gambarBuku();
    capkan(laporan);
  });

  el.formulir.addEventListener('focusin', ({ target }) => {
    if (target.name === 'barang') tanggapiBarang();
    else if (target.name === 'panik') return;
    else if (UCAPAN[target.name]) ucap(UCAPAN[target.name], 'lirik');
  });

  el.formulir.addEventListener('input', ({ target }) => {
    if (target.name === 'panik') tandaiPanik();
    if (target.name === 'sejak') ucap(UCAPAN.sejak, 'lirik');
    if (target.name === 'barang') {
      tandaiGalat(false);
      clearTimeout(waktuKetik);
      waktuKetik = setTimeout(tanggapiBarang, 350);
    }
  });

  $('.sering', el.formulir).addEventListener('click', ({ target }) => {
    const pilihan = target.closest('[data-pilih]');
    if (!pilihan) return;
    el.barang.value = pilihan.dataset.pilih;
    tandaiGalat(false);
    tanggapiBarang();
  });

  // Enter di kolom ciri-ciri tidak perlu bikin baris baru
  $('#f-ciri').addEventListener('keydown', (peristiwa) => {
    if (peristiwa.key === 'Enter' && !peristiwa.isComposing) peristiwa.preventDefault();
  });
}

/* ---------- 9. Buka kantor ---------- */
function tulisSuara() {
  $('span', el.suara).textContent = kantor.suara ? 'Suara nyala' : 'Suara mati';
  el.suara.setAttribute('aria-pressed', String(kantor.suara));
}

function bukaKantor() {
  ucap(UCAPAN.awal);
  putarJam();
  tandaiPanik(false);
  tulisSuara();
  aturPapan();
  gambarBuku();
  el.rak.replaceChildren(...TEMUAN.map(buatTemuan));
  pasangFormulir();

  $('#tombol-lagi').addEventListener('click', kembaliKeFormulir);
  $('#tombol-kembali').addEventListener('click', kembaliKeFormulir);
  el.unduh.addEventListener('click', unduhTiket);
  el.bagikan.addEventListener('click', bagikanTiket);
  el.hurufG.addEventListener('click', () => {
    if (kantor.diambil.has('huruf-g')) ucap(UCAPAN.hurufPulang, 'lembut');
    else ucap(UCAPAN.hurufHilang, 'kaget');
  });
  el.suara.addEventListener('click', () => {
    kantor.suara = !kantor.suara;
    simpanan.taruh('suara', kantor.suara);
    tulisSuara();
    siapkanSuara();
  });

  el.daftar.addEventListener('click', ({ target }) => {
    const tombol = target.closest('[data-aksi]');
    if (!tombol) return;
    const kartu = tombol.closest('.berkas');
    const laporan = kantor.laporan.find((l) => l.id === kartu.dataset.id);
    if (laporan) AKSI_BUKU[tombol.dataset.aksi](laporan, kartu);
  });

  // tautan "Isi formulir" harus selalu sampai ke formulir, walau tiket sedang tampil
  for (const tautan of $$('a[href="#formulir"]')) {
    tautan.addEventListener('click', (peristiwa) => {
      peristiwa.preventDefault();
      kembaliKeFormulir();
    });
  }

  // tombol Bagikan hanya muncul kalau browsernya bisa mengirim gambar
  try {
    const contoh = new File([''], 'tiket.png', { type: 'image/png' });
    bisaBagikan = Boolean(navigator.canShare?.({ files: [contoh] }));
  } catch { /* biarkan tersembunyi */ }
  el.bagikan.hidden = !bisaBagikan;

  // kabar laporan terus berjalan selama halaman dibuka
  setInterval(() => {
    putarJam();
    for (const kartu of $$('.berkas', el.daftar)) {
      const laporan = kantor.laporan.find((l) => l.id === kartu.dataset.id);
      if (laporan) tulisKabar(kartu, laporan);
    }
  }, 10000);
}

bukaKantor();
