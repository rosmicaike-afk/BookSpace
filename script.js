
/* ==========================================
   BOOKSPACE - PERPUSTAKAAN DIGITAL
   JavaScript, DOM, Event Handling, jQuery,
   AJAX, LocalStorage
========================================== */


/* ==========================================
   1. DEKLARASI VARIABEL
========================================== */

let daftarBuku = [];
let daftarPeminjaman = [];

let kategoriAktif = "Semua";
let kataKunci = "";

const alamatJSON = "js/books.json";

const elemenDaftarBuku = document.getElementById("bookList");
const elemenPencarian = document.getElementById("searchInput");
const tombolCari = document.getElementById("searchButton");
const tombolSemuaBuku = document.getElementById("showAllBooks");

const formulirPeminjaman = document.getElementById("borrowForm");
const daftarPeminjamanHTML = document.getElementById("borrowList");
const pilihanBuku = document.getElementById("borrowBook");
const pesanFormulir = document.getElementById("formMessage");

const menuNavigasi = document.getElementById("navMenu");
const tombolMenu = document.getElementById("menuToggle");


/* ==========================================
   2. MENGAMBIL DATA LOCALSTORAGE
========================================== */

function ambilDataPeminjaman() {

    const dataTersimpan = localStorage.getItem("dataPeminjaman");

    if (dataTersimpan !== null) {

        try {

            daftarPeminjaman = JSON.parse(dataTersimpan);

            if (!Array.isArray(daftarPeminjaman)) {
                daftarPeminjaman = [];
            }

        } catch (error) {

            daftarPeminjaman = [];

        }

    }

}


/* ==========================================
   3. MENYIMPAN DATA LOCALSTORAGE
========================================== */

function simpanDataPeminjaman() {

    localStorage.setItem(
        "dataPeminjaman",
        JSON.stringify(daftarPeminjaman)
    );

}


/* ==========================================
   4. MENGAMANKAN TEKS HTML
========================================== */

function amankanTeks(teks) {

    return String(teks ?? "").replace(/[&<>"']/g, function (karakter) {

        const karakterAman = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return karakterAman[karakter];

    });

}


/* ==========================================
   5. NORMALISASI KATEGORI
========================================== */

function normalisasiKategori(kategori) {

    return String(kategori ?? "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");

}


/* ==========================================
   6. MENGAMBIL DATA BUKU DENGAN AJAX
========================================== */

function muatDataBuku() {

    $("#loadingMessage")
        .text("Sedang memuat koleksi buku...")
        .show();

    $.ajax({

        url: alamatJSON,
        method: "GET",
        dataType: "json",

        success: function (data) {

            if (!Array.isArray(data)) {

                $("#loadingMessage")
                    .text("Format data buku tidak sesuai.")
                    .show();

                return;

            }

            daftarBuku = data;

            tampilkanBuku(daftarBuku);
            isiPilihanBuku();

            $("#loadingMessage")
                .text("Koleksi buku berhasil dimuat.")
                .fadeIn(300);

            $("#loadingMessage").delay(1500).fadeOut(500);

        },

        error: function (xhr, status, error) {

            console.error("Kesalahan AJAX:", error);

            $("#loadingMessage")
                .text("Gagal memuat data buku. Periksa lokasi file JSON.")
                .show();

        }

    });

}


/* ==========================================
   7. MENCARI COVER BUKU CADANGAN
========================================== */

