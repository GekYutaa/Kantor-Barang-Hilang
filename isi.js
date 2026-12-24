/* =====================================================================
   ISI KANTOR
   Semua teks yang keluar dari kantor ini ada di sini. Mau menambah
   lelucon, kategori, atau barang temuan? Cukup ubah file ini.

   {x}  diganti dengan yang ditulis pelapor
   {X}  sama, tapi huruf pertamanya besar
   ===================================================================== */

const PETUGAS = 'Bu Sirna';

/* Yang diucapkan petugas di loket. */
const UCAPAN = {
  awal: 'Silakan. Yang bisa dipegang ke kantor sebelah, ya.',
  nama: 'Nama samaran boleh. Nama saya juga agak mencurigakan.',
  barang: 'Sebutkan saja. Kami sudah dengar yang lebih aneh.',
  lokasi: 'Jawaban “tadi ada di sini” juga sah.',
  sejak: 'Kira-kira saja. Arsip kami juga kira-kira.',
  ciri: 'Warna, ukuran, kebiasaan buruk. Semuanya membantu.',
  kosong: 'Nomor dua masih kosong. Saya belum bisa mencari “itu”.',
  proses: 'Sebentar, capnya agak seret.',
  selesai: 'Sudah. Jaga tiketnya, kami tidak melayani tiket hilang.',
  tolak: 'Maaf, salah kantor. Sering, kok.',
  lama: 'Oh, yang ini. Masih saya ingat.',
  ketemu: 'Syukurlah. Lain kali jangan ditaruh sembarangan.',
  dengar: 'Silakan. Saya dengarkan.',
  hening: 'Saya di sini.',
  hurufHilang: 'Iya, huruf G-nya hilang. Tolong jangan dibahas.',
  hurufPulang: 'Agak miring. Tapi lengkap.',
};

/* Nomor 6 di formulir. "tangani" tercetak di tiket. */
const KEPANIKAN = [
  { label: 'Santai, cuma mau lapor', ucap: 'Enak, ya. Santai.', tangani: 'Antre seperti biasa' },
  { label: 'Agak kepikiran', ucap: 'Wajar.', tangani: 'Antre, tapi dipikirkan' },
  { label: 'Mulai mondar-mandir', ucap: 'Minum dulu.', tangani: 'Maju dua nomor' },
  { label: 'Sudah tanya semua orang', ucap: 'Semua orang? Termasuk tukang parkir?', tangani: 'Didahulukan, setelah jam makan siang' },
  { label: 'Sudah cek kulkas dua kali', ucap: 'Kulkas. Tentu saja.', tangani: 'Paling depan. Kulkasnya ikut kami periksa' },
];

/* Isi tiket kalau kolomnya dikosongkan. */
const KOSONG = {
  nama: 'Anonim',
  lokasi: 'Tidak ingat',
  sejak: 'Lupa',
  ciri: 'Tidak ada yang sempat memperhatikan',
};

const BELUM_PERNAH_PUNYA =
  'Bagian arsip bertanya: kalau belum pernah punya, ini laporan kehilangan atau permohonan?';

/* ---------------------------------------------------------------------
   Perkara yang ditangani kantor ini.
   "kata" dicocokkan dengan yang ditulis pelapor. Yang muncul paling
   depan yang menang: "tas kuliah" itu tas, "semangat kuliah" itu semangat.
   --------------------------------------------------------------------- */
