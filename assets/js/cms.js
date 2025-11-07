import { db, storage } from "./firebase-config.js";
import {
    collection,
    addDoc,
    query,
    onSnapshot,
    doc,
    deleteDoc,
    orderBy,
    getDoc,
    getDocs,
    updateDoc,
    limit,
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";
import {
    ref,
    uploadBytesResumable,
    getDownloadURL,
} from "https://www.gstatic.com/firebasejs/12.5.0/firebase-storage.js";

function tampilkanPesan(pesan, tipe) {
    const feedbackAlert = document.getElementById("feedbackAlert");
    if (!feedbackAlert) {
        return;
    }

    feedbackAlert.textContent = pesan;
    feedbackAlert.className = "alert";
    feedbackAlert.classList.add(
        tipe === "sukses" ? "alert-success" : "alert-danger"
    );
    feedbackAlert.style.display = "block";

    setTimeout(() => {
        feedbackAlert.style.display = "none";
    }, 3000);
}


const modalHapus = document.getElementById("modalHapus");
const btnBatalHapus = document.getElementById("btnBatalHapus");
const btnKonfirmasiHapus = document.getElementById("btnKonfirmasiHapus");

let idUntukDihapus = null;
let tipeDataYgDihapus = null;

function panggilModalHapus(id, nama, tipe) {
    idUntukDihapus = id;
    tipeDataYgDihapus = tipe;

    const modalParagraf = modalHapus.querySelector("p");
    modalParagraf.innerHTML = `Apakah Anda yakin ingin menghapus ${tipe} <strong></strong>?<br>Tindakan ini tidak dapat dibatalkan.`;
    modalParagraf.querySelector("strong").textContent = nama;

    modalHapus.style.display = "flex";
}

if (btnBatalHapus) {
    btnBatalHapus.addEventListener("click", () => {
        modalHapus.style.display = "none";
        idUntukDihapus = null;
        tipeDataYgDihapus = null;
    });
}

if (btnKonfirmasiHapus) {
    btnKonfirmasiHapus.addEventListener("click", async() => {
        if (idUntukDihapus && tipeDataYgDihapus) {
            let koleksi = tipeDataYgDihapus;

            try {
                if (koleksi === "diskusi") {
                    const topikDocRef = doc(db, "diskusi", idUntukDihapus);
                    const topikSnap = await getDoc(topikDocRef);

                    if (!topikSnap.exists()) {
                        tampilkanPesan("Data topik tidak ditemukan.", "gagal");
                        modalHapus.style.display = "none";
                        idUntukDihapus = null;
                        tipeDataYgDihapus = null;
                        return;
                    }

                    const balasanRef = collection(db, "diskusi", idUntukDihapus, "balasan");
                    const balasanSnapshot = await getDocs(balasanRef);
                    const deleteBalasanPromises = balasanSnapshot.docs.map((balasanDoc) => deleteDoc(balasanDoc.ref));
                    await Promise.all(deleteBalasanPromises);
                    await deleteDoc(topikDocRef);

                } else if (koleksi === "balasan-diskusi") {
                    const [topikId, balasanId] = idUntukDihapus.split("___");
                    const balasanDocRef = doc(db, "diskusi", topikId, "balasan", balasanId);
                    const balasanSnap = await getDoc(balasanDocRef);

                    if (!balasanSnap.exists()) {
                        tampilkanPesan("Balasan tidak ditemukan.", "gagal");
                        modalHapus.style.display = "none";
                        idUntukDihapus = null;
                        tipeDataYgDihapus = null;
                        return;
                    }

                    await deleteDoc(balasanDocRef);

                    const topikDocRef = doc(db, "diskusi", topikId);
                    const topikSnap = await getDoc(topikDocRef);
                    if (topikSnap.exists()) {
                        const currentCount = topikSnap.data().jumlahBalasan || 0;
                        await updateDoc(topikDocRef, {
                            jumlahBalasan: Math.max(currentCount - 1, 0),
                        });
                    }

                } else {
                    const docRef = doc(db, koleksi, idUntukDihapus);
                    const docSnap = await getDoc(docRef);

                    if (!docSnap.exists()) {
                        tampilkanPesan(`Data ${tipeDataYgDihapus} tidak ditemukan.`, "gagal");
                        modalHapus.style.display = "none";
                        idUntukDihapus = null;
                        tipeDataYgDihapus = null;
                        return;
                    }

                    await deleteDoc(docRef);
                }

                tampilkanPesan(`Data berhasil dihapus.`, "sukses");
            } catch (error) {
                tampilkanPesan(`Gagal menghapus data.`, "gagal");
            } finally {
                modalHapus.style.display = "none";
                idUntukDihapus = null;
                tipeDataYgDihapus = null;
            }
        }
    });
}

const formKarya = document.getElementById("form-karya");
if (formKarya) {
    const submitKaryaButton = document.getElementById("submit-karya");

    formKarya.addEventListener("submit", async(e) => {
        e.preventDefault();
        submitKaryaButton.disabled = true;
        submitKaryaButton.innerHTML = "Menyimpan...";

        const judul = document.getElementById("karya-judul").value;
        const penulis = document.getElementById("karya-penulis").value;
        const kelas = document.getElementById("karya-kelas").value;
        const tipe = document.getElementById("karya-tipe").value;
        const teks = document.getElementById("karya-teks").value;

        try {
            await addDoc(collection(db, "karyaSiswa"), {
                judul: judul,
                penulis: penulis,
                kelas: kelas,
                tipe: tipe,
                teks: teks,
                dibuatPada: new Date(),
            });
            tampilkanPesan("Karya siswa berhasil disimpan!", "sukses");
            formKarya.reset();
        } catch (error) {
            tampilkanPesan("Terjadi error saat menyimpan data.", "gagal");
        } finally {
            submitKaryaButton.disabled = false;
            submitKaryaButton.innerHTML = "Simpan Karya";
        }
    });
}

const wadahDaftarKarya = document.getElementById("daftar-karya-container");
if (wadahDaftarKarya) {
    const qKarya = query(collection(db, "karyaSiswa"), orderBy("dibuatPada", "desc"));
    onSnapshot(qKarya, (querySnapshot) => {
        const jumlahKarya = querySnapshot.size;
        const statElement = document.getElementById("stat-karya");
        if (statElement) {
            statElement.textContent = jumlahKarya;
        }

        wadahDaftarKarya.innerHTML = "";
        if (querySnapshot.empty) {
            wadahDaftarKarya.innerHTML = '<p class="text-muted p-3">Belum ada karya siswa.</p>';
            return;
        }
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const docId = doc.id;
            const namaTampil = `${data.judul} - ${data.penulis}`;

            const listItem = document.createElement("div");
            listItem.className = "list-group-item d-flex justify-content-between align-items-center";
            listItem.innerHTML = `
        <span>${namaTampil} <span class="badge bg-secondary ms-2">${data.tipe}</span></span>
        <div>
          <button class="btn btn-warning btn-sm btn-edit-karya" data-id="${docId}">Edit</button>
          <button class="btn btn-danger btn-sm btn-hapus-karya" data-id="${docId}" data-nama="${namaTampil}">Hapus</button>
        </div>`;
            wadahDaftarKarya.appendChild(listItem);
        });
    });

    wadahDaftarKarya.addEventListener("click", async(e) => {
        if (e.target.classList.contains("btn-hapus-karya")) {
            const id = e.target.dataset.id;
            const nama = e.target.dataset.nama;
            panggilModalHapus(id, nama, "karyaSiswa");
        }

        if (e.target.classList.contains("btn-edit-karya")) {
            const id = e.target.dataset.id;
            const docRef = doc(db, "karyaSiswa", id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const data = docSnap.data();

                document.getElementById("edit-karya-id").value = id;
                document.getElementById("edit-karya-judul").value = data.judul;
                document.getElementById("edit-karya-penulis").value = data.penulis;
                document.getElementById("edit-karya-kelas").value = data.kelas || "";
                document.getElementById("edit-karya-tipe").value = data.tipe;
                document.getElementById("edit-karya-teks").value = data.teks;

                const karyaModal = new bootstrap.Modal(document.getElementById("editKaryaModal"));
                karyaModal.show();
            } else {
                tampilkanPesan("Data karya siswa tidak ditemukan!", "gagal");
            }
        }
    });

    document.getElementById("simpan-perubahan-karya").addEventListener("click", async() => {
        const id = document.getElementById("edit-karya-id").value;
        const docRef = doc(db, "karyaSiswa", id);

        try {
            await updateDoc(docRef, {
                judul: document.getElementById("edit-karya-judul").value,
                penulis: document.getElementById("edit-karya-penulis").value,
                kelas: document.getElementById("edit-karya-kelas").value,
                tipe: document.getElementById("edit-karya-tipe").value,
                teks: document.getElementById("edit-karya-teks").value,
            });

            tampilkanPesan("Karya siswa berhasil diperbarui!", "sukses");

            const karyaModal = bootstrap.Modal.getInstance(document.getElementById("editKaryaModal"));
            karyaModal.hide();
        } catch (error) {
            tampilkanPesan("Gagal memperbarui data.", "gagal");
        }
    });
}

