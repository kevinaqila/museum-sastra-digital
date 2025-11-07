import { db } from './firebase-config.js';
import {
    collection,
    getDocs,
    addDoc,
    onSnapshot,
    query,
    orderBy,
    doc,
    getDoc,
    updateDoc,
    setDoc,
    increment
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

function tampilkanPesan(pesan, tipe) {
    const feedbackAlert = document.getElementById('feedbackAlert');
    if (!feedbackAlert) {
        return;
    }
    feedbackAlert.textContent = pesan;
    feedbackAlert.className = 'alert';
    feedbackAlert.classList.add(tipe === 'sukses' ? 'alert-success' : 'alert-danger');
    feedbackAlert.style.display = 'block';
    setTimeout(() => {
        feedbackAlert.style.display = 'none';
    }, 3000);
}

function showSection(event, sectionId) {
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');

    const tabs = document.querySelectorAll('.nav-tab');
    tabs.forEach(tab => tab.classList.remove('active'));

    if (event && event.target) {
        event.target.classList.add('active');
    }
}
window.showSection = showSection;

window.bukaDetail = function(section, docId) {
    localStorage.setItem('lastActiveSection', section);
    window.location.href = `detail.html?section=${section}&id=${docId}`;
}

document.addEventListener('DOMContentLoaded', () => {
    const lastSection = localStorage.getItem('lastActiveSection');
    if (lastSection && document.getElementById(lastSection)) {
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => section.classList.remove('active'));
        document.getElementById(lastSection).classList.add('active');
        
        const tabs = document.querySelectorAll('.nav-tab');
        tabs.forEach(tab => {
            tab.classList.remove('active');
            if (tab.getAttribute('onclick')?.includes(lastSection)) {
                tab.classList.add('active');
            }
        });
        
        localStorage.removeItem('lastActiveSection');
    }
    
    trackAndDisplayVisitorCount();
    
    muatKaryaSiswa();
    muatBiografiPenulis();
    muatResensiKarya(); 
    muatKutipan(); 
    muatInfoSastra();
    muatDaftarTopik();
});

function potongTeks(teks, maxKarakter) {
    if(!teks) return '';
    if (teks.length <= maxKarakter) return teks;
    return teks.substring(0, maxKarakter) + '...';
}

document.getElementById('searchInput').addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase();
    const activeSection = document.querySelector('.content-section.active');
    if (!activeSection) return;

    const cards = activeSection.querySelectorAll('.card');
    let visibleCount = 0;
    
    cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            card.style.display = 'block';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    let noResultMsg = activeSection.querySelector('.no-result-message');
    
    if (visibleCount === 0 && searchTerm.trim() !== '') {
        if (!noResultMsg) {
            noResultMsg = document.createElement('div');
            noResultMsg.className = 'no-result-message';
            noResultMsg.style.cssText = `
                text-align: center;
                padding: 60px 20px;
                color: white;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 16px;
                margin: 20px auto;
                max-width: 500px;
                backdrop-filter: blur(10px);
            `;
            const grid = activeSection.querySelector('.cards-grid');
            if (grid) {
                grid.appendChild(noResultMsg);
            }
        }
        noResultMsg.innerHTML = `
            <div style="font-size: 64px; margin-bottom: 20px;">🔍</div>
            <h3 style="margin-bottom: 10px;">Tidak Ditemukan</h3>
            <p style="opacity: 0.9;">Tidak ada hasil untuk "<strong>${searchTerm}</strong>"</p>
            <p style="font-size: 14px; opacity: 0.8; margin-top: 10px;">Coba kata kunci lain atau hapus pencarian</p>
        `;
        noResultMsg.style.display = 'block';
    } else if (noResultMsg) {
        noResultMsg.style.display = 'none';
    }
});