const KATEGORI = [
  {
    id: 'motivasi',
    kata: ['motivasi', 'semangat', 'niat', 'gairah', 'produktivitas', 'produktif', 'ambisi', 'rajin', 'motivation'],
    ucap: 'Oh, yang itu lagi.',
    catatan: [
      '{X} jarang pergi sendirian. Biasanya berdua dengan niat mandi pagi.',
      'Laporan seperti ini paling ramai hari Senin. Kami mulai mencurigai harinya.',
      'Menurut saksi, {x} keluar lewat pintu belakang begitu kamu bilang “lima menit lagi”.',
    ],
    dugaan: [
      'Di video orang lain yang bangun jam lima pagi',
      'Di antara tombol tunda dan alarm ketiga',
      'Di daftar tugas yang ditulis rapi, lalu ditutup',
    ],
    peluang: 'Lumayan. Biasanya menyusul setelah kamu mulai duluan',
    saran: [
      'Kerjakan dua menit saja, pilih yang paling gampang. Yang ini memang suka datang telat.',
      'Cuci satu gelas. Kadang dia muncul di tengah jalan.',
    ],
  },
  {
    id: 'tidur',
    kata: ['jam tidur', 'waktu tidur', 'tidur', 'istirahat', 'bangun pagi', 'kantuk', 'ngantuk', 'begadang', 'sleep'],
    ucap: 'Saya juga, sebenarnya.',
    catatan: [
      'Saksi terakhir adalah layar HP. Saat ditanya, dia malah menawarkan satu video lagi.',
      '{X} tercatat pindah shift ke siang hari tanpa surat pengantar.',
      'Sudah kami cari malam-malam. Sekarang petugasnya ikut kehilangan.',
    ],
    dugaan: [
      'Di episode berikutnya, yang terputar sendiri',
      'Di kolom komentar, sekitar pukul 01.40',
      'Di kelas jam satu siang, baris belakang',
    ],
    peluang: 'Besar, asal HP-nya ditaruh jauh dari bantal',
    saran: [
      'Malam ini taruh HP di seberang kamar. Kalau dia pulang, jangan dimarahi.',
      'Tidak harus langsung delapan jam. Maju lima belas menit dulu.',
    ],
  },
  {
    id: 'fokus',
    kata: ['fokus', 'konsentrasi', 'perhatian', 'atensi', 'focus'],
    ucap: 'Maaf, tadi bilang apa?',
    catatan: [
      'Ditemukan dalam keadaan pecah jadi 23 tab. Masing-masing mengaku yang paling penting.',
      '{X} sempat kelihatan di meja kamu, lalu ada notifikasi.',
      'Petugas sudah mulai mencari, lalu ikut menonton video kucing. Mohon maklum.',
    ],
    dugaan: [
      'Di tab ke-17',
      'Di grup keluarga, sedang membaca pesan terusan',
      'Di meja sebelah, ikut mendengarkan obrolan orang',
    ],
    peluang: 'Naik sedikit setiap satu tab ditutup',
    saran: [
      'Tutup semua tab yang kamu sendiri lupa kenapa dibuka. Biasanya itu sebagian besar.',
      'Satu hal, dua puluh menit, HP dibalik. Sisanya urusan kami.',
    ],
  },
  {
    id: 'waktu',
    kata: ['waktu luang', 'waktu', 'akhir pekan', 'weekend', 'hari libur', 'liburan', 'libur', 'hari minggu', 'masa muda', 'masa kecil', 'umur', 'me time'],
    ucap: 'Yang itu susah. Tapi saya catat dulu.',
    catatan: [
      '{X} tercatat masuk ke aplikasi video pendek pukul 19.00. Belum ada catatan keluarnya.',
      'Menurut jadwal, {x} berangkat Sabtu pagi dan langsung tiba di hari Senin.',
      'Bekasnya kami temukan di mana-mana, tapi dianya selalu baru saja lewat.',
    ],
    dugaan: [
      'Di sela “cek HP sebentar”',
      'Di antrean yang kamu pilih karena kelihatannya paling pendek',
      'Di rapat yang seharusnya cukup satu pesan',
    ],
    peluang: 'Yang lama tidak kembali, yang baru datang besok pagi',
    saran: [
      'Kosongkan satu jam minggu ini dan jangan diisi apa-apa. Itu juga termasuk jadwal.',
      'Tolak satu hal kecil hari ini. Kami siap jadi alasannya.',
    ],
  },
  {
    id: 'ide',
    kata: ['ide', 'inspirasi', 'kreativitas', 'kreatif', 'gagasan', 'imajinasi', 'judul', 'idea'],
    ucap: 'Sebentar, saya tadi juga kepikiran sesuatu.',
    catatan: [
      '{X} terbaik kamu tercatat muncul saat keramas, lalu ikut terbilas.',
      'Kami menemukan satu yang mirip, tapi sudah dipakai orang lain sejak 2019.',
      'Petugas kami sempat menemukannya, lalu lupa karena tidak langsung ditulis.',
    ],
    dugaan: [
      'Di kamar mandi, dekat sampo',
      'Di catatan HP berjudul “PENTING” yang isinya cuma satu kata',
      'Di perjalanan pulang, di lampu merah',
    ],
    peluang: 'Besar, tapi datangnya pas kamu tidak bawa catatan',
    saran: [
      'Jalan kaki sepuluh menit tanpa musik. Bawa sesuatu untuk mencatat.',
      'Tulis tiga ide jelek dulu. Yang bagus biasanya antre di belakangnya.',
    ],
  },
  {
    id: 'pede',
    kata: ['percaya diri', 'kepercayaan diri', 'pede', 'nyali', 'keberanian', 'berani', 'harga diri', 'confidence'],
    ucap: 'Dari sini kelihatannya masih kamu pakai.',
    catatan: [
      '{X} terlihat utuh di depan cermin, lalu hilang begitu ada yang bilang “silakan perkenalkan diri”.',
      'Kami curiga ada yang meminjam. Tadi malam ada orang bernyanyi sangat lepas di karaoke.',
      'Setelah dicek, ternyata masih ada di kamu. Hanya tertutup satu komentar orang dari tahun 2016.',
    ],
    dugaan: [
      'Di depan cermin kamar',
      'Di draf pesan yang belum jadi dikirim',
      'Di foto yang menurut kamu jelek dan menurut orang lain biasa saja',
    ],
    peluang: 'Besar. Orang lain malah mengira belum pernah hilang',
    saran: [
      'Kirim saja pesannya. Salah ketik satu huruf tidak akan diproses.',
      'Ingat satu hal yang dulu bikin kamu gemetar dan sekarang biasa saja.',
    ],
  },
  {
    id: 'sabar',
    kata: ['sabar', 'kesabaran', 'ketenangan', 'tenang', 'kedamaian', 'damai', 'kewarasan', 'waras', 'akal sehat', 'patience'],
    ucap: 'Mohon ditunggu. Justru ini latihannya.',
    catatan: [
      '{X} habis terpakai di lampu merah yang hijaunya cuma tujuh detik.',
      'Tidak hilang, cuma tinggal ampas. Petugas sedang menambah air.',
      'Terakhir terdengar menghela napas di depan layar yang berhenti di 99 persen.',
    ],
    dugaan: [
      'Di antrean, di belakang orang yang baru mencari dompet setelah dipanggil kasir',
      'Di balasan “otw” dari orang yang masih mandi',
      'Di telepon yang isinya musik tunggu',
    ],
    peluang: 'Naik tajam setelah makan',
    saran: [
      'Tarik napas, lalu makan sesuatu. Urutannya boleh dibalik.',
      'Mundur satu ruangan dari masalahnya. Lima menit cukup.',
    ],
  },
  {
    id: 'ingatan',
    kata: ['ingatan', 'daya ingat', 'memori', 'kata sandi', 'sandi', 'password', 'nama orang', 'alasan', 'kata', 'lupa'],
    ucap: 'Pelan-pelan saja. Nanti juga ingat.',
    catatan: [
      '{X} sebenarnya ada, hanya salah laci. Di tempatnya sekarang tersimpan jingle iklan dari zaman SD.',
      'Pelapor sempat lupa mau melaporkan apa. Kami tunggu, tidak apa-apa.',
      'Sempat muncul sebentar di ujung lidah, lalu masuk lagi.',
    ],
    dugaan: [
      'Di ruangan yang baru saja kamu tinggalkan',
      'Di balik kalimat “gampang, nanti juga ingat”',
      'Di kertas yang disimpan di tempat aman, entah di mana',
    ],
    peluang: 'Muncul sendiri sekitar pukul dua pagi',
    saran: [
      'Kembali ke ruangan tadi dan berdiri di titik yang sama. Anehnya, cara ini sering berhasil.',
      'Berhenti mengingat-ingat. Dia paling suka datang waktu kamu sudah mengerjakan hal lain.',
    ],
  },
  {
    id: 'hati',
    kata: ['kepastian', 'kejelasan', 'cinta', 'gebetan', 'doi', 'crush', 'pacar', 'mantan', 'jodoh', 'chemistry', 'balasan chat', 'rindu', 'kangen', 'perasaan', 'hati'],
    ucap: 'Duduk dulu. Tisunya di sebelah kiri.',
    catatan: [
      'Kami tidak berwenang menghubungi yang bersangkutan. Tapi kami juga melihat tulisan “sedang mengetik” yang tadi itu.',
      '{X} termasuk perkara langka. Yang terakhir keluar dari kantor ini bersama kalimat “kita lihat nanti, ya”.',
      'Petugas menemukan jejaknya di playlist kamu. Lagunya sedih semua, jadi pencarian berhenti sebentar.',
    ],
    dugaan: [
      'Di centang dua yang belum dibalas',
      'Di obrolan lama yang kamu baca ulang semalam',
      'Di “hahaha” yang kamu kira ada artinya',
    ],
    peluang: 'Tergantung dua pihak. Kami cuma kantor',
    saran: [
      'Kalau butuh jawaban, tanya langsung. Kalau tidak dijawab, itu juga jawaban.',
      'Makan dulu. Galau dengan perut kosong dihitung dua laporan.',
    ],
  },
  {
    id: 'sinyal',
    kata: ['sinyal', 'wifi', 'wi-fi', 'internet', 'koneksi', 'kuota'],
    ucap: 'Halo? Halo? Suaranya putus-putus.',
    catatan: [
      '{X} tidak bisa dipegang, jadi laporannya sah. Bukti fotonya masih berputar-putar, menunggu terkirim.',
      'Terakhir terlihat satu batang di pojok kamar, dekat jendela, kalau tangan kamu diangkat.',
    ],
    dugaan: [
      'Di rumah tetangga, penuh empat batang',
      'Di tengah jalan, persis di antara rumah dan kampus',
    ],
    peluang: 'Penuh, tepat setelah kamu tidak butuh lagi',
    saran: [
      'Mode pesawat, tunggu sepuluh detik, nyalakan lagi. Ini bukan lelucon, ini prosedur.',
      'Anggap saja ini waktu luang yang ketemu lebih dulu.',
    ],
  },
  {
    id: 'uang',
    kata: ['uang', 'duit', 'saldo', 'gaji', 'thr', 'tabungan', 'dana', 'cuan', 'money'],
    ucap: 'Kita senasib.',
    catatan: [
      'Uang sebenarnya barang. Tapi karena kamu sendiri belum sempat memegangnya, laporan ini kami terima.',
      '{X} tidak hilang. Dia keluar lewat 14 transaksi kecil yang masing-masing “cuma segini”.',
      'Terakhir terlihat tanggal 25 dalam keadaan sehat. Tanggal 27 sudah tidak bisa dihubungi.',
    ],
    dugaan: [
      'Di ongkos kirim',
      'Di langganan aplikasi yang lupa dibatalkan',
      'Di es kopi, ukuran besar, tambah topping',
    ],
    peluang: 'Naik sebentar di awal bulan',
    saran: [
      'Cek langganan yang masih jalan. Biasanya ada satu yang kamu lupa pernah daftar.',
      'Catat pengeluaran tiga hari saja. Pelakunya sering ketahuan di hari kedua.',
    ],
  },
  {
    id: 'kuliah',
    kata: ['skripsi', 'tugas akhir', 'tugas', 'revisi', 'dosen', 'dospem', 'deadline', 'tenggat', 'kuliah', 'belajar', 'ujian', 'ipk', 'nilai', 'wisuda', 'sekolah'],
    ucap: 'Revisi, ya? Kelihatan dari matanya.',
    catatan: [
      'Berkas kamu kami kembalikan dengan catatan “perbaiki lagi”. Bagian mananya, kami juga tidak diberi tahu.',
      'File-nya sudah ketemu, namanya “final_fix_BENERAN(3)”. Isinya yang masih dicari.',
      '{X} terakhir terlihat lari menjauh begitu tanggal pengumpulan diumumkan.',
    ],
    dugaan: [
      'Di folder “Final”, di dalam folder “Final Beneran”',
      'Di chat dosen yang centangnya masih satu',
      'Di bab dua, paragraf pertama, sejak tiga minggu lalu',
    ],
    peluang: 'Kecil sekarang, mendadak besar menjelang tenggat',
    saran: [
      'Buka filenya, tulis satu kalimat. Jelek tidak apa-apa, toh nanti ada revisi.',
      'Kerjakan bagian yang paling malas dulu, lima belas menit. Sisanya terasa lebih ringan.',
    ],
  },
  {
    id: 'kerja',
    kata: ['pekerjaan', 'kerjaan', 'kerja', 'karier', 'karir', 'lowongan'],
    ucap: 'Silakan duduk. Yang ini tidak usah buru-buru.',
    catatan: [
      'Yang ini kami taruh di tumpukan paling atas. Petugas yang biasanya bercanda disuruh diam dulu.',
      'Kehilangan yang ini berat, dan bukan berarti kamu yang salah taruh.',
    ],
    dugaan: [
      'Di tempat yang belum sempat kamu lamar',
      'Di kenalan yang belum tahu kamu sedang mencari',
    ],
    peluang: 'Ada, walau jarang lewat pintu yang sama',
    saran: [
      'Kabari tiga orang bahwa kamu sedang mencari. Kadang kabarnya datang dari obrolan, bukan pengumuman.',
      'Hari ini cukup rapikan satu bagian CV. Sisanya besok.',
    ],
  },
  {
    id: 'mood',
    kata: ['mood', 'kebahagiaan', 'bahagia', 'kegembiraan', 'senyuman', 'senyum', 'keceriaan', 'tawa', 'selera humor', 'humor', 'happiness'],
    ucap: 'Di sini boleh cemberut. Saya juga.',
    catatan: [
      '{X} terakhir terlihat utuh, sebelum ada yang bilang “santai aja kali”.',
      'Yang ini peka terhadap cuaca, lapar, dan jawaban “oh, ya udah”.',
      'Petugas sudah memanggil-manggil namanya. Yang datang malah rasa kantuk.',
    ],
    dugaan: [
      'Di makan siang yang tadi kamu lewatkan',
      'Di lagu yang sudah lama tidak kamu putar',
      'Di bawah selimut, tidak mau diganggu',
    ],
    peluang: 'Besar. Sering pulang sendiri habis makan atau tidur',
    saran: [
      'Putar satu lagu yang kamu hafal luar kepala. Ikut bernyanyi dianjurkan.',
      'Kalau sudah lama sekali tidak pulang, ceritakan ke satu orang yang kamu percaya, ya.',
    ],
  },
  {
    id: 'harapan',
    kata: ['harapan', 'tujuan', 'arah', 'masa depan', 'makna', 'arti', 'rencana', 'cita-cita', 'impian', 'mimpi', 'hidup', 'hope'],
    ucap: 'Yang ini saya cari sendiri.',
    catatan: [
      '{X} sering dilaporkan hilang, padahal cuma mengecil. Semua petugas sudah diminta jalan pelan-pelan supaya tidak menginjaknya.',
      'Tidak hilang, hanya belum ada papan namanya. Bagian papan nama kami memang agak bermasalah.',
      'Kami menemukan beberapa milik orang lain. Bentuknya beda-beda, jadi tidak usah dicocokkan.',
    ],
    dugaan: [
      'Dekat, hanya di luar jangkauan lampu',
      'Di rencana lama yang belum benar-benar kamu buang',
      'Di belokan berikutnya, belum kelihatan dari sini',
    ],
    peluang: 'Ada. Ini bukan basa-basi petugas',
    saran: [
      'Tidak harus ketemu hari ini. Cukup tentukan mau apa sampai nanti sore.',
      'Ceritakan ke satu orang. Dua pasang mata lebih gampang mencari.',
    ],
  },
  {
    id: 'teman',
    kata: ['teman-teman', 'teman', 'sahabat', 'bestie', 'circle', 'pertemanan', 'persahabatan', 'friend'],
    ucap: 'Mau saya temani sebentar? Loket sebelah sepi.',
    catatan: [
      'Teman jarang benar-benar hilang. Biasanya dua-duanya sama-sama menunggu dikabari duluan.',
      'Kami menemukan grup obrolan yang terakhir ramai dua tahun lalu. Penghuninya masih lengkap.',
    ],
    dugaan: [
      'Di pesan “kapan-kapan ngopi, yuk” yang belum ada tanggalnya',
      'Di kontak yang tinggal kamu ketik “apa kabar”',
    ],
    peluang: 'Besar, kalau ada yang menyapa duluan',
    saran: [
      'Kirim “apa kabar” ke satu orang hari ini. Tidak perlu alasan.',
      'Kasih tanggal untuk ngopinya. “Kapan-kapan” tidak ada di kalender kami.',
    ],
  },
  {
    id: 'hangat',
    kata: ['kasih sayang', 'jati diri', 'diri sendiri', 'diriku', 'kepercayaan', 'rasa aman', 'tempat pulang', 'rumah', 'kenangan', 'masa lalu'],
    ucap: 'Duduk dulu. Yang ini tidak usah buru-buru.',
    catatan: [
      'Yang ini jarang hilang sekaligus. Biasanya lepas sedikit-sedikit, jadi wajar kalau baru terasa sekarang.',
      'Kami catat dengan huruf yang rapi. Petugas mencarinya pelan-pelan, dan tidak ada yang tertawa.',
    ],
    dugaan: [
      'Di hal kecil yang dulu kamu anggap biasa',
      'Di orang yang masih mengingat kamu dengan baik',
    ],
    peluang: 'Ada. Bentuknya mungkin sedikit berubah',
    saran: [
      'Lakukan satu hal yang dulu bikin kamu merasa jadi diri sendiri. Sebentar saja cukup.',
      'Ceritakan ke satu orang yang kamu percaya, ya. Tidak harus runtut.',
    ],
  },
  {
    id: 'badan',
    kata: ['nafsu makan', 'selera makan', 'berat badan', 'kesehatan', 'pendengaran', 'penglihatan'],
    ucap: 'Yang ini saya catat baik-baik.',
    catatan: ['Yang ini di luar keahlian loket kami, jadi kami catat saja tanpa menebak-nebak.'],
    dugaan: ['Di badan yang sedang minta diperhatikan'],
    peluang: 'Besar, apalagi kalau ada yang memeriksa',
    saran: ['Kalau sudah berlangsung beberapa hari, ceritakan ke dokter atau orang yang kamu percaya, ya.'],
  },
  {
    id: 'batin',
    kata: ['iman', 'keimanan', 'ibadah', 'salat', 'sholat', 'shalat', 'doa', 'sembahyang', 'agama', 'tuhan'],
    ucap: 'Pelan-pelan saja. Tidak ada antrean di belakang kamu.',
    catatan: [
      'Untuk yang ini, loket kami cuma bisa mengantar sampai pintu. Selebihnya kamu yang lebih tahu jalannya.',
    ],
    dugaan: ['Di tempat tenang yang sudah lama tidak kamu datangi'],
    peluang: 'Pintunya tidak dikunci',
    saran: ['Mulai dari yang kecil dulu. Hari ini juga boleh.'],
  },
];