const formBiografi = document.getElementById("form-biografi");
if (formBiografi) {
    const progressBarContainer = document.getElementById("upload-progress-container");
    const progressBar = document.getElementById("upload-progress-bar");
    const submitButton = document.getElementById("submit-biografi");

    formBiografi.addEventListener("submit", (e) => {
        e.preventDefault();
        const nama = document.getElementById("bio-nama").value;
        const file = document.getElementById("bio-gambar").files[0];

        submitButton.disabled = true;
        submitButton.innerHTML = "Mengupload...";

        const simpanData = (imageUrl) => {
            const badgeArray = document
                .getElementById("bio-badge")
                .value.split(",")
                .map((item) => item.trim())
                .filter((item) => item);

            addDoc(collection(db, "biografi"), {
                    nama: nama,
                    lahir: document.getElementById("bio-lahir").value,
                    wafat: document.getElementById("bio-wafat").value,
                    era: document.getElementById("bio-era").value,
                    deskripsiPendek: document.getElementById("bio-deskripsi-pendek").value,
                    deskripsi: document.getElementById("bio-deskripsi").value,
                    biografiLengkap: document.getElementById("bio-deskripsi").value,
                    karya: document.getElementById("bio-karya").value,
                    penghargaan: document.getElementById("bio-penghargaan").value,
                    badges: badgeArray,
                    imageUrl: imageUrl,
                    dibuatPada: new Date(),
                })
                .then(() => {
                    tampilkanPesan("Biografi berhasil disimpan!", "sukses");
                    resetFormBiografi();
                })
                .catch((error) => {
                    tampilkanPesan("Gagal menyimpan data.", "gagal");
                    resetFormBiografi();
                });
        };

        if (file) {
            const fileName = `${nama.replace(/\s+/g, "_")}_${Date.now()}`;
            const storageRef = ref(storage, "biografi/" + fileName);
            const uploadTask = uploadBytesResumable(storageRef, file);

            uploadTask.on(
                "state_changed",
                (snapshot) => {
                    progressBarContainer.classList.remove("d-none");
                    const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                    progressBar.style.width = progress + "%";
                    progressBar.innerHTML = Math.round(progress) + "%";
                },
                (error) => {
                    tampilkanPesan("Gagal meng-upload gambar.", "gagal");
                    resetFormBiografi();
                },
                () => {
                    getDownloadURL(uploadTask.snapshot.ref).then(simpanData);
                }
            );
        } else {
            simpanData(null);
        }
    });

    function resetFormBiografi() {
        formBiografi.reset();
        submitButton.disabled = false;
        submitButton.innerHTML = "Simpan Biografi";
        progressBarContainer.classList.add("d-none");
        progressBar.style.width = "0%";
        progressBar.innerHTML = "0%";
    }
}

