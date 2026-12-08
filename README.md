# Museum Sastra Digital

Platform web mading dan museum sastra digital untuk **SMP Negeri 25 Surabaya**. Dibangun sebagai aplikasi web *serverless* menggunakan Firebase agar sekolah dapat mengelola karya siswa, materi sastra, dan forum diskusi secara mandiri tanpa biaya server.

[![Live Demo](https://img.shields.io/badge/Live-Demo-2ea44f?style=flat)](https://mading-digital-smp-25-surabaya.web.app)
[![Firebase](https://img.shields.io/badge/Firebase-12.5.0-FFCA28?style=flat&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3.2-7952B3?style=flat&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)

**Live Demo:** https://mading-digital-smp-25-surabaya.web.app

---

## Ringkasan Proyek

Proyek ini dibuat untuk memfasilitasi publikasi karya literasi siswa (pantun, puisi, cerpen), informasi tokoh & buku sastra, serta ruang diskusi online bagi siswa SMP Negeri 25 Surabaya. Seluruh konten dikelola melalui panel admin (*CMS*) sehingga guru atau pengurus dapat menambah, mengubah, dan memoderasi konten tanpa menyentuh kode.

---

## Fitur Utama

- **6 Modul Konten Publik**: Karya Siswa, Biografi Penulis, Resensi Buku, Kutipan Inspiratif, Info Sastra, dan Pojok Diskusi.
- **Forum Diskusi Real-time**: Siswa dapat membuat topik dan membalas diskusi secara langsung menggunakan Firestore `onSnapshot` listener.
- **Panel Admin (CMS)**: Autentikasi admin (Firebase Auth), CRUD seluruh kategori konten, moderasi diskusi, serta upload gambar ke Firebase Storage (validasi tipe gambar & batas 2 MB) dengan *progress bar*.
- **Visitor Counter**: Penghitung kunjungan otomatis menggunakan operasi `increment()` Firestore.
- **Keamanan Berbasis Rules**: Akses baca publik dan akses tulis khusus admin diatur langsung pada `firestore.rules` dan `storage.rules`.

---

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6 Modules), Bootstrap 5.3.2, Bootstrap Icons
- **Backend & Infrastruktur:** Firebase Firestore, Firebase Storage, Firebase Authentication, Firebase Hosting

---

## Struktur Singkat

```text
museum-sastra-digital/
├── index.html               # Halaman utama publik
├── detail.html              # Halaman detail konten
├── admin.html               # Panel admin (CMS)
├── assets/
│   ├── css/                 # Styling (style, detail, admin)
│   └── js/                  # Modular JS (firebase-config, auth, main, detail, cms)
├── firebase.json            # Konfigurasi Hosting & Rules
├── firestore.rules          # Aturan akses database
└── storage.rules            # Aturan akses upload gambar
```

---

## Menjalankan & Deploy

```bash
git clone <repository-url>
cd museum-sastra-digital
firebase login
firebase deploy
```

> Sesuaikan konfigurasi project pada `.firebaserc` dan `assets/js/firebase-config.js` sebelum deploy ke project Firebase sendiri.

---

## Lisensi

Dirilis di bawah [MIT License](LICENSE).