/* Dipakai kalau tidak ada kategori yang cocok. */
const UMUM = {
  id: 'umum',
  ucap: 'Saya tulis dulu. Ejaannya begitu, ya?',
  catatan: [
    '{X} belum pernah ada di daftar kami. Petugas membuka map baru dan menulis namanya di depan.',
    'Kami sudah menanyakan {x} ke semua bagian. Semuanya mengangguk, tidak ada yang mengerti.',
    'Karena {x} tidak kelihatan, petugas mencarinya sambil tutup mata supaya adil.',
  ],
  dugaan: [
    'Di tempat yang sudah kamu cek, tapi kurang lama',
    'Di bawah tumpukan “nanti saja”',
    'Di sebelah sesuatu yang sedang dicari orang lain',
  ],
  peluang: 'Belum bisa dihitung. Kalkulatornya juga hilang',
  saran: [
    'Berhenti mencari sebentar. Banyak hal suka pulang kalau tidak ditunggui.',
    'Ceritakan ke satu orang. Kadang ketemunya di tengah kalimat.',
  ],
};

/* ---------------------------------------------------------------------
   Barang sungguhan. Ditolak dengan hormat, karena ini kantor yang salah.
   --------------------------------------------------------------------- */
const TOLAK = {
  ucap: 'Eh. Itu barang.',
  catatan: '{X} tergolong barang, sedangkan kantor ini khusus yang bukan barang. Laporan kami kembalikan.',
};