const wadahDaftarBiografi = document.getElementById("daftar-biografi-container");
if (wadahDaftarBiografi) {
    const qBio = query(collection(db, "biografi"), orderBy("nama", "asc"));
    onSnapshot(qBio, (querySnapshot) => {
                const jumlahBiografi = querySnapshot.size;
                const statElement = document.getElementById("stat-biografi");
                if (statElement) {
                    statElement.textContent = jumlahBiografi;
                }

                wadahDaftarBiografi.innerHTML = "";
                if (querySnapshot.empty) {
                    wadahDaftarBiografi.innerHTML = '<p class="text-muted p-3">Belum ada data biografi.</p>';
                    return;
                }
                querySnapshot.forEach((doc) => {
                            const data = doc.data();
                            const docId = doc.id;

                            const badgesHTML =
                                data.badges && data.badges.length > 0 ?
                                data.badges.map((b) => `<span class="badge bg-primary">${b}</span>`).join(" ") :
                                "";

                            const listItem = document.createElement("div");
                            listItem.className = "list-group-item d-flex justify-content-between align-items-center";
                            listItem.innerHTML = `
        <span>
          ${data.imageUrl ? `<img src="${data.imageUrl}" alt="${data.nama}" width="30" height="30" class="me-2 rounded-circle" style="object-fit: cover;">` : '<span class="me-2" style="width:30px; display:inline-block;"></span>'}
          <strong>${data.nama}</strong>
          ${badgesHTML ? `<br><small class="mt-1 d-block">${badgesHTML}</small>` : ""}
        </span>
        <div>
          <button class="btn btn-warning btn-sm btn-edit-bio" data-id="${docId}">Edit</button>
          <button class="btn btn-danger btn-sm btn-hapus-bio" data-id="${docId}" data-nama="${data.nama}">Hapus</button>
        </div>`;
      wadahDaftarBiografi.appendChild(listItem);
    });
  });

  wadahDaftarBiografi.addEventListener("click", async (e) => {
    if (e.target.classList.contains("btn-hapus-bio")) {
      const id = e.target.dataset.id;
      const nama = e.target.dataset.nama;
      panggilModalHapus(id, nama, "biografi");
    }

    if (e.target.classList.contains("btn-edit-bio")) {
      const id = e.target.dataset.id;
      const docRef = doc(db, "biografi", id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        document.getElementById("edit-bio-id").value = id;
        document.getElementById("edit-bio-nama").value = data.nama;
        document.getElementById("edit-bio-lahir").value = data.lahir || "";
        document.getElementById("edit-bio-wafat").value = data.wafat || "";
        document.getElementById("edit-bio-era").value = data.era || "";
        document.getElementById("edit-bio-deskripsi-pendek").value = data.deskripsiPendek || "";
        document.getElementById("edit-bio-deskripsi").value = data.biografiLengkap || data.deskripsi || "";
        document.getElementById("edit-bio-karya").value = data.karya || "";
        document.getElementById("edit-bio-penghargaan").value = data.penghargaan || "";
        document.getElementById("edit-bio-badge").value = data.badges ? data.badges.join(", ") : "";

        const biografiModal = new bootstrap.Modal(document.getElementById("editBiografiModal"));
        biografiModal.show();
      } else {
        tampilkanPesan("Data tidak ditemukan!", "gagal");
      }
    }
  });

  document.getElementById("simpan-perubahan-biografi").addEventListener("click", async () => {
    const id = document.getElementById("edit-bio-id").value;
    const badgeArray = document
      .getElementById("edit-bio-badge")
      .value.split(",")
      .map((item) => item.trim())
      .filter((item) => item);
    const docRef = doc(db, "biografi", id);

    try {
      await updateDoc(docRef, {
        nama: document.getElementById("edit-bio-nama").value,
        lahir: document.getElementById("edit-bio-lahir").value,
        wafat: document.getElementById("edit-bio-wafat").value,
        era: document.getElementById("edit-bio-era").value,
        deskripsiPendek: document.getElementById("edit-bio-deskripsi-pendek").value,
        deskripsi: document.getElementById("edit-bio-deskripsi").value,
        biografiLengkap: document.getElementById("edit-bio-deskripsi").value,
        karya: document.getElementById("edit-bio-karya").value,
        penghargaan: document.getElementById("edit-bio-penghargaan").value,
        badges: badgeArray,
      });
      tampilkanPesan("Data biografi berhasil diperbarui!", "sukses");
      const biografiModal = bootstrap.Modal.getInstance(document.getElementById("editBiografiModal"));
      biografiModal.hide();
    } catch (error) {
      tampilkanPesan("Gagal memperbarui data.", "gagal");
    }
  });
}

