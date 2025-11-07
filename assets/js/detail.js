import { db } from './firebase-config.js';
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

window.kembaliKeHome = function() {
    window.location.href = 'index.html';
};

async function muatDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const section = urlParams.get('section');
    const id = urlParams.get('id');

    const detailContainer = document.getElementById('detailContent');

    if (!detailContainer) {
        return;
    }

    if (!section || !id) {
        detailContainer.innerHTML = `
            <div class="error-message">
                <h2>❌ Data tidak ditemukan</h2>
                <p>Silakan kembali ke halaman utama.</p>
            </div>
        `;
        return;
    }

    try {
        const collectionMap = {
            'resensi': 'resensi',
            'biografi': 'biografi',
            'karya-siswa': 'karyaSiswa',
            'info': 'infoSastra'
        };

        const collectionName = collectionMap[section];
        if (!collectionName) {
            throw new Error('Section tidak dikenal');
        }

        const docRef = doc(db, collectionName, id);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
            throw new Error('Data tidak ditemukan');
        }

        const item = { id: docSnap.id, ...docSnap.data() };

        switch(section) {
            case 'resensi':
                renderResensiDetail(item, detailContainer);
                break;
            case 'biografi':
                renderBiografiDetail(item, detailContainer);
                break;
            case 'karya-siswa':
                renderKaryaDetail(item, detailContainer);
                break;
            case 'info':
                renderInfoDetail(item, detailContainer);
                break;
            default:
                throw new Error('Section tidak dikenal');
        }

        document.title = `${item.judul || item.nama} - Museum Sastra Digital`;

    } catch (error) {
        detailContainer.innerHTML = `
            <div class="error-message">
                <h2>❌ Terjadi kesalahan</h2>
                <p>${error.message}</p>
            </div>
        `;
    }
}

function renderResensiDetail(item, detailContainer) {
    const html = `
        <div class="detail-header">
            <h1 style="text-align: center;">📖 ${item.judul}</h1>
            <div class="detail-meta" style="text-align: center; justify-content: center;">
                ${item.penulis ? `
                <div class="detail-meta-item">
                    <i class="bi bi-person-fill"></i>
                    <span><strong>Diresensi oleh:</strong> ${item.penulis}</span>
                </div>
                ` : ''}
            </div>
        </div>

        <div class="detail-body">
            ${item.imageUrl ? `<img src="${item.imageUrl}" alt="${item.judul}" class="resensi-cover">` : ''}
            
            <div class="resensi-info-box">
                <h3>Informasi Buku</h3>
                ${item.penulisBuku ? `
                <div class="info-row">
                    <span class="info-label">Penulis Buku:</span>
                    <span class="info-value">${item.penulisBuku}</span>
                </div>
                ` : ''}
                ${item.penerbit ? `
                <div class="info-row">
                    <span class="info-label">Penerbit:</span>
                    <span class="info-value">${item.penerbit}</span>
                </div>
                ` : ''}
                ${item.tahun ? `
                <div class="info-row">
                    <span class="info-label">Tahun Terbit:</span>
                    <span class="info-value">${item.tahun}</span>
                </div>
                ` : ''}
                ${item.genre ? `
                <div class="info-row">
                    <span class="info-label">Genre:</span>
                    <span class="info-value">${item.genre}</span>
                </div>
                ` : ''}
                ${item.halaman ? `
                <div class="info-row">
                    <span class="info-label">Halaman:</span>
                    <span class="info-value">${item.halaman} halaman</span>
                </div>
                ` : ''}
            </div>

            ${item.deskripsi ? `
                <h2>Deskripsi</h2>
                ${formatText(item.deskripsi)}
            ` : ''}

            ${item.sinopsis ? `
                <h2>Sinopsis</h2>
                ${formatText(item.sinopsis)}
            ` : ''}

            ${item.kelebihan ? `
                <h2>Kelebihan</h2>
                ${formatText(item.kelebihan)}
            ` : ''}

            ${item.kekurangan ? `
                <h2>Kekurangan</h2>
                ${formatText(item.kekurangan)}
            ` : ''}

            ${item.kesimpulan ? `
                <h2>Kesimpulan</h2>
                ${formatText(item.kesimpulan)}
            ` : ''}

            ${item.pesanMoral ? `
                <h2>Pesan Moral</h2>
                ${formatText(item.pesanMoral)}
            ` : ''}
        </div>
    `;

    detailContainer.innerHTML = html;
}