const BARANG = [
  { kata: ['kunci'], saran: 'Cek saku celana yang kemarin. Kalau tidak ada, cek lubang kuncinya.' },
  { kata: ['kacamata'], saran: 'Coba raba kepala.' },
  { kata: ['hp', 'handphone', 'ponsel', 'smartphone', 'iphone', 'henpon'], saran: 'Kalau laporan ini ditulis dari HP yang itu, kasusnya kami tutup.' },
  { kata: ['charger', 'casan', 'cas-casan', 'kabel', 'powerbank', 'power bank'], saran: 'Tanya teman sekamar. Perhatikan apakah dia menghindari tatapan.' },
  { kata: ['pulpen', 'bolpen', 'bolpoin', 'pensil', 'penghapus', 'spidol'], saran: 'Alat tulis tidak pernah hilang. Dia cuma ganti pemilik.' },
  { kata: ['korek'], saran: 'Periksa saku orang terakhir yang bilang “pinjam sebentar”.' },
  { kata: ['payung', 'jas hujan'], saran: 'Biasanya tertinggal di tempat hujannya berhenti.' },
  { kata: ['sandal', 'sendal', 'sepatu'], saran: 'Kemungkinan pergi dengan kaki orang lain. Cek rak sekali lagi, siapa tahu dia menyesal.' },
  { kata: ['kaos kaki', 'kaus kaki'], saran: 'Kalau hilangnya cuma sebelah, itu wajar. Yang sebelah memang selalu begitu.' },
  { kata: ['remote', 'remot'], saran: 'Angkat bantal sofa. Kalau belum ada, angkat orang yang duduk di situ.' },
  { kata: ['tupperware', 'kotak bekal', 'kotak makan', 'tumbler', 'botol minum', 'botol'], saran: 'Segera cari sebelum Ibu tahu. Lewat dari itu, kami tidak bisa membantu.' },
  { kata: ['dompet', 'tas', 'ransel', 'koper'], saran: 'Telusuri lagi tempat terakhir kamu membayar sesuatu. Kalau ada kartu bank di dalamnya, blokir dulu.' },
  { kata: ['ktp', 'sim', 'paspor', 'ijazah', 'stnk', 'bpkb', 'kartu', 'atm', 'dokumen', 'surat'], saran: 'Yang ini penting, jadi kami serius sebentar: urus surat kehilangannya di kantor polisi. Kalau kartu bank, blokir dulu.' },
  { kata: ['motor', 'mobil', 'sepeda', 'helm'], saran: 'Kalau beneran raib, segera ke kantor polisi. Kalau cuma lupa parkir, coba arah yang tadi kamu yakin bukan.' },
  { kata: ['baju', 'celana', 'jaket', 'kaos', 'kemeja', 'topi', 'jilbab', 'kerudung', 'hoodie', 'seragam'], saran: 'Cek tumpukan di kursi. Semua orang punya kursi itu.' },
  { kata: ['ikat rambut', 'karet rambut', 'kuncir', 'jepit', 'jedai', 'peniti'], saran: 'Kemarin beli dua belas, sekarang sisa satu. Ini fenomena, bukan kehilangan.' },
  { kata: ['buku', 'novel', 'komik'], saran: 'Ada di rak orang yang meminjamnya. Dia juga sudah lupa itu bukan bukunya.' },
  { kata: ['gunting kuku', 'gunting', 'sendok', 'garpu', 'obeng', 'palu', 'jarum', 'lakban', 'sapu', 'lem'], saran: 'Akan ketemu tepat setelah kamu beli yang baru.' },
  { kata: ['makanan', 'jajan', 'gorengan', 'es krim', 'nasi', 'kue', 'roti', 'mi', 'mie', 'permen', 'cokelat', 'coklat', 'rengginang'], saran: 'Periksa orang serumah. Cari yang masih mengunyah.' },
  { kata: ['laptop', 'komputer', 'flashdisk', 'mouse', 'earphone', 'headset', 'tws', 'jam tangan', 'jam dinding', 'cincin', 'kalung', 'anting', 'gelang', 'boneka', 'gelas', 'piring', 'barang'], saran: 'Cek sekali lagi tempat pertama kamu mencari. Biasanya memang di situ.' },
];