function filterKarya(tipe) {
    const semuaKartu = document.querySelectorAll('#karya-siswa-grid .karya-card');
    const semuaTombol = document.querySelectorAll('#karya-filter-buttons .filter-btn');

    semuaTombol.forEach(btn => btn.classList.remove('active'));
    const tombolAktif = Array.from(semuaTombol).find(btn => 
        btn.textContent.trim() === tipe
    );
    if (tombolAktif) {
        tombolAktif.classList.add('active');
    }

    semuaKartu.forEach(card => {
        if (card.dataset.tipe === tipe) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}
window.filterKarya = filterKarya;

async function muatKaryaSiswa() {
    const wadah = document.querySelector('#karya-siswa-grid');
    if (!wadah) return;
    wadah.innerHTML = '<p class="text-white text-center">⏳ Memuat karya siswa...</p>';
    try {
        const q = query(collection(db, "karyaSiswa"), orderBy("dibuatPada", "desc"));
        const querySnapshot = await getDocs(q);
        wadah.innerHTML = '';

        if (querySnapshot.empty) {
            wadah.innerHTML = '<p class="text-white">Belum ada karya siswa.</p>';
            return;
        }
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const docId = doc.id;

            const kontenPreview = `<p class="karya-teks">${potongTeks(data.teks, 150)}</p>`;
            const tombolDetail = `
                <button class="btn-detail" onclick="bukaDetail('karya-siswa', '${docId}')">
                    <i class="bi bi-book-fill"></i> Baca Selengkapnya
                </button>
            `;

            const cardHTML = `
                <div class="card karya-card" data-id="${doc.id}" data-tipe="${data.tipe}">
                    <h3><i class="bi bi-pencil-fill" style="margin-right: 5px;"></i> ${data.judul}</h3>
                    <p><span class="label">Oleh:</span> ${data.penulis}</p>
                    <p><span class="label">Tipe:</span> ${data.tipe}</p>
                    <hr>
                    ${kontenPreview}
                    ${tombolDetail}
                </div>`;
            wadah.innerHTML += cardHTML;
        });
        filterKarya('Pantun');
    } catch (error) {
        wadah.innerHTML = '<p class="text-white">Gagal memuat data.</p>';
    }
}

async function muatBiografiPenulis() {
    const wadah = document.querySelector('#biografi .cards-grid');
    if (!wadah) return;
    wadah.innerHTML = '';
    try {
        const querySnapshot = await getDocs(collection(db, "biografi"));
        if (querySnapshot.empty) {
            wadah.innerHTML = '<p class="text-white">Belum ada data biografi.</p>';
            return;
        }
        
        const badgeColors = ['badge-primary', 'badge-success', 'badge-warning', 'badge-info', 'badge-purple', 'badge-danger'];
        
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const docId = doc.id;

            const cardHTML = `
                <div class="card" data-id="${doc.id}">
                    <h3><i class="bi bi-person-fill me-2"></i> ${data.nama}</h3>
                    <div>
                        ${data.badges ? data.badges.map((badge, index) => `<span class="badge ${badgeColors[index % badgeColors.length]}">${badge}</span>`).join(" ") : ""}
                    </div>
                    ${data.lahir ? `<p><span class="label">Lahir:</span> ${data.lahir}</p>` : ""}
                    ${data.wafat ? `<p><span class="label">Wafat:</span> ${data.wafat}</p>` : ""}
                    ${data.era ? `<p><span class="label">Era:</span> ${data.era}</p>` : ""}
                    <p>${potongTeks(data.deskripsi, 120)}</p>
                    ${data.imageUrl ? `<img src="${data.imageUrl}" alt="${data.nama}">` : ""}
                    <button class="btn-detail" onclick="bukaDetail('biografi', '${docId}')">
                        <i class="bi bi-person-circle"></i> Lihat Biografi Lengkap
                    </button>
                </div>`;
            wadah.innerHTML += cardHTML;
        });
    } catch (error) {
        wadah.innerHTML = '<p class="text-white">Gagal memuat data. Coba refresh halaman.</p>';
    }
}