function cariSampulCadangan(buku, elemenGambar) {

    $.ajax({

        url: "https://www.googleapis.com/books/v1/volumes",
        method: "GET",
        dataType: "json",

        data: {
            q: `intitle:${buku.judul} inauthor:${buku.penulis}`,
            maxResults: 10,
            printType: "books"
        },

        success: function (hasil) {

            const daftarHasil = hasil.items || [];

            const bukuDitemukan = daftarHasil.find(function (item) {

                return item.volumeInfo &&
                    item.volumeInfo.imageLinks &&
                    (
                        item.volumeInfo.imageLinks.thumbnail ||
                        item.volumeInfo.imageLinks.smallThumbnail
                    );

            });

            if (bukuDitemukan) {

                const gambar =
                    bukuDitemukan.volumeInfo.imageLinks.thumbnail ||
                    bukuDitemukan.volumeInfo.imageLinks.smallThumbnail;

                elemenGambar.onerror = function () {

                    elemenGambar.onerror = null;

                    elemenGambar.src =
                        "https://placehold.co/400x550/F7F3EA/172B49?text=BookSpace";

                };

                elemenGambar.src = gambar.replace("http://", "https://");

            } else {

                elemenGambar.onerror = null;

                elemenGambar.src =
                    "https://placehold.co/400x550/F7F3EA/172B49?text=BookSpace";

            }

        },

        error: function () {

            elemenGambar.onerror = null;

            elemenGambar.src =
                "https://placehold.co/400x550/F7F3EA/172B49?text=BookSpace";

        }

    });

}


/* ==========================================
   8. MENAMPILKAN KATALOG BUKU
========================================== */

function tampilkanBuku(dataBuku) {

    if (!elemenDaftarBuku) return;

    elemenDaftarBuku.innerHTML = "";

    if (dataBuku.length === 0) {

        elemenDaftarBuku.innerHTML = `
            <div class="no-books">
                <h3>Buku tidak ditemukan</h3>
                <p>Coba gunakan kata kunci atau kategori lainnya.</p>
            </div>
        `;

        return;

    }

    dataBuku.forEach(function (buku) {

        const kartuBuku = document.createElement("article");

        kartuBuku.className = "book-card";

        // Membuat gambar sampul buku
        const gambarBuku = document.createElement("img");

        gambarBuku.src = buku.gambar;
        gambarBuku.alt = "Sampul " + buku.judul;
        gambarBuku.loading = "lazy";

        gambarBuku.onerror = function () {

            gambarBuku.onerror = null;

            cariSampulCadangan(buku, gambarBuku);

        };

        // Membuat isi kartu buku
        const isiKartu = document.createElement("div");

        isiKartu.className = "book-card-content";

        isiKartu.innerHTML = `
            <span class="book-category">
                ${amankanTeks(buku.kategori)}
            </span>

            <h3>${amankanTeks(buku.judul)}</h3>

            <p>Penulis: ${amankanTeks(buku.penulis)}</p>

            <p class="book-description">
                ${amankanTeks(buku.deskripsi)}
            </p>

            <p>Stok tersedia: ${Number(buku.stok)}</p>

            <button
                type="button"
                class="detail-btn"
                data-id="${Number(buku.id)}"
            >
                Lihat Detail
            </button>

            <button
                type="button"
                class="borrow-book-btn"
                data-id="${Number(buku.id)}"
                ${Number(buku.stok) <= 0 ? "disabled" : ""}
            >
                ${Number(buku.stok) <= 0 ? "Stok Habis" : "Pinjam Buku"}
            </button>
        `;

        kartuBuku.appendChild(gambarBuku);
        kartuBuku.appendChild(isiKartu);

        elemenDaftarBuku.appendChild(kartuBuku);

    });

}


/* ==========================================
   9. FUNGSI PENCARIAN BUKU
========================================== */

function cariBuku() {

    if (!elemenPencarian) return;

    kataKunci = elemenPencarian.value.trim().toLowerCase();

    const hasilPencarian = daftarBuku.filter(function (buku) {

        const judul = String(buku.judul).toLowerCase();
        const penulis = String(buku.penulis).toLowerCase();

        const kategoriBuku = normalisasiKategori(buku.kategori);
        const kategoriDipilih = normalisasiKategori(kategoriAktif);

        const sesuaiKataKunci =
            judul.includes(kataKunci) ||
            penulis.includes(kataKunci);

        const sesuaiKategori =
            kategoriDipilih === "semua" ||
            kategoriBuku === kategoriDipilih;

        return sesuaiKataKunci && sesuaiKategori;

    });

    tampilkanBuku(hasilPencarian);

}


/* ==========================================
   10. FILTER KATEGORI BUKU
========================================== */