/* Kalau pelapor menyebut pencurian, sarannya jadi sungguhan. */
const DICURI = {
  pola: /dicuri|kecurian|dicopet|kecopetan|dijambret|dirampok|dibegal|dimaling|kemalingan/i,
  saran: 'Kalau dicuri, segera lapor ke kantor polisi terdekat atau telepon 110. Blokir dulu kartu bank dan nomor HP yang ikut terbawa.',
};

const HEWAN = {
  kata: ['kucing', 'anjing', 'kelinci', 'hamster', 'burung', 'kura-kura', 'anabul', 'peliharaan'],
  ucap: 'Sebentar. Itu bukan barang, tapi juga bukan bukan barang.',
  catatan: '{X} bukan barang, dan juga bukan bukan barang. Petugas kami sempat berdebat soal ini, lalu sepakat: salah kantor.',
  saran: 'Kalau beneran hilang, cari di sekitar rumah dulu, tanya tetangga, dan taruh makanan atau kain yang baunya dia kenal di depan pintu.',
};

/* ---------------------------------------------------------------------
   Yang tidak dijadikan bahan bercanda. Kalau tulisan pelapor cocok
   dengan salah satu "pola", kantor berhenti melucu: tanpa cap, tanpa
   nomor tiket, dan tidak ada yang disimpan.
   --------------------------------------------------------------------- */