const formResensi = document.getElementById("form-resensi");
if (formResensi) {
  const resensiProgressBarContainer = document.getElementById("resensi-progress-container");
  const resensiProgressBar = document.getElementById("resensi-progress-bar");
  const submitResensiButton = document.getElementById("submit-resensi");

  formResensi.addEventListener("submit", (e) => {
    e.preventDefault();
    const judul = document.getElementById("resensi-judul").value;
    const file = document.getElementById("resensi-gambar").files[0];

    submitResensiButton.disabled = true;
    submitResensiButton.innerHTML = "Mengupload...";

    const simpanData = (imageUrl) => {
      const badgeArray = document
        .getElementById("resensi-badge")
        .value.split(",")
        .map((item) => item.trim())
        .filter((item) => item);

      const namaSiswa = document.getElementById("resensi-penulis-nama").value;
      const kelasSiswa = document.getElementById("resensi-penulis-kelas").value;
      const penulisGabungan = `${namaSiswa} - ${kelasSiswa}`;

      addDoc(collection(db, "resensi"), {
        judul: judul,
        penulis: penulisGabungan,
        namaSiswa: namaSiswa,
        kelasSiswa: kelasSiswa,
        penulisBuku: document.getElementById("resensi-penulis-buku").value,
        penerbit: document.getElementById("resensi-penerbit").value,
        tahun: document.getElementById("resensi-tahun").value,
        genre: document.getElementById("resensi-genre").value,
        halaman: document.getElementById("resensi-halaman").value,
        deskripsi: document.getElementById("resensi-deskripsi").value,
        sinopsis: document.getElementById("resensi-sinopsis").value,
        kelebihan: document.getElementById("resensi-kelebihan").value,
        kekurangan: document.getElementById("resensi-kekurangan").value,
        kesimpulan: document.getElementById("resensi-kesimpulan").value,
        pesanMoral: document.getElementById("resensi-pesan").value,
        badges: badgeArray,
        imageUrl: imageUrl,
        dibuatPada: new Date(),
      })
        .then(() => {
          tampilkanPesan("Resensi berhasil disimpan!", "sukses");
          resetFormResensi();
        })
        .catch((error) => {
          tampilkanPesan("Gagal menyimpan resensi.", "gagal");
          resetFormResensi();
        });
    };

    if (file) {
      const fileName = `${judul.replace(/\s+/g, "_")}_${Date.now()}`;
      const storageRef = ref(storage, "resensi/" + fileName);
      const uploadTask = uploadBytesResumable(storageRef, file);
      uploadTask.on(
        "state_changed",
        (snapshot) => {
          resensiProgressBarContainer.classList.remove("d-none");
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          resensiProgressBar.style.width = progress + "%";
          resensiProgressBar.innerHTML = Math.round(progress) + "%";
        },
        (error) => {
          tampilkanPesan("Gagal meng-upload gambar.", "gagal");
          resetFormResensi();
        },
        () => {
          getDownloadURL(uploadTask.snapshot.ref).then(simpanData);
        }
      );
    } else {
      simpanData(null);
    }
  });

  function resetFormResensi() {
    formResensi.reset();
    submitResensiButton.disabled = false;
    submitResensiButton.innerHTML = "Simpan Resensi";
    resensiProgressBarContainer.classList.add("d-none");
    resensiProgressBar.style.width = "0%";
    resensiProgressBar.innerHTML = "0%";
  }
}