async function muatResensiKarya() {
    const wadah = document.querySelector('#resensi .cards-grid');
    if (!wadah) return;
    wadah.innerHTML = '';
    try {
        const querySnapshot = await getDocs(collection(db, "resensi"));
        if (querySnapshot.empty) {
            wadah.innerHTML = '<p class="text-white">Belum ada data resensi.</p>';
            return;
        }
        
        const badgeColors = ['badge-primary', 'badge-success', 'badge-warning', 'badge-info', 'badge-purple', 'badge-danger'];
        
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const docId = doc.id;

            const cardHTML = `
                <div class="card" data-id="${doc.id}">
                    <h3><i class="bi bi-book-fill" style="margin-right: 5px;"></i> ${data.judul}</h3>
                    ${data.imageUrl ? `<img src="${data.imageUrl}" alt="${data.judul}">` : ""}
                    <div>
                        ${data.badges ? data.badges.map((badge, index) => `<span class="badge ${badgeColors[index % badgeColors.length]}">${badge}</span>`).join(" ") : ""}
                    </div>
                    ${data.genre ? `<p><span class="label">Genre:</span> ${data.genre}</p>` : ""}
                    ${data.tahun ? `<p><span class="label">Tahun:</span> ${data.tahun}</p>` : ""}
                    <p>${potongTeks(data.deskripsi, 120)}</p>
                    ${data.pesanMoral ? `<p><span class="label">Pesan Moral:</span> ${data.pesanMoral}</p>` : ""}
                    <button class="btn-detail" onclick="bukaDetail('resensi', '${docId}')">
                        <i class="bi bi-book-half"></i> Baca Resensi Lengkap
                    </button>
                </div>`;
            wadah.innerHTML += cardHTML;
        });
    } catch (error) {
        wadah.innerHTML = '<p class="text-white">Gagal memuat data. Coba refresh halaman.</p>';
    }
}

async function muatKutipan() {
    const wadah = document.querySelector('#kutipan .cards-grid');
    if (!wadah) return;
    wadah.innerHTML = '';
    try {
        const querySnapshot = await getDocs(collection(db, "kutipan"));
        if (querySnapshot.empty) {
            wadah.innerHTML = '<p class="text-white">Belum ada data kutipan.</p>';
            return;
        }
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const cardHTML = `
                <div class="card quote-card" data-id="${doc.id}">
                    <p>"${data.teks}"</p>
                    <p style="margin-top: 20px; font-size: 0.9em; font-style: normal;">${data.sumber}</p>
                </div>`;
            wadah.innerHTML += cardHTML;
        });
    } catch (error) {
        wadah.innerHTML = '<p class="text-white">Gagal memuat data. Coba refresh halaman.</p>';
    }
}

async function muatInfoSastra() {
    const wadah = document.querySelector('#info .cards-grid');
    if (!wadah) return;
    wadah.innerHTML = '';
    try {
        const querySnapshot = await getDocs(collection(db, "infoSastra"));
        if (querySnapshot.empty) {
            wadah.innerHTML = '<p class="text-white">Belum ada data info sastra.</p>';
            return;
        }
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const docId = doc.id;
            
            let metaInfo = [];
            if (data.kategori) metaInfo.push(`<span class="label">${data.kategori}</span>`);
            if (data.era) metaInfo.push(`<span class="label">Era: ${data.era}</span>`);
            if (data.tokohUtama) metaInfo.push(`<span class="label">Tokoh/Tema: ${data.tokohUtama}</span>`);
            
            const metaHTML = metaInfo.length > 0 ? `<p>${metaInfo.join(' • ')}</p>` : '';

            let cardHTML;

            if (data.imageUrl) {
                cardHTML = `
                    <div class="card card-with-image" data-id="${docId}">
                        <h3><i class="bi bi-info-circle-fill me-2"></i> ${data.judul}</h3>
                        ${metaHTML}
                        <img src="${data.imageUrl}" alt="${data.judul}">
                        <p>${potongTeks(data.deskripsi, 120)}</p>
                        <button class="btn-detail" onclick="bukaDetail('info', '${docId}')">
                            <i class="bi bi-arrow-right-circle-fill"></i> Baca Selengkapnya
                        </button>
                    </div>`;
            } else {
                cardHTML = `
                    <div class="card card-no-image" data-id="${docId}">
                        <div class="card-icon">
                            <i class="bi bi-file-text-fill"></i>
                        </div>
                        <h3>${data.judul}</h3>
                        ${metaHTML}
                        <p>${potongTeks(data.deskripsi, 150)}</p>
                        <button class="btn-detail" onclick="bukaDetail('info', '${docId}')">
                            <i class="bi bi-arrow-right-circle-fill"></i> Baca Selengkapnya
                        </button>
                    </div>`;
            }
            wadah.innerHTML += cardHTML;
        });
    } catch (error) {
        wadah.innerHTML = '<p class="text-white">Gagal memuat data. Coba refresh halaman.</p>';
    }
}