const HENING = [
  {
    id: 'berat',
    di: 'semua',
    pola: /bunuh\s*diri|\bbundir\b|(meng?)?akhiri\s+(hidup|semua)|ngakhirin\s+(hidup|semua)|(mau|ingin|pengen|pengin|pingin|pgn|pgen)\s+(mati|menghilang)|(semangat|motivasi|alasan|keinginan|gairah|niat|harapan)\s+((untuk|buat)\s+)?hidup|(lelah|capek|cape|muak)\s+(sama\s+)?hidup|(menyakiti|nyakitin|melukai)\s+diri|self\s*-?\s*harm|suicid|want\s+to\s+die/i,
    judul: 'Yang ini tidak perlu formulir',
    paragraf: [
      'Terima kasih sudah menuliskannya. Kami berhenti bercanda sebentar.',
      'Kalau kamu cuma sedang capek sekali, istirahat dulu, ya. Kantor ini bisa menunggu.',
      'Kalau rasanya lebih berat dari itu, atau sempat terpikir untuk mengakhiri hidup, tolong jangan sendirian. Hubungi orang yang kamu percaya sekarang, atau telepon 119 lalu pilih ekstensi 8. Itu layanan Healing119 dari Kementerian Kesehatan, dan ada juga lewat healing119.id.',
      'Kalau keadaannya darurat, telepon 119 atau datang ke IGD terdekat.',
    ],
    tautan: [
      { teks: 'Telepon 119', ke: 'tel:119' },
      { teks: 'Buka healing119.id', ke: 'https://www.healing119.id/' },
    ],
  },
  {
    id: 'kekerasan',
    di: 'semua',
    pola: /perawan|perjaka|virgin|diperkosa|pemerkosaan|pelecehan|dilecehkan|\bkdrt\b|kekerasan|dipukul|disiksa/i,
    judul: 'Yang ini terlalu pribadi untuk formulir',
    paragraf: [
      'Kami tidak mencatatnya dan tidak akan bercanda soal ini.',
      'Kalau ada yang memaksa atau menyakiti kamu, itu bukan salah kamu. Kamu bisa cerita ke orang yang kamu percaya, atau menghubungi SAPA 129 dari Kementerian Pemberdayaan Perempuan dan Perlindungan Anak: telepon 129 atau WhatsApp 08111-129-129.',
    ],
    tautan: [
      { teks: 'Telepon 129', ke: 'tel:129' },
      { teks: 'WhatsApp SAPA 129', ke: 'https://wa.me/628111129129' },
    ],
  },
  {
    id: 'duka',
    di: 'semua',
    pola: /meninggal|\bwafat\b|almarhum|\balm\.?\s|mendiang|berpulang|keguguran|berduka|passed\s+away/i,
    judul: 'Turut berduka',
    paragraf: [
      'Kehilangan yang ini terlalu besar untuk formulir kami, jadi tidak kami cap dan tidak kami beri nomor.',
      'Tidak ada tenggat untuk rindu. Kalau hari ini ada orang yang bisa diajak cerita tentang dia, coba kabari, ya.',
    ],
    tautan: [],
  },
  {
    id: 'orang',
    di: 'barang',
    pola: /^\s*(seorang\s+|sosok\s+)?(ibu|mama|mamah|mami|bunda|emak|ayah|bapak|papa|papah|papi|abah|nenek|kakek|oma|opa|adik|adek|kakak|abang|anak|suami|istri|saudara|sepupu|keponakan|paman|om|tante|bibi|orang\s*tua|ortu|keluarga|bayi|orang)(ku|mu|nya)?(\s+(saya|aku|gue|gua|gw|ku|kami|kandung|tersayang|tercinta|hilang))*\s*$/i,
    judul: 'Kalau yang hilang itu orang',
    paragraf: [
      'Kantor ini cuma mainan dan tidak bisa mencari orang. Kalau ada yang benar-benar hilang, segera lapor ke kantor polisi terdekat atau telepon 110. Tidak perlu menunggu 24 jam.',
      'Kalau ini soal kangen, kami paham. Yang itu juga tidak bisa dicap.',
    ],
    tautan: [{ teks: 'Telepon 110', ke: 'tel:110' }],
  },
];