const wadahDaftarResensi = document.getElementById("daftar-resensi-container");
if (wadahDaftarResensi) {
  const qResensi = query(collection(db, "resensi"), orderBy("judul", "asc"));
  onSnapshot(qResensi, (querySnapshot) => {
    const jumlahResensi = querySnapshot.size;
    const statElement = document.getElementById("stat-resensi");
    if (statElement) {
      statElement.textContent = jumlahResensi;
    }

    wadahDaftarResensi.innerHTML = "";
    if (querySnapshot.empty) {
      wadahDaftarResensi.innerHTML = '<p class="text-muted p-3">Belum ada data resensi.</p>';
      return;
    }
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const docId = doc.id;


      const listItem = document.createElement("div");
      listItem.className = "list-group-item d-flex justify-content-between align-items-center";
      listItem.innerHTML = `
        <span>
          ${data.imageUrl ? `<img src="${data.imageUrl}" alt="${data.judul}" width="30" height="30" class="me-2 rounded" style="object-fit: cover;">` : '<span class="me-2" style="width:30px; display:inline-block;"></span>'}
          <strong>${data.judul}</strong>
          ${data.penulis ? `<br><small class="d-block mt-1 text-muted">Diresensi oleh: ${data.penulis}</small>` : ""}
        </span>
        <div>
          <button class="btn btn-warning btn-sm btn-edit-resensi" data-id="${docId}">Edit</button>
          <button class="btn btn-danger btn-sm btn-hapus-resensi" data-id="${docId}" data-nama="${data.judul}">Hapus</button>
        </div>`;
      wadahDaftarResensi.appendChild(listItem);
    });
  });

  wadahDaftarResensi.addEventListener("click", async (e) => {
    if (e.target.classList.contains("btn-hapus-resensi")) {
      const id = e.target.dataset.id;
      const nama = e.target.dataset.nama;
      panggilModalHapus(id, nama, "resensi");
    }

    if (e.target.classList.contains("btn-edit-resensi")) {
      const id = e.target.dataset.id;
      const docRef = doc(db, "resensi", id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        document.getElementById("edit-resensi-id").value = id;
        document.getElementById("edit-resensi-judul").value = data.judul || "";
        document.getElementById("edit-resensi-penulis-nama").value = data.namaSiswa || "";
        document.getElementById("edit-resensi-penulis-kelas").value = data.kelasSiswa || "";
        document.getElementById("edit-resensi-penulis-buku").value = data.penulisBuku || "";
        document.getElementById("edit-resensi-penerbit").value = data.penerbit || "";
        document.getElementById("edit-resensi-tahun").value = data.tahun || "";
        document.getElementById("edit-resensi-genre").value = data.genre || "";
        document.getElementById("edit-resensi-halaman").value = data.halaman || "";
        document.getElementById("edit-resensi-deskripsi").value = data.deskripsi || "";
        document.getElementById("edit-resensi-sinopsis").value = data.sinopsis || "";
        document.getElementById("edit-resensi-kelebihan").value = data.kelebihan || "";
        document.getElementById("edit-resensi-kekurangan").value = data.kekurangan || "";
        document.getElementById("edit-resensi-kesimpulan").value = data.kesimpulan || "";
        document.getElementById("edit-resensi-pesan").value = data.pesanMoral || "";
        document.getElementById("edit-resensi-badge").value = data.badges ? data.badges.join(", ") : "";

        const resensiModal = new bootstrap.Modal(document.getElementById("editResensiModal"));
        resensiModal.show();
      } else {
        tampilkanPesan("Data tidak ditemukan!", "gagal");
      }
    }
  });

  document.getElementById("simpan-perubahan-resensi").addEventListener("click", async () => {
    const id = document.getElementById("edit-resensi-id").value;
    const badgeArray = document
      .getElementById("edit-resensi-badge")
      .value.split(",")
      .map((item) => item.trim())
      .filter((item) => item);
    const docRef = doc(db, "resensi", id);

    const namaSiswa = document.getElementById("edit-resensi-penulis-nama").value;
    const kelasSiswa = document.getElementById("edit-resensi-penulis-kelas").value;
    const penulisGabungan = `${namaSiswa} - ${kelasSiswa}`;

    try {
      await updateDoc(docRef, {
        judul: document.getElementById("edit-resensi-judul").value,
        penulis: penulisGabungan,
        namaSiswa: namaSiswa,
        kelasSiswa: kelasSiswa,
        penulisBuku: document.getElementById("edit-resensi-penulis-buku").value,
        penerbit: document.getElementById("edit-resensi-penerbit").value,
        tahun: document.getElementById("edit-resensi-tahun").value,
        genre: document.getElementById("edit-resensi-genre").value,
        halaman: document.getElementById("edit-resensi-halaman").value,
        deskripsi: document.getElementById("edit-resensi-deskripsi").value,
        sinopsis: document.getElementById("edit-resensi-sinopsis").value,
        kelebihan: document.getElementById("edit-resensi-kelebihan").value,
        kekurangan: document.getElementById("edit-resensi-kekurangan").value,
        kesimpulan: document.getElementById("edit-resensi-kesimpulan").value,
        pesanMoral: document.getElementById("edit-resensi-pesan").value,
        badges: badgeArray,
      });
      tampilkanPesan("Resensi berhasil diperbarui!", "sukses");
      const resensiModal = bootstrap.Modal.getInstance(document.getElementById("editResensiModal"));
      resensiModal.hide();
    } catch (error) {
      tampilkanPesan("Gagal memperbarui data.", "gagal");
    }
  });
}

const formKutipan = document.getElementById("form-kutipan");
if (formKutipan) {
  const submitKutipanButton = document.getElementById("submit-kutipan");

  formKutipan.addEventListener("submit", async (e) => {
    e.preventDefault();
    submitKutipanButton.disabled = true;
    submitKutipanButton.innerHTML = "Menyimpan...";

    try {
      await addDoc(collection(db, "kutipan"), {
        teks: document.getElementById("kutipan-teks").value,
        sumber: document.getElementById("kutipan-sumber").value,
        dibuatPada: new Date(),
      });
      tampilkanPesan("Kutipan berhasil disimpan!", "sukses");
      formKutipan.reset();
    } catch (error) {
      tampilkanPesan("Terjadi error saat menyimpan data.", "gagal");
    } finally {
      submitKutipanButton.disabled = false;
      submitKutipanButton.innerHTML = "Simpan Kutipan";
    }
  });
}

