# Brick Breaker

Game Brick Breaker berbasis web yang dibuat menggunakan **HTML, CSS, dan JavaScript**. Pemain menggerakkan paddle untuk memantulkan bola, menghancurkan balok, mengumpulkan skor, dan menyelesaikan level.

## Fitur

- Gameplay klasik Brick Breaker dengan tampilan modern.
- Level bertahap dengan jumlah balok yang meningkat.
- Tiga jenis ketahanan balok:
  - **Normal**: 1 hit.
  - **Reinforced**: 2 hit.
  - **Strong**: 3 hit.
- Sistem skor, 3 nyawa, dan best score.
- Efek suara serta tombol untuk mengaktifkan/menonaktifkannya.
- Light mode dan dark mode.
- Pause dan melanjutkan permainan.
- Menu utama, petunjuk, layar pause, game over, dan level selesai.

## Struktur Folder

Semua file berada dalam satu folder yang sama:

```text
brick-breaker/
├── index.html
├── style.css
├── game.js
└── README.md
```

## Cara Menjalankan

1. Unduh dan ekstrak file ZIP.
2. Pastikan keempat file berada di folder yang sama.
3. Buka `index.html` menggunakan browser modern, seperti Google Chrome, Microsoft Edge, atau Firefox.
4. Klik **PLAY GAME** untuk memulai.

Tidak diperlukan instalasi package atau server khusus.

## Kontrol Permainan

| Aksi | Kontrol |
|---|---|
| Gerakkan paddle ke kiri | `←` atau `A` |
| Gerakkan paddle ke kanan | `→` atau `D` |
| Gerakkan paddle dengan mouse | Gerakkan mouse pada area permainan |
| Luncurkan bola | Klik area permainan |
| Pause | `Space`, `Esc`, atau tombol pause |
| Lanjutkan permainan | `Space` atau tombol **RESUME** |

**Catatan:** Tombol `Space` digunakan untuk pause atau melanjutkan permainan. Bola diluncurkan dengan mengeklik area permainan.

## Aturan Permainan

1. Gerakkan paddle untuk menjaga bola agar tidak jatuh.
2. Pantulkan bola ke arah balok untuk menghancurkannya.
3. Balok dengan ketahanan lebih tinggi membutuhkan beberapa benturan.
4. Balok yang terkena bola memberikan poin.
5. Pemain memiliki 3 nyawa. Nyawa berkurang ketika bola jatuh melewati paddle.
6. Hancurkan seluruh balok untuk menyelesaikan level dan membuka level berikutnya.

## Pengaturan dan Penyimpanan

- Klik ikon bulan atau matahari di bagian atas untuk mengganti light mode dan dark mode.
- Klik ikon suara untuk mengaktifkan atau menonaktifkan efek suara.
- Best score dan pilihan tema disimpan menggunakan `localStorage` pada browser.
- Data tersimpan pada browser/perangkat yang digunakan. Menghapus data situs atau berpindah browser/perangkat dapat membuat data tersebut tidak tersedia.

## Teknologi

- **HTML5** — struktur halaman dan elemen permainan.
- **CSS3** — tata letak, tampilan responsif, dan tema.
- **JavaScript** — logika permainan, animasi Canvas, dan kontrol.
- **Canvas API** — menggambar area permainan.
- **Web Audio API** — menghasilkan efek suara.

## Kompatibilitas

Gunakan browser modern yang mendukung HTML5 Canvas, JavaScript, Web Audio API, dan `localStorage`. Efek suara dapat mulai berjalan setelah interaksi pertama dengan halaman karena kebijakan audio browser.

---

Dibuat sebagai proyek game web sederhana **Brick Breaker**.