function filterKategori(kategori) {

    kategoriAktif = String(kategori).trim();

    document.querySelectorAll(".category-card").forEach(function (tombol) {

        const kategoriTombol = normalisasiKategori(
            tombol.dataset.category
        );

        const kategoriDipilih = normalisasiKategori(kategoriAktif);

        tombol.classList.toggle(
            "active",
            kategoriTombol === kategoriDipilih
        );

    });

    cariBuku();

}


/* ==========================================
   11. MENGISI PILIHAN BUKU
========================================== */

function isiPilihanBuku() {

    if (!pilihanBuku) return;

    pilihanBuku.innerHTML = `
        <option value="">Pilih buku yang ingin dipinjam</option>
    `;

    daftarBuku.forEach(function (buku) {

        if (Number(buku.stok) <= 0) {
            return;
        }

        const pilihan = document.createElement("option");

        pilihan.value = buku.id;
        pilihan.textContent = buku.judul;

        pilihanBuku.appendChild(pilihan);

    });

}


/* ==========================================
   12. MENAMPILKAN DETAIL BUKU
========================================== */

function tampilkanDetailBuku(id) {

    const buku = daftarBuku.find(function (item) {

        return Number(item.id) === Number(id);

    });

    if (!buku) return;

    $("#detailModal").remove();

    const isiModal = `
        <div id="detailModal" class="detail-modal">

            <div class="detail-modal-content">

                <button
                    type="button"
                    class="close-modal"
                    aria-label="Tutup"
                >
                    &times;
                </button>

                <img
                    id="gambarDetailBuku"
                    src="${amankanTeks(buku.gambar)}"
                    alt="Sampul ${amankanTeks(buku.judul)}"
                >

                <div class="detail-modal-info">

                    <span class="book-category">
                        ${amankanTeks(buku.kategori)}
                    </span>

                    <h2>${amankanTeks(buku.judul)}</h2>

                    <p>
                        <strong>Penulis:</strong>
                        ${amankanTeks(buku.penulis)}
                    </p>

                    <p>
                        <strong>Penerbit:</strong>
                        ${amankanTeks(buku.penerbit)}
                    </p>

                    <p>
                        <strong>Tahun terbit:</strong>
                        ${Number(buku.tahun)}
                    </p>

                    <p>
                        <strong>Stok tersedia:</strong>
                        ${Number(buku.stok)} buku
                    </p>

                    <p>${amankanTeks(buku.deskripsi)}</p>

                    <button
                        type="button"
                        class="btn-primary modal-borrow-btn"
                        data-id="${Number(buku.id)}"
                        ${Number(buku.stok) <= 0 ? "disabled" : ""}
                    >
                        Pinjam Buku
                    </button>

                </div>

            </div>

        </div>
    `;

    $("body").append(isiModal);

    // Menangani gambar pada detail buku
    const gambarDetail = document.getElementById("gambarDetailBuku");

    gambarDetail.onerror = function () {

        gambarDetail.onerror = null;

        cariSampulCadangan(buku, gambarDetail);

    };

    $("#detailModal").hide().fadeIn(300);

}


/* ==========================================
   13. MENUJU FORMULIR PEMINJAMAN
========================================== */

function menujuFormulirPeminjaman(id) {

    const buku = daftarBuku.find(function (item) {

        return Number(item.id) === Number(id);

    });

    if (!buku || Number(buku.stok) <= 0) {

        alert("Maaf, stok buku sedang tidak tersedia.");

        return;

    }

    pilihanBuku.value = String(buku.id);

    $("#detailModal").fadeOut(200, function () {

        $(this).remove();

    });

    document.getElementById("borrow").scrollIntoView({
        behavior: "smooth"
    });

    pilihanBuku.focus();

}


/* ==========================================
   14. VALIDASI FORMULIR PEMINJAMAN
========================================== */