const wadahDaftarKutipan = document.getElementById("daftar-kutipan-container");
if (wadahDaftarKutipan) {
  const qKutipan = query(collection(db, "kutipan"), orderBy("dibuatPada", "desc"));
  onSnapshot(qKutipan, (querySnapshot) => {
    const jumlahKutipan = querySnapshot.size;
    const statElement = document.getElementById("stat-kutipan");
    if (statElement) {
      statElement.textContent = jumlahKutipan;
    }

    wadahDaftarKutipan.innerHTML = "";
    if (querySnapshot.empty) {
      wadahDaftarKutipan.innerHTML = '<p class="text-muted p-3">Belum ada data kutipan.</p>';
      return;
    }
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const docId = doc.id;
      const namaTampil = `"${data.teks.substring(0, 50)}..."`;
      const listItem = document.createElement("div");
      listItem.className = "list-group-item d-flex justify-content-between align-items-center";
      listItem.innerHTML = `
        <span>${namaTampil}</span>
        <div>
          <button class="btn btn-warning btn-sm btn-edit-kutipan" data-id="${docId}">Edit</button>
          <button class="btn btn-danger btn-sm btn-hapus-kutipan" data-id="${docId}" data-nama="${namaTampil}">Hapus</button>
        </div>`;
      wadahDaftarKutipan.appendChild(listItem);
    });
  });

  wadahDaftarKutipan.addEventListener("click", async (e) => {
    if (e.target.classList.contains("btn-hapus-kutipan")) {
      const id = e.target.dataset.id;
      const nama = e.target.dataset.nama;
      panggilModalHapus(id, nama, "kutipan");
    }

    if (e.target.classList.contains("btn-edit-kutipan")) {
      const id = e.target.dataset.id;
      const docRef = doc(db, "kutipan", id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        document.getElementById("edit-kutipan-id").value = id;
        document.getElementById("edit-kutipan-teks").value = data.teks;
        document.getElementById("edit-kutipan-sumber").value = data.sumber;

        const kutipanModal = new bootstrap.Modal(document.getElementById("editKutipanModal"));
        kutipanModal.show();
      } else {
        tampilkanPesan("Data tidak ditemukan!", "gagal");
      }
    }
  });

  document.getElementById("simpan-perubahan-kutipan").addEventListener("click", async () => {
    const id = document.getElementById("edit-kutipan-id").value;
    const docRef = doc(db, "kutipan", id);
    try {
      await updateDoc(docRef, {
        teks: document.getElementById("edit-kutipan-teks").value,
        sumber: document.getElementById("edit-kutipan-sumber").value,
      });
      tampilkanPesan("Kutipan berhasil diperbarui!", "sukses");
      const kutipanModal = bootstrap.Modal.getInstance(document.getElementById("editKutipanModal"));
      kutipanModal.hide();
    } catch (error) {
      tampilkanPesan("Gagal memperbarui data.", "gagal");
    }
  });
}

const formInfo = document.getElementById("form-info");
if (formInfo) {
  const infoProgressBarContainer = document.getElementById("info-progress-container");
  const infoProgressBar = document.getElementById("info-progress-bar");
  const submitInfoButton = document.getElementById("submit-info");

  formInfo.addEventListener("submit", (e) => {
    e.preventDefault();
    const judul = document.getElementById("info-judul").value;
    const file = document.getElementById("info-gambar").files[0];

    submitInfoButton.disabled = true;
    submitInfoButton.innerHTML = "Mengupload...";

    const simpanData = (imageUrl) => {
      const kategori = document.getElementById("info-kategori").value;
      const era = document.getElementById("info-era").value;
      const tokohUtama = document.getElementById("info-tokoh-utama").value;

      addDoc(collection(db, "infoSastra"), {
        judul: judul,
        deskripsi: document.getElementById("info-deskripsi").value,
        kategori: kategori,
        era: era,
        tokohUtama: tokohUtama,
        imageUrl: imageUrl,
        dibuatPada: new Date(),
      })
        .then(() => {
          tampilkanPesan("Info Sastra berhasil disimpan!", "sukses");
          resetFormInfo();
        })
        .catch((error) => {
          tampilkanPesan("Gagal menyimpan data.", "gagal");
          resetFormInfo();
        });
    };

    if (file) {
      const fileName = `info_${judul.replace(/\s+/g, "_")}_${Date.now()}`;
      const storageRef = ref(storage, "infoSastra/" + fileName);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on(
        "state_changed",
        (snapshot) => {
          infoProgressBarContainer.classList.remove("d-none");
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          infoProgressBar.style.width = progress + "%";
          infoProgressBar.innerHTML = Math.round(progress) + "%";
        },
        (error) => {
          tampilkanPesan("Gagal meng-upload gambar.", "gagal");
          resetFormInfo();
        },
        () => {
          getDownloadURL(uploadTask.snapshot.ref).then(simpanData);
        }
      );
    } else {
      simpanData(null);
    }
  });

  function resetFormInfo() {
    formInfo.reset();
    submitInfoButton.disabled = false;
    submitInfoButton.innerHTML = "Simpan Info";
    infoProgressBarContainer.classList.add("d-none");
    infoProgressBar.style.width = "0%";
    infoProgressBar.innerHTML = "0%";
  }
}

