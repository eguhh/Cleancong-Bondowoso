# Cleancong Website

Website statis untuk Cleancong, jasa kebersihan rumah, kantor, dan kost di Bondowoso.

## Menjalankan

Buka `index.html` langsung di browser, atau jalankan server lokal:

```powershell
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Yang perlu diubah sebelum online

1. **Nomor WhatsApp** — buka `assets/js/main.js`, ganti `WA_NUMBER = '6281234567890'` dengan nomor admin asli (format internasional tanpa `+`). Nomor ini juga dipakai di data terstruktur `index.html`.
2. **Harga tambahan** — daftar layanan tambahan dan tarifnya ada di `ADDONS` pada `assets/js/main.js`.
3. **Tarif dasar** — ubah `RATE_PER_M2 = 5000` bila tarif per m² berubah.
4. **Jam operasional** — atur di `updateOpenStatus()` (`07.00–17.00`, Senin–Sabtu) dan teks footer.

## Struktur

- `index.html` — semua konten halaman.
- `assets/css/styles.css` — design system dan layout.
- `assets/js/main.js` — kalkulator, form WhatsApp, menu, animasi.
- `assets/favicon.png` — ikon situs dari logo Cleancong.
- `assets/apple-touch-icon.png` — ikon untuk layar utama iOS.
- `images/logo-icon.png` — ikon logo transparan untuk header dan footer.
- `images/logo.jpg` — file logo asli.

Palet utama: `#F7F7FF` (ghost) dan `#27187E` (persian).

## Fitur

- Hero editorial dengan kartu checklist hasil kebersihan dan ticker layanan.
- Empat paket layanan yang bisa langsung memilih paket ke kalkulator.
- Kalkulator interaktif: paket, luas (input + slider + stepper), frekuensi, dan add-on.
- Ringkasan estimasi otomatis, diteruskan ke formulir pemesanan.
- Formulir dengan validasi, ringkasan pesanan, dan pengiriman pesan terstruktur ke WhatsApp.
- Status buka/tutup kantor otomatis berdasarkan jam perangkat.
- FAQ accordion, menu seluler dengan focus trap, skip link, dan navigasi aktif.
- Animasi muncul saat scroll yang otomatis nonaktif untuk `prefers-reduced-motion`.
- CTA lengket di ponsel yang disembunyikan saat berada di kalkulator atau formulir.
- Responsif dari 280px hingga layar lebar; layout 1/2/4 kolom menyesuaikan perangkat.