function validasiPeminjaman() {

    const nama =
        document.getElementById("borrowerName").value.trim();

    const email =
        document.getElementById("borrowerEmail").value.trim();

    const telepon =
        document.getElementById("borrowerPhone").value.trim();

    const idBuku = pilihanBuku.value;

    const tanggal =
        document.getElementById("borrowDate").value;

    const polaEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const polaTelepon = /^[0-9]{10,15}$/;

    if (!nama || !email || !telepon || !idBuku || !tanggal) {

        return "Semua kolom wajib harus diisi.";

    }

    if (nama.length < 3) {

        return "Nama lengkap minimal terdiri dari 3 karakter.";

    }

    if (!polaEmail.test(email)) {

        return "Format alamat email tidak valid.";

    }

    if (!polaTelepon.test(telepon)) {

        return "Nomor telepon harus terdiri dari 10 sampai 15 angka.";

    }

    const tanggalDipilih = new Date(tanggal + "T00:00:00");

    const tanggalSekarang = new Date();

    tanggalSekarang.setHours(0, 0, 0, 0);

    if (isNaN(tanggalDipilih.getTime())) {

        return "Tanggal peminjaman tidak valid.";

    }

    if (tanggalDipilih < tanggalSekarang) {

        return "Tanggal peminjaman tidak boleh sebelum hari ini.";

    }

    const buku = daftarBuku.find(function (item) {

        return Number(item.id) === Number(idBuku);

    });

    if (!buku || Number(buku.stok) <= 0) {

        return "Buku tidak tersedia untuk dipinjam.";

    }

    return "";

}


/* ==========================================
   15. MENAMBAHKAN DATA PEMINJAMAN
========================================== */

function tambahPeminjaman(event) {

    event.preventDefault();

    const kesalahan = validasiPeminjaman();

    if (kesalahan !== "") {

        pesanFormulir.textContent = kesalahan;
        pesanFormulir.className = "form-message error";

        return;

    }

    const idBuku = Number(pilihanBuku.value);

    const buku = daftarBuku.find(function (item) {

        return Number(item.id) === idBuku;

    });

    const dataBaru = {

        id: Date.now(),

        nama: document.getElementById("borrowerName").value.trim(),

        email: document.getElementById("borrowerEmail").value.trim(),

        telepon: document.getElementById("borrowerPhone").value.trim(),

        judulBuku: buku.judul,

        idBuku: buku.id,

        tanggal: document.getElementById("borrowDate").value,

        catatan: document.getElementById("borrowNote").value.trim(),

        status: "Menunggu"

    };

    daftarPeminjaman.push(dataBaru);

    simpanDataPeminjaman();

    tampilkanPeminjaman();

    pesanFormulir.textContent =
        "Peminjaman berhasil dicatat. Terima kasih telah menggunakan BookSpace!";

    pesanFormulir.className = "form-message success";

    formulirPeminjaman.reset();

    pilihanBuku.value = "";

}


/* ==========================================
   16. MENAMPILKAN DATA PEMINJAMAN
========================================== */

function tampilkanPeminjaman() {

    if (!daftarPeminjamanHTML) return;

    daftarPeminjamanHTML.innerHTML = "";

    if (daftarPeminjaman.length === 0) {

        daftarPeminjamanHTML.innerHTML = `
            <tr>
                <td colspan="6">
                    Belum ada data peminjaman.
                </td>
            </tr>
        `;

        return;

    }

    daftarPeminjaman.forEach(function (data, index) {

        const baris = document.createElement("tr");

        baris.innerHTML = `

            <td>${index + 1}</td>

            <td>${amankanTeks(data.nama)}</td>

            <td>${amankanTeks(data.judulBuku)}</td>

            <td>${amankanTeks(data.tanggal)}</td>

            <td>${amankanTeks(data.status)}</td>

            <td>
                <button
                    type="button"
                    class="delete-btn"
                    data-id="${Number(data.id)}"
                >
                    Hapus
                </button>
            </td>

        `;

        daftarPeminjamanHTML.appendChild(baris);

    });

}


/* ==========================================
   17. MENGHAPUS DATA PEMINJAMAN
========================================== */

function hapusPeminjaman(id) {

    const konfirmasi = confirm(
        "Apakah kamu yakin ingin menghapus data peminjaman ini?"
    );

    if (!konfirmasi) {
        return;
    }

    daftarPeminjaman = daftarPeminjaman.filter(function (data) {

        return Number(data.id) !== Number(id);

    });

    simpanDataPeminjaman();

    tampilkanPeminjaman();

    alert("Data peminjaman berhasil dihapus.");

}