const wadahDaftarInfo = document.getElementById("daftar-info-container");
if (wadahDaftarInfo) {
  const qInfo = query(collection(db, "infoSastra"), orderBy("dibuatPada", "desc"));
  onSnapshot(qInfo, (querySnapshot) => {
    const jumlahInfoSastra = querySnapshot.size;
    const statElement = document.getElementById("stat-info");
    if (statElement) {
      statElement.textContent = jumlahInfoSastra;
    }

    wadahDaftarInfo.innerHTML = "";
    if (querySnapshot.empty) {
      wadahDaftarInfo.innerHTML = '<p class="text-muted p-3">Belum ada data info sastra.</p>';
      return;
    }
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const docId = doc.id;

      let metaInfo = [];
      if (data.kategori) metaInfo.push(`<i class="bi bi-tag-fill me-1"></i>${data.kategori}`);
      if (data.era) metaInfo.push(`<i class="bi bi-clock-history me-1"></i>${data.era}`);
      if (data.tokohUtama) metaInfo.push(`<i class="bi bi-person-fill me-1"></i>${data.tokohUtama}`);

      const metaHTML = metaInfo.length > 0 ? `<br><small class="text-muted">${metaInfo.join(" | ")}</small>` : "";

      const listItem = document.createElement("div");
      listItem.className = "list-group-item d-flex justify-content-between align-items-center";
      listItem.innerHTML = `
        <span>
          ${data.imageUrl ? `<img src="${data.imageUrl}" alt="${data.judul}" width="40" height="40" class="me-2 rounded" style="object-fit: cover;">` : ""}
          <strong>${data.judul}</strong>
          ${metaHTML}
        </span>
        <div>
          <button class="btn btn-warning btn-sm btn-edit-info" data-id="${docId}">Edit</button>
          <button class="btn btn-danger btn-sm btn-hapus-info" data-id="${docId}" data-nama="${data.judul}">Hapus</button>
        </div>`;
      wadahDaftarInfo.appendChild(listItem);
    });
  });

  wadahDaftarInfo.addEventListener("click", async (e) => {
    if (e.target.classList.contains("btn-hapus-info")) {
      const id = e.target.dataset.id;
      const nama = e.target.dataset.nama;
      panggilModalHapus(id, nama, "infoSastra");
    }

    if (e.target.classList.contains("btn-edit-info")) {
      const id = e.target.dataset.id;
      const docRef = doc(db, "infoSastra", id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        document.getElementById("edit-info-id").value = id;
        document.getElementById("edit-info-judul").value = data.judul || "";
        document.getElementById("edit-info-deskripsi").value = data.deskripsi || "";
        document.getElementById("edit-info-kategori").value = data.kategori || "";
        document.getElementById("edit-info-era").value = data.era || "";
        document.getElementById("edit-info-tokoh-utama").value = data.tokohUtama || "";

        const infoModal = new bootstrap.Modal(document.getElementById("editInfoModal"));
        infoModal.show();
      } else {
        tampilkanPesan("Data tidak ditemukan!", "gagal");
      }
    }
  });

  document.getElementById("simpan-perubahan-info").addEventListener("click", async () => {
    const id = document.getElementById("edit-info-id").value;
    const docRef = doc(db, "infoSastra", id);

    const kategori = document.getElementById("edit-info-kategori").value;
    const era = document.getElementById("edit-info-era").value;
    const tokohUtama = document.getElementById("edit-info-tokoh-utama").value;

    try {
      await updateDoc(docRef, {
        judul: document.getElementById("edit-info-judul").value,
        deskripsi: document.getElementById("edit-info-deskripsi").value,
        kategori: kategori,
        era: era,
        tokohUtama: tokohUtama,
      });
      tampilkanPesan("Info Sastra berhasil diperbarui!", "sukses");
      const infoModal = bootstrap.Modal.getInstance(document.getElementById("editInfoModal"));
      infoModal.hide();
    } catch (error) {
      tampilkanPesan("Gagal memperbarui data.", "gagal");
    }
  });
}