function renderBiografiDetail(item, detailContainer) {
    const badgeColors = ['badge-primary', 'badge-success', 'badge-warning', 'badge-info', 'badge-purple', 'badge-danger'];
    
    const html = `
        <div class="detail-header">
            <h1 style="text-align: center;"><i class="bi bi-person-fill me-2"></i> ${item.nama}</h1>
            ${item.badges && item.badges.length > 0 ? `
                <div style="margin-bottom: 5px; text-align: center;">
                    ${item.badges.map((badge, index) => `<span class="badge ${badgeColors[index % badgeColors.length]}">${badge}</span>`).join(' ')}
                </div>
            ` : ''}
            <div class="detail-meta" style="text-align: center; justify-content: center;">
                 ${item.lahir ? `
                <div class="detail-meta-item">
                    <i class="bi bi-calendar-event"></i>
                    <span><strong>Lahir:</strong> ${item.lahir}</span>
                </div>
                ` : ''}
                ${item.wafat ? `
                <div class="detail-meta-item">
                    <i class="bi bi-calendar-x"></i>
                    <span><strong>Wafat:</strong> ${item.wafat}</span>
                </div>
                ` : ''}
                ${item.era ? `
                <div class="detail-meta-item">
                    <i class="bi bi-clock-history"></i>
                    <span><strong>Era:</strong> ${item.era}</span>
                </div>
                ` : ''}
            </div>
        </div>

        <div class="detail-body">
            <div class="biografi-header">
                ${item.imageUrl ? `
                    <div class="biografi-foto">
                        <img src="${item.imageUrl}" alt="${item.nama}">
                    </div>
                ` : ''}
                <div class="biografi-intro">
                    <h2 style="margin-top: 0;">Tentang ${item.nama}</h2>
                    ${formatText(item.deskripsiPendek || item.deskripsi)}
                </div>
            </div>

            ${item.biografiLengkap ? `
                <h2>Biografi Lengkap</h2>
                ${formatText(item.biografiLengkap)}
            ` : ''}

            ${item.karya ? `
                <h2>Karya-Karya Terkenal</h2>
                ${formatText(item.karya)}
            ` : ''}

            ${item.penghargaan ? `
                <h2>Penghargaan</h2>
                ${formatText(item.penghargaan)}
            ` : ''}
        </div>
    `;

    detailContainer.innerHTML = html;
}

function renderKaryaDetail(item, detailContainer) {
    const isCerpen = item.tipe === 'Cerpen';
    const isPuisi = item.tipe === 'Puisi';
    
    const html = `
        <div class="detail-header">
            <h1 style="text-align: center;">${item.judul}</h1>
            <div class="detail-meta" style="text-align: center; justify-content: center;">
                ${item.penulis ? `
                <div class="detail-meta-item">
                    <i class="bi bi-person-fill"></i>
                    <span>${item.penulis}</span>
                </div>
                ` : ''}
                ${item.kelas ? `
                <div class="detail-meta-item">
                    <i class="bi bi-mortarboard-fill"></i>
                    <span>${item.kelas}</span>
                </div>
                ` : ''}
            </div>
        </div>

        <div class="detail-body ${isCerpen ? 'cerpen-body' : isPuisi ? 'puisi-body' : ''}">
            ${formatText(item.teks || item.konten)}
        </div>
    `;

    detailContainer.innerHTML = html;
}

function renderInfoDetail(item, detailContainer) {
    const html = `
         <div class="detail-header">
            <h1 style="text-align:center;">${item.judul}</h1>
            <div class="detail-meta" style="text-align: center; justify-content: center;">
                ${item.kategori ? `
                <div class="detail-meta-item">
                    <i class="bi bi-tag-fill"></i>
                    <span><strong>Kategori:</strong> ${item.kategori}</span>
                </div>
                ` : ''}
                ${item.era ? `
                <div class="detail-meta-item">
                    <i class="bi bi-clock-history"></i>
                    <span><strong>Era:</strong> ${item.era}</span>
                </div>
                ` : ''}
            </div>
        </div>

       <div class="detail-body">
            ${item.imageUrl ? `
            <div style="text-align: center; margin-bottom: 30px;">
                <img src="${item.imageUrl}" alt="${item.judul}" style="max-width: 600px; width: 100%; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
            </div>
            ` : ''}
            ${formatText(item.deskripsi || item.konten)}
            ${item.tokohUtama ? `
                <h2>Tokoh/Tema Utama</h2>
                <strong>${formatText(item.tokohUtama)}</strong>
            ` : ''}
        </div>
    `;

    detailContainer.innerHTML = html;
}

function formatText(text) {
    if (!text) return '<p>Konten tidak tersedia.</p>';
    return text
        .split('\n\n')
        .filter(p => p.trim())
        .map(p => `<p>${p.trim().replace(/\n/g, '<br>')}</p>`)
        .join('');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', muatDetail);
} else {
    muatDetail();
}