let currentTopikId = null;
let unsubscribeBalasan = null; 

function gantiTampilanDiskusi(viewId) {
    document.querySelectorAll('.diskusi-view').forEach(view => {
        view.classList.remove('active');
    });
    document.getElementById(viewId).classList.add('active');
}

document.getElementById('btn-tampilkan-form-topik').addEventListener('click', () => {
    gantiTampilanDiskusi('diskusi-form-view');
});

document.getElementById('btn-batal-topik').addEventListener('click', () => {
    gantiTampilanDiskusi('diskusi-list-view');
});

document.getElementById('btn-kembali-ke-list').addEventListener('click', () => {
    if (unsubscribeBalasan) {
        unsubscribeBalasan(); 
    }
    gantiTampilanDiskusi('diskusi-list-view');
});

document.getElementById('btn-submit-topik').addEventListener('click', async () => {
    const namaInput = document.getElementById('formTopik-nama').value;
    const kelasInput = document.getElementById('formTopik-kelas').value;
    const judul = document.getElementById('formTopik-judul').value;
    const teks = document.getElementById('formTopik-teks').value;
    const tombol = document.getElementById('btn-submit-topik');

    const namaPenulis = `${namaInput}, ${kelasInput}`; 

    if (!namaInput || !kelasInput || !judul || !teks) {
        tampilkanPesan("Harap isi semua field untuk membuat topik.", "gagal");
        return;
    }

    tombol.disabled = true;
    tombol.innerHTML = "Mengirim...";

    try {
        await addDoc(collection(db, "diskusi"), {
            author: namaPenulis,
            judul: judul,
            teks: teks,
            dibuatPada: new Date(),
            jumlahBalasan: 0
        });
        
        tampilkanPesan("Topik baru berhasil dibuat!", "sukses");
        document.getElementById('formTopik-nama').value = '';
        document.getElementById('formTopik-kelas').value = '';
        document.getElementById('formTopik-judul').value = '';
        document.getElementById('formTopik-teks').value = '';
        gantiTampilanDiskusi('diskusi-list-view');
    } catch (error) {
        tampilkanPesan("Gagal menyimpan topik.", "gagal");
    } finally {
        tombol.disabled = false;
        tombol.innerHTML = "Kirim Topik";
    }
});

async function muatDaftarTopik() {
    const wadah = document.getElementById('diskusi-list-container');
    if (!wadah) return;

    const q = query(collection(db, "diskusi"), orderBy("dibuatPada", "desc"));

    onSnapshot(q, (querySnapshot) => {
        wadah.innerHTML = '';
        if (querySnapshot.empty) {
            wadah.innerHTML = '<p class="text-muted p-3">Belum ada topik diskusi. Jadilah yang pertama!</p>';
            return;
        }
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const topikId = doc.id;
            
            const itemHTML = `
                <div class="topic-list-item" onclick="tampilkanDetailTopik('${topikId}')">
                    <h5>${data.judul}</h5>
                    <p class="author mb-4">Oleh: ${data.author} - ${data.dibuatPada.toDate().toLocaleDateString('id-ID')}</p>
        <span class="badge badge-primary d-inline-block mt-2">${data.jumlahBalasan || 0} Balasan</span>
                </div>
            `;
            wadah.innerHTML += itemHTML;
        });
    });
}
window.tampilkanDetailTopik = tampilkanDetailTopik;