const wadahDaftarDiskusi = document.getElementById("daftar-diskusi-container");
if (wadahDaftarDiskusi) {
  const qDiskusi = query(collection(db, "diskusi"), orderBy("dibuatPada", "desc"));
  onSnapshot(qDiskusi, (querySnapshot) => {
    const jumlahDiskusi = querySnapshot.size;
    const statElement = document.getElementById("stat-diskusi");
    if (statElement) {
      statElement.textContent = jumlahDiskusi;
    }

    wadahDaftarDiskusi.innerHTML = "";
    if (querySnapshot.empty) {
      wadahDaftarDiskusi.innerHTML = '<p class="text-muted p-3">Belum ada diskusi.</p>';
      return;
    }

    querySnapshot.forEach(async (docSnapshot) => {
      const data = docSnapshot.data();
      const docId = docSnapshot.id;

      const balasanRef = collection(db, "diskusi", docId, "balasan");
      const balasanSnapshot = await getDocs(balasanRef);

      const accordionItemHTML = `
        <div class="accordion-item" data-id="${docId}">
          <h2 class="accordion-header">
            <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse-${docId}">
              <div class="w-100">
                <h6>${data.judul}</h6>
                <small class="text-muted d-block mt-3">
                  <i class="bi bi-person-circle me-1"></i>${data.author}
                  <i class="bi bi-chat-dots-fill ms-3 me-1"></i>${balasanSnapshot.size} balasan
                </small>
              </div>
            </button>
          </h2>
          <div id="collapse-${docId}" class="accordion-collapse collapse">
            <div class="accordion-body">
              <div class="topik-detail mb-3">
                <p><strong>Topik:</strong> ${data.teks}</p>
              </div>

              <h6 class="mb-2">Balasan:</h6>
              <div class="balasan-list" id="balasan-${docId}"></div>

              <button class="btn btn-danger btn-sm mt-3 btn-hapus-diskusi" data-id="${docId}" data-nama="${data.judul}">
                <i class="bi bi-trash-fill"></i> Hapus Topik & Semua Balasan
              </button>
            </div>
          </div>
        </div>
      `;

      wadahDaftarDiskusi.insertAdjacentHTML("beforeend", accordionItemHTML);

      const balasanContainer = document.getElementById(`balasan-${docId}`);
      if (balasanSnapshot.empty) {
        balasanContainer.innerHTML = '<p class="text-muted fst-italic">Belum ada balasan.</p>';
      } else {
        balasanSnapshot.forEach((balasanDoc) => {
          const balasanData = balasanDoc.data();
          const balasanId = balasanDoc.id;

          const balasanHTML = `
            <div class="reply-item">
              <div>
                <p class="mb-1">${balasanData.teks}</p>
                <small class="text-muted"><i class="bi bi-person-circle me-1"></i>${balasanData.author}</small>
              </div>
              <button class="btn btn-danger btn-sm btn-hapus-balasan" data-topik-id="${docId}" data-balasan-id="${balasanId}">
                <i class="bi bi-trash-fill"></i>
              </button>
            </div>
          `;
          balasanContainer.insertAdjacentHTML("beforeend", balasanHTML);
        });
      }
    });
  });

  wadahDaftarDiskusi.addEventListener("click", async (e) => {
  if (e.target.classList.contains("btn-hapus-diskusi") || e.target.closest(".btn-hapus-diskusi")) {
    const button = e.target.classList.contains("btn-hapus-diskusi") ? e.target : e.target.closest(".btn-hapus-diskusi");
    const topikId = button.dataset.id;
    const topikNama = button.dataset.nama;

    panggilModalHapus(topikId, `topik "${topikNama}" beserta semua balasannya`, "diskusi");
  }

  if (e.target.classList.contains("btn-hapus-balasan") || e.target.closest(".btn-hapus-balasan")) {
    const button = e.target.classList.contains("btn-hapus-balasan") ? e.target : e.target.closest(".btn-hapus-balasan");
    const topikId = button.dataset.topikId;
    const balasanId = button.dataset.balasanId;

    panggilModalHapus(`${topikId}___${balasanId}`, "balasan ini", "balasan-diskusi");
  }
});
}

const wadahAktivitasTerbaru = document.getElementById("dashboard-diskusi-list");
if (wadahAktivitasTerbaru) {
  const qDiskusiTerbaru = query(collection(db, "diskusi"), orderBy("dibuatPada", "desc"), limit(5));
  onSnapshot(qDiskusiTerbaru, (querySnapshot) => {
    wadahAktivitasTerbaru.innerHTML = "";
    if (querySnapshot.empty) {
      wadahAktivitasTerbaru.innerHTML = '<li class="list-group-item text-muted">Belum ada aktivitas.</li>';
      return;
    }
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const waktu = data.dibuatPada?.toDate ? data.dibuatPada.toDate().toLocaleString("id-ID") : "Tanggal tidak tersedia";
      
      const listItem = document.createElement("li");
      listItem.className = "list-group-item";
      listItem.innerHTML = `
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <strong>${data.judul}</strong>
            <br><small class="text-muted">oleh ${data.author}</small>
          </div>
          <small class="text-muted">${waktu}</small>
        </div>
      `;
      wadahAktivitasTerbaru.appendChild(listItem);
    });
  });
}

const wadahKontenTerbaru = document.getElementById("dashboard-konten-list");
if (wadahKontenTerbaru) {
  const qKaryaTerbaru = query(collection(db, "karyaSiswa"), orderBy("dibuatPada", "desc"), limit(5));
  onSnapshot(qKaryaTerbaru, (querySnapshot) => {
    wadahKontenTerbaru.innerHTML = "";
    if (querySnapshot.empty) {
      wadahKontenTerbaru.innerHTML = '<li class="list-group-item text-muted">Belum ada konten.</li>';
      return;
    }
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const waktu = data.dibuatPada?.toDate ? data.dibuatPada.toDate().toLocaleString("id-ID") : "Tanggal tidak tersedia";
      
      const listItem = document.createElement("li");
      listItem.className = "list-group-item";
      listItem.innerHTML = `
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <strong>${data.judul}</strong>
            <br><small class="text-muted">${data.penulis} - <span class="badge bg-secondary">${data.tipe}</span></small>
          </div>
          <small class="text-muted">${waktu}</small>
        </div>
      `;
      wadahKontenTerbaru.appendChild(listItem);
    });
  });
}