/* ==========================================
   18. EVENT HANDLING JAVASCRIPT
========================================== */

// Tombol pencarian
if (tombolCari) {

    tombolCari.addEventListener("click", cariBuku);

}


// Pencarian menggunakan tombol Enter
if (elemenPencarian) {

    elemenPencarian.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {

            event.preventDefault();

            cariBuku();

        }

    });


    // Pencarian langsung saat mengetik
    elemenPencarian.addEventListener("input", cariBuku);

}


// Event formulir peminjaman
if (formulirPeminjaman) {

    formulirPeminjaman.addEventListener("submit", tambahPeminjaman);

}


// Tombol menu smartphone
if (tombolMenu && menuNavigasi) {

    tombolMenu.addEventListener("click", function () {

        menuNavigasi.classList.toggle("active");

    });

}


// Event filter kategori
document.querySelectorAll(".category-card").forEach(function (tombol) {

    tombol.addEventListener("click", function () {

        filterKategori(this.dataset.category);

    });

});


// Tombol lihat semua buku
if (tombolSemuaBuku) {

    tombolSemuaBuku.addEventListener("click", function () {

        kategoriAktif = "Semua";

        if (elemenPencarian) {
            elemenPencarian.value = "";
        }

        document.querySelectorAll(".category-card").forEach(function (tombol) {

            tombol.classList.remove("active");

        });

        tampilkanBuku(daftarBuku);

        document.getElementById("books").scrollIntoView({
            behavior: "smooth"
        });

    });

}


/* ==========================================
   19. EVENT DAN EFEK JQUERY
========================================== */

$(document).ready(function () {

    // Klik logo kembali ke beranda
    $(".logo").click(function () {

        $(".nav-link").removeClass("active");

        $('.nav-link[href="#home"]').addClass("active");

    });


    // Efek hover kartu buku
    $(".book-grid").on("mouseenter", ".book-card", function () {

        $(this).css("border-color", "#C5A15B");

    });


    $(".book-grid").on("mouseleave", ".book-card", function () {

        $(this).css("border-color", "#E9E3D8");

    });


    // Efek fokus kolom pencarian
    $("#searchInput").focus(function () {

        $(this).css("border", "2px solid #C5A15B");

    });


    $("#searchInput").blur(function () {

        $(this).css("border", "1px solid #E9E3D8");

    });


    // Membuka detail buku
    $(document).on("click", ".detail-btn", function () {

        const id = Number($(this).attr("data-id"));

        tampilkanDetailBuku(id);

    });


    // Tombol pinjam buku
    $(document).on("click", ".borrow-book-btn", function () {

        const id = Number($(this).attr("data-id"));

        menujuFormulirPeminjaman(id);

    });


    // Tombol pinjam dari detail
    $(document).on("click", ".modal-borrow-btn", function () {

        const id = Number($(this).attr("data-id"));

        menujuFormulirPeminjaman(id);

    });


    // Menutup modal
    $(document).on("click", ".close-modal", function () {

        $("#detailModal").fadeOut(200, function () {

            $(this).remove();

        });

    });


    // Menutup modal ketika area luar diklik
    $(document).on("click", "#detailModal", function (event) {

        if (event.target === this) {

            $(this).fadeOut(200, function () {

                $(this).remove();

            });

        }

    });


    // Menghapus data peminjaman
    $(document).on("click", ".delete-btn", function () {

        const id = Number($(this).attr("data-id"));

        hapusPeminjaman(id);

    });


    // Menutup menu smartphone setelah menu dipilih
    $(".nav-link").click(function () {

        if (window.innerWidth <= 768) {

            $(".nav-menu").removeClass("active");

        }

    });

});


/* ==========================================
   20. INISIALISASI PROGRAM
========================================== */

ambilDataPeminjaman();

tampilkanPeminjaman();

muatDataBuku();


// Mengatur tanggal minimum peminjaman
document.getElementById("borrowDate").min =
    new Date().toLocaleDateString("en-CA");


console.log("BookSpace berhasil dijalankan!");