/* ---------------------------------------------------------------------
   Lacak laporan. "menit" dihitung sejak laporan dicap, jadi selalu ada
   kabar baru setiap kali pelapor kembali.
   --------------------------------------------------------------------- */
const LACAK = [
  { menit: 0, kabar: 'Laporan diterima dan dicap.' },
  { menit: 1, kabar: 'Berkas berangkat ke meja sebelah.' },
  { menit: 3, kabar: 'Berkas tiba di meja sebelah. Petugasnya sedang makan siang.' },
  { menit: 10, kabar: 'Berkas transit di bawah gelas kopi.' },
  { menit: 30, kabar: 'Petugas berangkat mencari, lalu balik lagi karena lupa surat tugas.' },
  { menit: 120, kabar: 'Petugas tiba di lokasi. Ternyata lokasi yang salah.' },
  { menit: 480, kabar: 'Kantor tutup. Pencarian dilanjutkan dalam mimpi.' },
  { menit: 1440, kabar: 'Ditemukan satu yang mirip. Setelah dicek, punya orang lain.' },
  { menit: 2880, kabar: 'Pencarian diperluas sampai belakang lemari.' },
  { menit: 5760, kabar: 'Berkasnya sempat hilang. Sudah ketemu, lanjut mencari yang aslinya.' },
  { menit: 10080, kabar: 'Petugas mulai mencari punyanya sendiri sekalian.' },
  { menit: 43200, kabar: 'Masih dicari. Kami belum lupa.' },
];