async function tampilkanDetailTopik(topikId) {
    currentTopikId = topikId; 
    gantiTampilanDiskusi('diskusi-detail-view');

    const wadahTopik = document.getElementById('diskusi-detail-topik');
    const wadahBalasan = document.getElementById('diskusi-detail-balasan-list');
    
    wadahTopik.innerHTML = '<p class="text-muted p-3">Memuat topik...</p>';
    wadahBalasan.innerHTML = '<p class="text-muted p-3">Memuat balasan...</p>';

    try {
        const docRef = doc(db, "diskusi", topikId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            const data = docSnap.data();
            wadahTopik.innerHTML = `
                <h4>${data.judul}</h4>
                <p class="author">Oleh: ${data.author} - ${data.dibuatPada.toDate().toLocaleDateString('id-ID')}</p>
                <p>${data.teks.replace(/\n/g, '<br>')}</p>
            `;
        } else {
            wadahTopik.innerHTML = '<p class="text-danger p-3">Topik tidak ditemukan.</p>';
        }
    } catch (error) {
        wadahTopik.innerHTML = '<p class="text-danger p-3">Gagal memuat topik.</p>';
    }

    const qBalasan = query(collection(db, "diskusi", topikId, "balasan"), orderBy("dibuatPada", "asc"));
    
    unsubscribeBalasan = onSnapshot(qBalasan, (querySnapshot) => {
        wadahBalasan.innerHTML = '';
        if (querySnapshot.empty) {
            wadahBalasan.innerHTML = '<p class="text-muted p-3">Belum ada balasan.</p>';
            return;
        }
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const balasanHTML = `
                <div class="discussion-post" data-id="${doc.id}">
                    <p class="author" style="font-weight: 600; color: #555;">Oleh: ${data.author}</p>
                    <p>${data.teks.replace(/\n/g, '<br>')}</p>
                    <small class="text-muted">${data.dibuatPada.toDate().toLocaleDateString('id-ID')}</small>
                </div>
            `;
            wadahBalasan.innerHTML += balasanHTML;
        });
    });
}

document.getElementById('btn-submit-balasan').addEventListener('click', async () => {
    const namaInput = document.getElementById('formBalasan-nama').value;
    const kelasInput = document.getElementById('formBalasan-kelas').value; 
    const teks = document.getElementById('formBalasan-teks').value;
    const tombol = document.getElementById('btn-submit-balasan');
    const namaPenulis = `${namaInput}, ${kelasInput}`;

    if (!namaInput || !kelasInput || !teks) {
        tampilkanPesan("Nama, kelas, dan teks balasan tidak boleh kosong.", "gagal");
        return;
    }
    if (!currentTopikId) {
        tampilkanPesan("Error: ID Topik tidak ditemukan.", "gagal");
        return;
    }

    tombol.disabled = true;
    tombol.innerHTML = "Mengirim...";

    try {
        await addDoc(collection(db, "diskusi", currentTopikId, "balasan"), {
            author: namaPenulis, 
            teks: teks,
            dibuatPada: new Date()
        });

        const topikRef = doc(db, "diskusi", currentTopikId);
        const topikSnap = await getDoc(topikRef);
        const jumlahBalasanSekarang = topikSnap.data().jumlahBalasan || 0;
        await updateDoc(topikRef, {
            jumlahBalasan: jumlahBalasanSekarang + 1
        });
        
        tampilkanPesan("Balasan berhasil dikirim!", "sukses");
        document.getElementById('formBalasan-nama').value = '';
        document.getElementById('formBalasan-kelas').value = '';
        document.getElementById('formBalasan-teks').value = '';

    } catch (error) {
        tampilkanPesan("Gagal mengirim balasan.", "gagal");
    } finally {
        tombol.disabled = false;
        tombol.innerHTML = "Kirim Balasan";
    }
});

async function trackAndDisplayVisitorCount() {
    try {
        const visitorRef = doc(db, "analytics", "visitorCount");
        await setDoc(visitorRef, {
            totalViews: increment(1),
            lastVisit: new Date()
        }, { merge: true });
        
        const visitorSnap = await getDoc(visitorRef);
        const countElement = document.getElementById('visitor-count');
        
        if (countElement) {
            if (visitorSnap.exists()) {
                const count = visitorSnap.data().totalViews || 0;
                countElement.textContent = count.toLocaleString('id-ID');
            } else {
                countElement.textContent = '1';
            }
        }
    } catch (error) {
        console.error("Error with visitor counter:", error);
        const countElement = document.getElementById('visitor-count');
        if (countElement) {
            countElement.textContent = '-';
        }
    }
}