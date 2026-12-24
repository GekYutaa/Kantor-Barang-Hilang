# Kantor Barang Hilang

Kantor fiktif tempat melaporkan kehilangan yang bukan barang: motivasi, jam tidur, fokus, sampai alasan masuk dapur. Isi formulirnya, dapat tiket bercap, lalu lacak pencariannya.

![Pratinjau Kantor Barang Hilang](aset/pratinjau.png)

**Coba langsung:** https://gekyutaa.github.io/kantor-barang-hilang/

## Yang bisa dilakukan

- **Lapor kehilangan.** Formulir enam nomor, dan petugas loket ikut berkomentar selama diisi.
- **Dapat tiket bercap.** Setiap tiket punya nomor, catatan petugas, dugaan lokasi, dan saran. Bisa diunduh atau dibagikan sebagai gambar.
- **Ditolak.** Coba lapor kehilangan kunci motor.
- **Lacak laporan.** Kabarnya bertambah seiring waktu, dan laporan bisa ditandai sudah ketemu.
- **Ambil barang temuan.** Ada satu barang di rak yang kalau diambil mengubah papan nama kantor.

## Catatan teknis

- HTML, CSS, dan JavaScript biasa. Tanpa library, tanpa proses build.
- Laporan disimpan di `localStorage`, tidak ada data yang dikirim ke server.
- Cap dan gambar tiket digambar dengan Canvas, jadi yang tampil di halaman sama dengan yang diunduh.
- Status pelacakan dihitung dari waktu laporan dibuat, jadi tetap berjalan walau halaman ditutup.
- Isi kertas menyesuaikan lebar kertasnya lewat container query, bukan lebar layar.
- Bisa dipakai penuh dengan keyboard dan menghormati pengaturan "kurangi gerakan".
- Tulisan pengunjung selalu diperlakukan sebagai teks, tidak pernah sebagai HTML.
- Kalau yang ditulis menyangkut duka, orang hilang, kekerasan, atau keinginan mengakhiri hidup, kantor berhenti bercanda, tidak menyimpan apa pun, dan menampilkan kontak bantuan.

## Menjalankan

Buka `index.html` di browser. Tidak perlu server.

## Isi folder

| File | Isinya |
| --- | --- |
| `index.html` | Struktur halaman dan ilustrasi SVG |
| `style.css` | Tampilan |
| `isi.js` | Semua teks: kategori, catatan petugas, barang temuan. Ubah di sini untuk menambah lelucon |
| `script.js` | Cara kerjanya |
| `aset/` | Font, ikon, dan gambar pratinjau |

Font: Archivo dan Courier Prime, lisensi SIL Open Font License (lihat `aset/LISENSI-FONT.txt`).