const KABAR_KETEMU = 'Ketemu. Kasus ditutup dengan perasaan lega.';
const KABAR_TOLAK = 'Dikembalikan ke pelapor. Itu barang.';

/* ---------------------------------------------------------------------
   Rak barang temuan. "gambar" merujuk ke <symbol id="wadah-..."> di
   index.html.
   --------------------------------------------------------------------- */
const TEMUAN = [
  {
    id: 'dapur', gambar: 'kardus', nama: 'Alasan masuk dapur',
    catatan: 'Ditemukan di ruang tamu, tepat setelah pemiliknya duduk lagi.',
    diambil: 'Sudah diambil. Oh iya, mau ambil gunting.',
  },
  {
    id: 'senin', gambar: 'toples', nama: 'Semangat Senin',
    catatan: 'Baru sampai hari Jumat, pukul 16.55.',
    diambil: 'Sudah diambil. Mohon dipakai sebelum Selasa.',
  },
  {
    id: 'harapan', gambar: 'kaleng', nama: 'Harapan',
    catatan: 'Dikira ada di kaleng biskuit. Setelah dibuka, isinya rengginang.',
    diambil: 'Sudah diambil. Rengginangnya untuk petugas.',
  },
  {
    id: 'balasan', gambar: 'amplop', nama: 'Balasan telak',
    catatan: 'Untuk debat bulan Maret. Ditemukan di kamar mandi.',
    diambil: 'Sudah diambil. Sayang lawannya sudah pulang.',
  },
  {
    id: 'menabung', gambar: 'kresek', nama: 'Niat menabung',
    catatan: 'Ditemukan di keranjang belanja, masih hangat.',
    diambil: 'Sudah diambil. Struk belanjanya ikut, maaf.',
  },
  {
    id: 'lidah', gambar: 'botol', nama: 'Kata di ujung lidah',
    catatan: 'Muncul sendiri pukul 02.13, waktu sudah tidak dibutuhkan.',
    diambil: 'Sudah diambil. Ternyata “spatula”.',
  },
  {
    id: 'lima-menit', gambar: 'weker', nama: 'Lima menit lagi',
    catatan: 'Ditemukan dalam keadaan sudah dua jam.',
    diambil: 'Sudah diambil. Dikembalikan paling lambat tadi.',
  },
  {
    id: 'huruf-g', gambar: 'huruf', nama: 'Huruf G',
    catatan: 'Ditemukan di belakang papan nama. Satu-satunya barang di rak ini, mohon tidak dibahas.',
    diambil: 'Sudah dipasang lagi di papan nama. Agak miring, tapi lengkap.',
    tombol: 'Pasang lagi di papan nama',
  },
];
