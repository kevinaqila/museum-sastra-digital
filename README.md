# 📚 Museum Sastra Digital

**Platform Digital Interaktif untuk Mengeksplorasi Kekayaan Sastra Indonesia**

[![Firebase](https://img.shields.io/badge/Firebase-12.5.0-FFCA28?style=flat&logo=firebase)](https://firebase.google.com/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3.2-7952B3?style=flat&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?style=flat&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Live Demo](https://img.shields.io/badge/Live-Demo-success?style=flat)](https://mading-digital-smp-25-surabaya.web.app)

## 🌐 Live Demo

**Visit Website:** [https://mading-digital-smp-25-surabaya.web.app](https://mading-digital-smp-25-surabaya.web.app)

---

## 📖 Tentang Proyek

**Museum Sastra Digital** adalah platform interaktif yang dikembangkan untuk SMP Negeri 25 Surabaya sebagai bagian dari Program Asistensi Mengajar. Platform ini memungkinkan siswa untuk mengeksplorasi, belajar, dan berkontribusi dalam dunia sastra Indonesia melalui berbagai fitur yang menarik dan edukatif.

### ✨ Fitur Utama

#### Public Features
- 💡 **Karya Siswa** - Koleksi pantun, puisi, dan cerpen karya siswa dengan kategori badge
- 📚 **Biografi Penulis** - Profil lengkap tokoh sastrawan Indonesia dengan foto
- 📖 **Resensi Karya** - Ulasan mendalam tentang buku sastra dengan cover buku
- 💭 **Kutipan Inspiratif** - Kumpulan quote motivasi dengan gradient card design
- ℹ️ **Info Sastra** - Artikel edukatif tentang dunia sastra Indonesia
- 💬 **Pojok Diskusi** - Forum real-time untuk siswa berdiskusi sastra
- 📊 **Visitor Counter** - Tracking jumlah pengunjung website

#### Admin Features
- 🔐 **Secure Authentication** - Login admin dengan Firebase Auth + custom show/hide password
- ➕ **Create Content** - Form lengkap untuk tambah konten dengan image upload
- ✏️ **Edit Content** - Update konten existing dengan pre-filled data
- 🗑️ **Delete Content** - Hapus dengan modal konfirmasi
- 📤 **Upload Management** - Progress bar untuk upload gambar (max 2MB)
- 🎯 **Content Moderation** - Kelola topik diskusi dan balasan siswa
- 📱 **Responsive Admin Panel** - Sidebar collapsible untuk mobile

---

## 🎯 Problem & Solution

### Problem Statement
- ❌ Sekolah tidak punya platform digital untuk showcase karya siswa
- ❌ Informasi sastra terpisah-pisah dan sulit diakses
- ❌ Tidak ada forum diskusi online untuk literasi
- ❌ Guru kesulitan manage konten tanpa technical knowledge

### Solution Delivered
- ✅ Web app full-stack dengan 6 modul konten terintegrasi
- ✅ Admin panel intuitif tanpa perlu coding knowledge
- ✅ Forum diskusi real-time dengan Firestore listeners
- ✅ Responsive design accessible dari semua device
- ✅ Free hosting dengan Firebase (sesuai budget sekolah)

---

## 🚀 Teknologi yang Digunakan

### Frontend
- **HTML5** - Semantic markup dengan SEO optimization
- **CSS3** - Custom styling dengan gradient animations & glassmorphism
- **JavaScript (ES6+)** - Modular code dengan ES6 modules & async/await
- **Bootstrap 5.3.2** - Responsive UI framework
- **Bootstrap Icons 1.11.3** - Modern icon library

### Backend & Cloud Services
- **Firebase Firestore** - NoSQL real-time database dengan live listeners
- **Firebase Storage** - Cloud storage untuk images dengan size validation (2MB)
- **Firebase Authentication** - Email/password auth untuk admin
- **Firebase Hosting** - CDN hosting dengan SSL
- **Firebase Security Rules** - Database & storage protection

### Development Tools
- **Firebase CLI** - Deployment & management tools
- **Git** - Version control system
- **VS Code** - Code editor dengan ESLint

### Key Technical Implementations
- ✅ **Real-time Updates** - onSnapshot listeners untuk auto-refresh data
- ✅ **Image Optimization** - 2MB upload limit + TinyPNG integration
- ✅ **Security** - Firestore rules (public read, admin write)
- ✅ **Analytics** - Visitor counter dengan increment() function
- ✅ **Form Validation** - Client-side validation sebelum submit
- ✅ **Error Handling** - Try-catch blocks dengan user-friendly messages

---

## 🏗️ Architecture & Database Schema

### System Architecture
```
┌──────────────────┐
│  Client Browser  │
│  (HTML/CSS/JS)   │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Firebase SDK    │
│  (Client-side)   │
└────────┬─────────┘
         │
         ▼
┌─────────────────────────────┐
│    Firebase Services        │
├─────────────────────────────┤
│ • Firestore (Database)      │
│ • Storage (Images)          │
│ • Authentication (Admin)    │
│ • Hosting (Static CDN)      │
│ • Security Rules            │
└─────────────────────────────┘
```

### Firestore Collections
```javascript
📦 Firestore Database
 ┣ 📂 karyaSiswa          // Student literary works
 ┃  ┗ 📄 {docId}
 ┃     ┣ judul: string
 ┃     ┣ penulis: string
 ┃     ┣ kelas: string
 ┃     ┣ jenis: string (Pantun|Puisi|Cerpen)
 ┃     ┣ konten: string
 ┃     ┗ dibuatPada: timestamp
 ┃
 ┣ 📂 biografi            // Author biographies
 ┃  ┗ 📄 {docId}
 ┃     ┣ nama: string
 ┃     ┣ tahunLahir: string
 ┃     ┣ asal: string
 ┃     ┣ genre: array
 ┃     ┣ deskripsi: string
 ┃     ┣ fotoUrl: string
 ┃     ┗ dibuatPada: timestamp
 ┃
 ┣ 📂 resensi             // Book reviews
 ┣ 📂 kutipan             // Inspirational quotes
 ┣ 📂 infoSastra          // Literature info articles
 ┃
 ┣ 📂 diskusi             // Discussion forum
 ┃  ┗ 📄 {topikId}
 ┃     ┣ judul: string
 ┃     ┣ author: string
 ┃     ┣ teks: string
 ┃     ┣ jumlahBalasan: number
 ┃     ┣ dibuatPada: timestamp
 ┃     ┗ 📂 balasan       // Nested replies
 ┃        ┗ 📄 {balasanId}
 ┃           ┣ author: string
 ┃           ┣ teks: string
 ┃           ┗ dibuatPada: timestamp
 ┃
 ┗ 📂 analytics           // Website analytics
    ┗ 📄 visitorCount
       ┣ totalViews: number
       ┗ lastVisit: timestamp
```

### Firebase Storage Structure
```
📦 Storage Bucket
 ┣ 📂 biografi/          // Author photos
 ┃  ┗ 🖼️ {timestamp}_{filename}
 ┣ 📂 resensi/           // Book covers
 ┃  ┗ 🖼️ {timestamp}_{filename}
 ┗ 📂 info/              // Info article images
    ┗ 🖼️ {timestamp}_{filename}
```

---

## 📁 Struktur Proyek

```
MadingDigital/
├── assets/
│   ├── css/
│   │   ├── style.css           # Styling halaman utama
│   │   ├── detail.css          # Styling halaman detail
│   │   └── admin.css           # Styling panel admin
│   ├── images/
│   │   └── logo-smpn25.png     # Logo sekolah
│   └── js/
│       ├── firebase-config.js  # Konfigurasi Firebase
│       ├── auth.js             # Autentikasi admin
│       ├── main.js             # Logika halaman utama
│       ├── detail.js           # Logika halaman detail
│       └── cms.js              # Content Management System
├── public/
│   ├── 404.html                # Halaman error 404
│   └── index.html              # Redirect page
├── index.html                  # Halaman utama
├── detail.html                 # Halaman detail konten
├── admin.html                  # Panel admin
├── firebase.json               # Konfigurasi Firebase
├── firestore.rules             # Security rules database
├── firestore.indexes.json      # Database indexes
├── storage.rules               # Security rules storage
├── .gitignore                  # Git ignore file
└── README.md                   # Dokumentasi proyek
```

---

## 🛠️ Instalasi & Setup

### Prasyarat

- Node.js (v14 atau lebih baru)
- npm atau yarn
- Akun Firebase
- Git

### Langkah Instalasi

1. **Clone Repository**
   ```bash
   git clone <repository-url>
   cd MadingDigital
   ```

2. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

3. **Login ke Firebase**
   ```bash
   firebase login
   ```

4. **Inisialisasi Firebase (Jika belum)**
   ```bash
   firebase init
   ```
   Pilih:
   - ✅ Firestore
   - ✅ Storage
   - ✅ Hosting

5. **Konfigurasi Firebase**
   
   Edit file `assets/js/firebase-config.js` dengan kredensial Firebase Anda:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_AUTH_DOMAIN",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_STORAGE_BUCKET",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_APP_ID",
     measurementId: "YOUR_MEASUREMENT_ID"
   };
   ```

6. **Deploy Security Rules**
   ```bash
   firebase deploy --only firestore:rules,storage
   ```

7. **Deploy Aplikasi**
   ```bash
   firebase deploy
   ```

---

## 🔐 Konfigurasi Keamanan

### ⚠️ Note on Firebase Configuration

**Firebase API keys are safe to commit to public repositories.** Unlike traditional API keys, Firebase API keys are not secrets and are designed to be included in client-side code. 

**Security is enforced through:**
- ✅ **Firestore Security Rules** - Controls database access
- ✅ **Storage Security Rules** - Controls file upload/download  
- ✅ **Firebase Authentication** - Admin-only operations
- ✅ **Budget Alerts** - Prevents cost overrun

Read more: [Firebase API Keys Documentation](https://firebase.google.com/docs/projects/api-keys)

---

### Firestore Security Rules

```javascript
// Public read access, admin-only write
match /karyaSiswa/{docId} {
  allow read: if true;
  allow write, delete: if request.auth != null;
}

// Discussion: Public create, admin moderate
match /diskusi/{topikId} {
  allow read: if true;
  allow create: if true;  // Students can create topics
  allow update, delete: if request.auth != null;
  
  match /balasan/{balasanId} {
    allow read: if true;
    allow create: if true;  // Students can reply
    allow update, delete: if request.auth != null;
  }
}

// Analytics: Public write for visitor counter
match /analytics/{docId} {
  allow read: if true;
  allow write: if docId == 'visitorCount';
}
```

### Storage Security Rules

```javascript
// 2MB max file size, images only, admin-only upload
match /{folder}/{filename} {
  allow read: if true;
  allow write: if request.auth != null
             && request.resource.size < 2 * 1024 * 1024
             && request.resource.contentType.matches('image/.*');
}
```

### Admin Authentication
- Email/password login via Firebase Auth
- Session persistence with `setPersistence()`
- Secure logout with `signOut()`
- Custom show/hide password toggle

---

## 📊 Key Features Implementation

### 1. Real-time Discussion Forum
```javascript
// Live listener untuk auto-update diskusi
onSnapshot(query(collection(db, "diskusi"), 
  orderBy("dibuatPada", "desc")), (snapshot) => {
  // Auto-refresh UI when new topics added
});
```

### 2. Visitor Counter with Atomic Increment
```javascript
// Increment counter tanpa race condition
await setDoc(doc(db, "analytics", "visitorCount"), {
  totalViews: increment(1),
  lastVisit: new Date()
}, { merge: true });
```

### 3. Image Upload with Progress Tracking
```javascript
// Real-time upload progress bar
const uploadTask = uploadBytesResumable(storageRef, file);
uploadTask.on('state_changed', (snapshot) => {
  const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
  progressBar.style.width = progress + '%';
});
```

### 4. Dynamic Content Loading
```javascript
// Lazy loading content dengan pagination support
const contentQuery = query(collection(db, "karyaSiswa"), 
  orderBy("dibuatPada", "desc"), 
  limit(20));
```

---

## 💻 Penggunaan

### Untuk Pengunjung/Siswa

1. Buka website di browser
2. Jelajahi berbagai tab: Karya Siswa, Biografi, Resensi, dll.
3. Gunakan fitur pencarian untuk menemukan konten spesifik
4. Klik "Lihat Detail" untuk membaca konten lengkap
5. Buat topik diskusi atau balas di **Pojok Diskusi**

### Untuk Admin

1. Akses halaman admin: `https://your-domain.com/admin.html`
2. Login dengan email dan password admin
3. Gunakan menu sidebar untuk mengelola konten:
   - **Dashboard** - Statistik dan ringkasan
   - **Karya Siswa** - Kelola karya siswa
   - **Biografi** - Kelola biografi penulis
   - **Resensi** - Kelola resensi buku
   - **Kutipan** - Kelola kutipan
   - **Info Sastra** - Kelola informasi sastra
   - **Diskusi** - Moderasi forum diskusi
4. Upload gambar untuk biografi, resensi, dan info sastra
5. Edit atau hapus konten yang ada

---

## 📊 Fitur Admin Dashboard

### Dashboard Utama
- 📈 Statistik total konten per kategori
- 🆕 Aktivitas diskusi terbaru
- 📝 Konten terbaru yang ditambahkan

### Manajemen Konten
- ➕ **Tambah** konten baru dengan form yang mudah
- ✏️ **Edit** konten yang sudah ada
- 🗑️ **Hapus** konten dengan konfirmasi
- 📤 **Upload** gambar dengan progress bar
- 👁️ **Preview** konten sebelum publish

### Moderasi Diskusi
- 📋 Lihat semua topik diskusi
- 💬 Lihat semua balasan per topik
- 🗑️ Hapus diskusi atau balasan yang tidak pantas
- 📊 Monitor jumlah balasan per topik

---

## 🎨 Kustomisasi

### Mengubah Warna Tema

Edit file `assets/css/style.css`:

```css
/* Gradient background */
background: linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #7e22ce 100%);

/* Button gradient */
background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%);
```

### Mengubah Logo

Ganti file `assets/images/logo-smpn25.png` dengan logo sekolah Anda.

### Menambah Badge Biografi

Edit array `badgeColors` di `assets/js/main.js` dan `assets/js/detail.js`.

---

## 🐛 Troubleshooting

### Upload Gambar Gagal

**Masalah:** Error saat upload gambar

**Solusi:**
1. Pastikan Storage Rules sudah di-deploy
2. Cek apakah admin sudah login
3. Periksa ukuran file (maksimal sesuai quota Firebase)

### Data Tidak Muncul

**Masalah:** Konten tidak tampil di halaman utama

**Solusi:**
1. Buka Console Browser (F12) untuk cek error
2. Pastikan Firestore Rules sudah di-deploy
3. Cek koneksi internet
4. Refresh halaman atau clear cache

### Login Admin Gagal

**Masalah:** Tidak bisa login ke panel admin

**Solusi:**
1. Pastikan user sudah dibuat di Firebase Authentication
2. Cek email dan password
3. Pastikan Firebase config sudah benar
4. Cek Console Browser untuk error detail

---

## 📱 Responsive Design

Website telah dioptimasi untuk berbagai ukuran layar:

- 📱 **Mobile** (< 768px) - Menu hamburger, layout vertikal
- 💻 **Tablet** (768px - 1024px) - Layout adaptif
- 🖥️ **Desktop** (> 1024px) - Full features dengan sidebar

---

## 🚀 Deployment

### Deploy ke Firebase Hosting

```bash
# Deploy semua
firebase deploy

# Deploy hanya hosting
firebase deploy --only hosting

# Deploy hanya rules
firebase deploy --only firestore:rules,storage
```

### Custom Domain

1. Buka Firebase Console
2. Pergi ke **Hosting**
3. Klik **Add custom domain**
4. Ikuti instruksi untuk setup DNS

---

## 📈 Roadmap & Fitur Masa Depan

- [ ] 🔔 Sistem notifikasi untuk balasan diskusi baru
- [ ] 🌙 Mode gelap (dark mode)
- [ ] 📥 Export konten ke PDF
- [ ] 🏆 Sistem poin/badge untuk siswa aktif
- [ ] 🔍 Advanced search dengan filter
- [ ] 📊 Analytics dashboard untuk admin
- [ ] 💾 Backup otomatis database
- [ ] 🌐 Multi-language support

---

## 👥 Kontributor

**Dikembangkan oleh:**
- Mahasiswa Pendidikan Bahasa dan Sastra Indonesia
- Program Asistensi Mengajar

**Untuk:**
- SMP Negeri 25 Surabaya

---

## 📄 Lisensi

Proyek ini dilisensikan di bawah **MIT License**.

```
Copyright (c) 2025 SMP Negeri 25 Surabaya

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
```

---

## 📞 Kontak & Support

**SMP Negeri 25 Surabaya**
- 📧 Email: info@smpn25surabaya.sch.id
- 🌐 Website: [smpn25surabaya.sch.id](https://smpn25surabaya.sch.id)
- 📍 Alamat: Surabaya, Jawa Timur, Indonesia

---

## 🙏 Acknowledgments

- Firebase Team untuk platform yang luar biasa
- Bootstrap Team untuk framework CSS
- Komunitas sastra Indonesia
- Seluruh siswa dan guru SMP Negeri 25 Surabaya

---

<div align="center">

**Dibuat dengan ❤️ untuk Pendidikan Sastra Indonesia**

⭐ **Star this repository jika bermanfaat!** ⭐

© 2025 SMP Negeri 25 Surabaya - Museum Sastra Digital

</div>
