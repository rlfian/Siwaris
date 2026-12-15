// ===== Data aplikasi =====
const appData = {
  calculations: parseInt(localStorage.getItem("warisCalculations")) || 0,
  currentHeirs: [],
  mazhab: "syafii",
  lastResult: null,
  aset: [],
  hartaTerakhir: null, // rincian harta dari hasil yang sedang tampil
  theme: "light",
};

// ===== Init =====
document.addEventListener("DOMContentLoaded", () => {
  initializeApp();
  setupEventListeners();
  updateStats(true);
  initializeDates();
  initializeTheme();
  startClock();
  initializeAyatCarousel();
  checkSharedUrl();
  setupPWA();
});

function initializeApp() {
  loadFromLocalStorage();
}

// ===== Event Listeners =====
function setupEventListeners() {
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", handleNavigation);
  });

  const addHeirBtn = document.getElementById("add-heir");
  if (addHeirBtn) addHeirBtn.addEventListener("click", addHeir);

  const calcBtn = document.getElementById("calculate-btn");
  if (calcBtn) calcBtn.addEventListener("click", () => calculateInheritance());

  const printBtn = document.getElementById("print-btn");
  if (printBtn) printBtn.addEventListener("click", printReport);

  const exportPdfBtn = document.getElementById("export-pdf-btn");
  if (exportPdfBtn) exportPdfBtn.addEventListener("click", exportToPDF);

  const exportExcelBtn = document.getElementById("export-excel-btn");
  if (exportExcelBtn) exportExcelBtn.addEventListener("click", exportToExcel);

  const shareBtn = document.getElementById("share-btn");
  if (shareBtn) shareBtn.addEventListener("click", shareCalculation);

  const resetBtn = document.getElementById("reset-btn");
  if (resetBtn) resetBtn.addEventListener("click", resetCalculator);

  const mobileBtn = document.querySelector(".mobile-menu-btn");
  if (mobileBtn) mobileBtn.addEventListener("click", toggleMobileMenu);

  KOLOM_HARTA.forEach(([id]) => {
    const input = document.getElementById(id);
    input?.addEventListener("input", saatHartaBerubah);
    input?.addEventListener("change", saveToLocalStorage);
  });
  const persen = document.getElementById("persen-pasangan");
  persen?.addEventListener("input", perbaruiGonoGini);
  persen?.addEventListener("change", function () {
    this.value = Harta.normalisasiPersen(this.value);
    perbaruiGonoGini();
    saveToLocalStorage();
  });
  setupAset();

  const mazhabSelect = document.getElementById("mazhab");
  if (mazhabSelect) mazhabSelect.addEventListener("change", changeMazhab);

  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) themeToggle.addEventListener("click", toggleTheme);

  bindAdditionalCalculators();
}

// ===== Navigasi =====
function handleNavigation(e) {
  e.preventDefault();
  const targetId = this.getAttribute("data-target");
  if (!targetId) return;

  document.querySelectorAll(".section").forEach((s) => {
    s.classList.remove("active");
    s.style.display = "none";
  });

  const target = document.getElementById(targetId);
  if (target) {
    target.classList.add("active");
    target.style.display = "block";
  }

  document
    .querySelectorAll(".nav-link")
    .forEach((n) => n.classList.remove("active"));
  this.classList.add("active");

  const dropdownToggle = document.querySelector(".dropdown-toggle");
  if (dropdownToggle) {
    if (this.closest(".dropdown-menu")) {
      dropdownToggle.classList.add("active");
    } else {
      dropdownToggle.classList.remove("active");
    }
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
  saveToLocalStorage();
}

// ===== Jam & Tanggal =====
function startClock() {
  updateClock();
  setInterval(updateClock, 1000);
}
function updateClock() {
  const now = new Date();
  const timeString = now.toLocaleTimeString("id-ID", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const timePeriod = getTimePeriod(now.getHours());

  const ct = document.getElementById("current-time");
  if (ct) ct.textContent = timeString;
  const tp = document.getElementById("time-period");
  if (tp) {
    tp.textContent = timePeriod;
    tp.className = `time-period time-${timePeriod.toLowerCase()}`;
  }
  if (now.getSeconds() === 0) updateDates();
}
function getTimePeriod(h) {
  if (h >= 4 && h < 11) return "Pagi";
  if (h >= 11 && h < 15) return "Siang";
  if (h >= 15 && h < 19) return "Sore";
  return "Malam";
}
function initializeDates() {
  updateDates();
  setInterval(updateDates, 24 * 60 * 60 * 1000);
}
function updateDates() {
  const now = new Date();
  const gregorianDate = now.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const gd = document.getElementById("gregorian-date");
  if (gd) gd.textContent = gregorianDate;

  const hijriDate = convertToHijri(now);
  const hd = document.getElementById("hijri-date");
  if (hd) hd.textContent = hijriDate;

  updatePrintInfo();
}
function convertToHijri(gd) {
  const adjustment = -1;
  const d = gd.getDate();
  const m = gd.getMonth() + 1;
  const y = gd.getFullYear();
  let jd =
    Math.floor((1461 * (y + 4800 + Math.floor((m - 14) / 12))) / 4) +
    Math.floor((367 * (m - 2 - 12 * Math.floor((m - 14) / 12))) / 12) -
    Math.floor(
      (3 * Math.floor((y + 4900 + Math.floor((m - 14) / 12)) / 100)) / 4
    ) +
    d -
    32075;
  jd = jd - adjustment;
  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  let l2 = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  l2 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  let mm = Math.floor((24 * l2) / 709);
  let dd = l2 - Math.floor((709 * mm) / 24);
  let yy = 30 * n + j - 30;
  const hijriMonths = [
    "Muharram",
    "Safar",
    "Rabiul Awal",
    "Rabiul Akhir",
    "Jumadil Awal",
    "Jumadil Akhir",
    "Rajab",
    "Sya'ban",
    "Ramadhan",
    "Syawal",
    "Dzulqaidah",
    "Dzulhijjah",
  ];
  const dayNames = [
    "Ahad",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
  ];
  return `${dayNames[gd.getDay()]}, ${dd} ${hijriMonths[mm - 1]} ${yy} H`;
}

// ===== Tema =====
function initializeTheme() {
  appData.theme = localStorage.getItem("warisTheme") || "light";
  applyTheme(appData.theme);
}
function applyTheme(theme) {
  const toggle = document.getElementById("theme-toggle");
  if (theme === "dark") {
    document.body.classList.add("dark-theme");
    if (toggle) {
      toggle.innerHTML = '<i class="fas fa-sun"></i>';
      toggle.title = "Mode Terang";
    }
  } else {
    document.body.classList.remove("dark-theme");
    if (toggle) {
      toggle.innerHTML = '<i class="fas fa-moon"></i>';
      toggle.title = "Mode Gelap";
    }
  }
}
function toggleTheme() {
  appData.theme = appData.theme === "light" ? "dark" : "light";
  applyTheme(appData.theme);
  localStorage.setItem("warisTheme", appData.theme);
}

// ===== Mazhab =====
function setMazhab(mazhab) {
  appData.mazhab = Faraidh.normalisasiMazhab(mazhab);
  const select = document.getElementById("mazhab");
  if (select) select.value = appData.mazhab;
}

function changeMazhab() {
  setMazhab(this.value);
  saveToLocalStorage();
  // Hasil yang sedang tampil langsung dihitung ulang dengan mazhab baru
  if (appData.lastResult) calculateInheritance({ ulang: true });
}

// ===== Ahli Waris =====
// Memuat ahli waris dari link atau penyimpanan browser; hanya data yang sah yang diterima
function loadHeirs(heirs) {
  const { heirs: bersih, dariVersiLama } = Faraidh.normalisasiAhliWaris(heirs);
  appData.currentHeirs = bersih;
  updateHeirList();
  return dariVersiLama;
}

const PESAN_DATA_LAMA =
  "Data dari versi lama: nenek dianggap dari pihak ibu dan saudara dianggap kandung. Periksa kembali daftar ahli waris.";

function addHeir() {
  const heirType = document.getElementById("heir-type").value;
  const heirCount = Number(document.getElementById("heir-count").value);
  if (!heirType) return showAlert("Silakan pilih jenis ahli waris", "error");
  if (!Number.isInteger(heirCount) || heirCount < 1)
    return showAlert("Jumlah ahli waris harus bilangan bulat minimal 1", "error");

  const sudahAda = appData.currentHeirs.find((h) => h.type === heirType);
  const calon = sudahAda
    ? appData.currentHeirs.map((h) =>
        h === sudahAda ? { ...h, count: h.count + heirCount } : h
      )
    : [...appData.currentHeirs, { type: heirType, count: heirCount }];

  const salah = Faraidh.periksa(calon);
  if (salah) return showAlert(salah, "error");

  appData.currentHeirs = calon;
  showAlert(
    sudahAda
      ? `Jumlah ${getHeirName(heirType)} diperbarui menjadi ${sudahAda.count + heirCount} orang`
      : `${getHeirName(heirType)} berhasil ditambahkan`,
    "success"
  );
  updateHeirList();
  document.getElementById("heir-count").value = "1";
  saveToLocalStorage();
}

function updateHeirList() {
  perbaruiGonoGini();
  const heirList = document.getElementById("heir-list");
  if (!heirList) return;
  if (appData.currentHeirs.length === 0) {
    heirList.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-users"></i>
        <p>Belum ada ahli waris yang ditambahkan</p>
      </div>`;
    return;
  }
  heirList.innerHTML = "";
  appData.currentHeirs.forEach((heir, index) => {
    const heirItem = document.createElement("div");
    heirItem.className = "heir-item";
    const heirName = getHeirName(heir.type);
    heirItem.innerHTML = `
      <div>
        <strong>${heirName}</strong>
        <span style="display:block;font-size:0.9rem;color:#666;">${heir.count} orang</span>
      </div>
      <button class="btn-remove" data-index="${index}">
        <i class="fas fa-times"></i> Hapus
      </button>`;
    heirList.appendChild(heirItem);
  });
  heirList.querySelectorAll(".btn-remove").forEach((btn) => {
    btn.addEventListener("click", function () {
      const index = parseInt(this.getAttribute("data-index"));
      const removedHeir = appData.currentHeirs[index];
      appData.currentHeirs.splice(index, 1);
      updateHeirList();
      showAlert(`${getHeirName(removedHeir.type)} dihapus dari daftar`, "info");
      saveToLocalStorage();
    });
  });
}

function getHeirName(type) {
  return Faraidh.AHLI_WARIS[type]?.nama || "Ahli Waris";
}

// ===== Format Rupiah =====
function formatRupiah(value) {
  // Remove all non-digit characters
  let num = value.replace(/\D/g, "");
  // Format with dots as thousands separator
  return num.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Teks dari pengguna (nama aset) harus lewat sini sebelum masuk ke HTML
const esc = (teks) =>
  String(teks).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// ===== Harta =====
// [id kolom, nama di link bagikan & penyimpanan, nama di harta.js]
const KOLOM_HARTA = [
  ["total-wealth", "totalWealth", "total"],
  ["harta-bersama", "bersama", "bersama"],
  ["utang-bersama", "utangBersama", "utangBersama"],
  ["tajhiz", "tajhiz", "tajhiz"],
  ["debt", "debt", "utang"],
  ["will", "will", "wasiat"],
];

function hitungHarta() {
  const data = { persenPasangan: document.getElementById("persen-pasangan")?.value };
  KOLOM_HARTA.forEach(([id, , nama]) => {
    data[nama] = document.getElementById(id)?.value;
  });
  return Harta.hitung(data, appData.currentHeirs);
}

// Isi form harta dalam bentuk yang dipakai link bagikan dan localStorage
function dataHarta() {
  const data = {
    persenPasangan: Harta.normalisasiPersen(document.getElementById("persen-pasangan")?.value),
    aset: appData.aset,
  };
  KOLOM_HARTA.forEach(([id, nama]) => {
    data[nama] = (document.getElementById(id)?.value || "").replace(/\./g, "");
  });
  return data;
}

// Semua kolom diisi ulang supaya angka lama di form tidak tercampur
function isiHarta(data) {
  KOLOM_HARTA.forEach(([id, nama]) => {
    const el = document.getElementById(id);
    if (el) el.value = formatRupiah(String(data[nama] || ""));
  });
  const persen = document.getElementById("persen-pasangan");
  if (persen) persen.value = Harta.normalisasiPersen(data.persenPasangan);
  appData.aset = Harta.normalisasiAset(data.aset);
  batalUbahAset();
  perbaruiAset();
}

function saatHartaBerubah() {
  this.value = formatRupiah(this.value);
  perbaruiGonoGini();
  const harta = hitungHarta();
  // Kekurangan data ditagih saat menghitung; di sini cukup angka yang bertentangan
  if (harta.error && !["total", "pasangan", "habis"].includes(harta.kode)) showAlert(harta.error, "warning");
}

function perbaruiGonoGini() {
  const kotak = document.getElementById("gono-gini");
  const info = document.getElementById("gono-gini-info");
  if (!kotak || !info) return;
  const bersama = Harta.angka(document.getElementById("harta-bersama").value);
  kotak.hidden = !bersama;
  if (!bersama) return;
  const harta = hitungHarta();
  info.textContent = harta.error
    ? harta.error
    : `${harta.pasangan} menerima ${rupiah(harta.bagianPasangan)} dari harta bersama. Harta milik pewaris: ${rupiah(harta.peninggalan)}.`;
}

// ===== Rincian Aset =====
let asetDiubah = -1;

function setupAset() {
  const jenis = document.getElementById("aset-jenis");
  if (!jenis) return;
  const pilihan = (data) =>
    Object.entries(data)
      .map(([id, nama]) => `<option value="${id}">${nama}</option>`)
      .join("");
  jenis.innerHTML = pilihan(Harta.JENIS_ASET);
  document.getElementById("aset-milik").innerHTML = pilihan(Harta.KEPEMILIKAN);
  const nilai = document.getElementById("aset-nilai");
  nilai.addEventListener("input", () => {
    nilai.value = formatRupiah(nilai.value);
  });
  ["aset-nama", "aset-nilai"].forEach((id) =>
    document.getElementById(id).addEventListener("keydown", (e) => {
      if (e.key === "Enter") simpanAset();
    })
  );
  document.getElementById("aset-simpan").addEventListener("click", simpanAset);
  document.getElementById("aset-batal").addEventListener("click", batalUbahAset);
  document.getElementById("aset-daftar").addEventListener("click", (e) => {
    const tombol = e.target.closest("button[data-aset]");
    if (!tombol) return;
    const index = Number(tombol.dataset.aset);
    if (tombol.dataset.aksi === "ubah") ubahAset(index);
    else hapusAset(index);
  });
}

const namaAset = (a) => a.nama || Harta.JENIS_ASET[a.jenis];

function simpanAset() {
  const isi = (id) => document.getElementById(id).value;
  const [aset] = Harta.normalisasiAset([
    { jenis: isi("aset-jenis"), nama: isi("aset-nama"), nilai: isi("aset-nilai"), milik: isi("aset-milik") },
  ]);
  if (!aset) return showAlert("Masukkan nilai aset yang valid", "error");
  if (asetDiubah < 0 && appData.aset.length >= Harta.MAKS_ASET)
    return showAlert(`Maksimal ${Harta.MAKS_ASET} aset`, "error");

  const gantiTotal = !appData.aset.length && Harta.angka(isi("total-wealth")) > 0;
  if (asetDiubah >= 0) appData.aset[asetDiubah] = aset;
  else appData.aset.push(aset);
  batalUbahAset();
  perbaruiAset();
  saveToLocalStorage();
  if (gantiTotal) showAlert("Total harta sekarang dihitung dari rincian aset", "info");
  document.getElementById("aset-nama").focus();
}

function ubahAset(index) {
  const aset = appData.aset[index];
  asetDiubah = index;
  document.getElementById("aset-jenis").value = aset.jenis;
  document.getElementById("aset-nama").value = aset.nama;
  document.getElementById("aset-nilai").value = formatRupiah(String(aset.nilai));
  document.getElementById("aset-milik").value = aset.milik;
  document.getElementById("aset-simpan").textContent = "Simpan perubahan";
  document.getElementById("aset-batal").hidden = false;
  document.getElementById("aset-nama").focus();
}

function batalUbahAset() {
  asetDiubah = -1;
  ["aset-nama", "aset-nilai"].forEach((id) => {
    document.getElementById(id).value = "";
  });
  document.getElementById("aset-simpan").textContent = "Tambah aset";
  document.getElementById("aset-batal").hidden = true;
}

function hapusAset(index) {
  const [aset] = appData.aset.splice(index, 1);
  batalUbahAset();
  if (!appData.aset.length)
    ["total-wealth", "harta-bersama"].forEach((id) => {
      document.getElementById(id).value = "";
    });
  perbaruiAset();
  saveToLocalStorage();
  showAlert(`${esc(namaAset(aset))} dihapus dari rincian`, "info");
}

// Selama ada rincian, total dan harta bersama mengikuti rincian dan tidak bisa diketik
function perbaruiAset() {
  const ada = appData.aset.length > 0;
  const jumlah = Harta.jumlahAset(appData.aset);
  [
    ["total-wealth", jumlah.total],
    ["harta-bersama", jumlah.bersama],
  ].forEach(([id, nilai]) => {
    const input = document.getElementById(id);
    input.readOnly = ada;
    if (ada) input.value = nilai ? formatRupiah(String(nilai)) : "";
  });
  document.getElementById("aset-info").hidden = !ada;
  if (ada) document.getElementById("rincian-aset").open = true;
  document.getElementById("aset-daftar").innerHTML = appData.aset
    .map(
      (a, i) => `<li class="heir-item">
        <div>
          <strong>${esc(namaAset(a))}</strong>
          <span class="rincian">${a.nama ? Harta.JENIS_ASET[a.jenis] + " &middot; " : ""}${Harta.KEPEMILIKAN[a.milik]}</span>
          <span>${rupiah(a.nilai)}</span>
        </div>
        <div class="aset-aksi">
          <button type="button" class="btn-ubah" data-aset="${i}" data-aksi="ubah" aria-label="Ubah ${esc(namaAset(a))}">Ubah</button>
          <button type="button" class="btn-remove" data-aset="${i}" data-aksi="hapus" aria-label="Hapus ${esc(namaAset(a))}">Hapus</button>
        </div>
      </li>`
    )
    .join("");
  perbaruiGonoGini();
}

// ===== Hitung Waris =====
function calculateInheritance({ ulang = false } = {}) {
  const harta = hitungHarta();
  if (harta.kode === "total") return showAlert(harta.error, "error");
  const salah = Faraidh.periksa(appData.currentHeirs) || harta.error;
  if (salah) return showAlert(salah, "error");

  updatePrintInfo();
  calculateDistribution(harta.dibagi);
  appData.hartaTerakhir = { ...harta, aset: appData.aset.map((a) => ({ ...a })) };
  renderRingkasanHarta();
  const rc = document.getElementById("result-container");
  if (rc) rc.classList.add("active");
  if (ulang) {
    showAlert(`Hasil dihitung ulang dengan mazhab ${Faraidh.MAZHAB[appData.mazhab]}`, "success");
    return;
  }
  updateCalculationStats();
  rc?.scrollIntoView({ behavior: "smooth" });
  saveToLocalStorage();
  showAlert("Perhitungan waris berhasil dilakukan", "success");
}

// ===== Ayat Carousel =====
function initializeAyatCarousel() {
  const carousel = document.querySelector(".ayat-carousel");
  if (!carousel) return;

  const track = carousel.querySelector(".carousel-track");
  const slides = Array.from(carousel.querySelectorAll(".slide"));
  const prevBtn = carousel.querySelector(".carousel-btn.prev");
  const nextBtn = carousel.querySelector(".carousel-btn.next");
  const indicators = Array.from(carousel.querySelectorAll(".indicator"));

  let currentIndex = 0;
  const slideCount = slides.length;
  let autoplayInterval = null;
  const autoplayDelay = 6000;

  function goTo(index) {
    if (index < 0) index = slideCount - 1;
    if (index >= slideCount) index = 0;
    track.style.transform = `translateX(-${index * 100}%)`;
    indicators.forEach((btn) => btn.classList.remove("active"));
    if (indicators[index]) indicators[index].classList.add("active");
    currentIndex = index;
  }

  function next() {
    goTo(currentIndex + 1);
  }

  function prev() {
    goTo(currentIndex - 1);
  }

  if (nextBtn) nextBtn.addEventListener("click", next);
  if (prevBtn) prevBtn.addEventListener("click", prev);

  indicators.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const idx = parseInt(btn.getAttribute("data-slide"), 10) || 0;
      goTo(idx);
    });
  });

  // Keyboard support
  carousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  });

  // Swipe gesture for mobile
  let startX = null;
  carousel.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1) startX = e.touches[0].clientX;
  });
  carousel.addEventListener("touchend", (e) => {
    if (!startX) return;
    const endX = e.changedTouches[0].clientX;
    const diff = endX - startX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) prev();
      else next();
    }
    startX = null;
  });

  // Autoplay
  function startAutoplay() {
    stopAutoplay();
    autoplayInterval = setInterval(next, autoplayDelay);
  }
  function stopAutoplay() {
    if (autoplayInterval) clearInterval(autoplayInterval);
    autoplayInterval = null;
  }

  carousel.addEventListener("mouseenter", stopAutoplay);
  carousel.addEventListener("mouseleave", startAutoplay);

  // make the carousel focusable for keyboard controls
  carousel.setAttribute("tabindex", "0");

  // initialize
  goTo(0);
  startAutoplay();
}

// ===== Info cetak =====
function updatePrintInfo() {
  const now = new Date();
  const gregorianDate = now.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const hijriDate = convertToHijri(now);
  const reportNumber =
    "SW/" +
    now.getFullYear() +
    "/" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "/" +
    String(now.getDate()).padStart(2, "0") +
    "/" +
    String(now.getHours()).padStart(2, "0") +
    String(now.getMinutes()).padStart(2, "0");
  const pd = document.getElementById("print-date");
  const pn = document.getElementById("print-number");
  if (pd) pd.textContent = `${gregorianDate} | ${hijriDate}`;
  if (pn) pn.textContent = reportNumber;
}

// ===== Tampilkan Hasil Pembagian (perhitungan ada di faraidh.js) =====
const rupiah = (n) => "Rp " + Math.round(n || 0).toLocaleString("id-ID");
const LABEL_SISA = "Sisa (kerabat lain / baitulmal)";

function calculateDistribution(netWealth) {
  const heirResults = document.getElementById("heir-results");
  if (!heirResults) return;

  const hasil = Faraidh.bagikan(netWealth, appData.currentHeirs, appData.mazhab);
  appData.lastResult = hasil;

  const barisHTML = hasil.baris.map((r, i) => {
    const dapat = r.status === "dapat";
    const perOrang =
      dapat && r.jumlah > 1
        ? `<small class="rincian">&plusmn; ${rupiah(r.nominal / r.jumlah)} / orang</small>`
        : "";
    return `<tr>
      <td>${i + 1}</td>
      <td><strong>${r.nama}</strong><small class="rincian">${r.alasan}</small></td>
      <td>${r.jumlah} orang</td>
      <td><span class="${dapat ? "" : "badge-mahjub"}">${r.label}</span>${
        dapat && r.pecahan !== r.label ? `<small class="rincian">= ${r.pecahan}</small>` : ""
      }</td>
      <td>${r.persen.toFixed(2)}%</td>
      <td>${rupiah(r.nominal)}${perOrang}</td>
    </tr>`;
  });
  if (hasil.nominalSisa > 0) {
    barisHTML.push(`<tr>
      <td>${barisHTML.length + 1}</td>
      <td><strong>${LABEL_SISA}</strong></td>
      <td>-</td>
      <td>${hasil.sisa.n}/${hasil.sisa.d}</td>
      <td>${((hasil.sisa.n / hasil.sisa.d) * 100).toFixed(2)}%</td>
      <td>${rupiah(hasil.nominalSisa)}</td>
    </tr>`);
  }
  heirResults.innerHTML = barisHTML.join("");

  const caption = document.getElementById("hasil-mazhab");
  if (caption) caption.textContent = `Perhitungan menurut mazhab ${hasil.namaMazhab}`;

  const th = document.getElementById("total-heirs");
  if (th) th.textContent = hasil.baris.reduce((t, r) => t + r.jumlah, 0);
  const td = document.getElementById("total-distribution");
  if (td) td.textContent = rupiah(hasil.harta);

  renderCatatan(hasil.catatan);
  renderPerbandingan();
  renderMahjub(
    hasil.baris
      .filter((r) => r.status === "mahjub")
      .map((r) => ({ name: r.nama, count: r.jumlah, reason: r.alasan + "." }))
  );

  const grafik = hasil.baris
    .filter((r) => r.nominal > 0)
    .map((r) => ({ name: r.nama, portion: r.label, amount: r.nominal, pct: r.persen }));
  if (hasil.nominalSisa > 0)
    grafik.push({
      name: LABEL_SISA,
      portion: `${hasil.sisa.n}/${hasil.sisa.d}`,
      amount: hasil.nominalSisa,
      pct: (hasil.sisa.n / hasil.sisa.d) * 100,
    });
  renderWarisChart(grafik);
}

// ===== Ringkasan Harta (layar, cetak, Excel) =====
function tabelRingkasan(harta) {
  return `<table class="ringkasan-table"><tbody>${Harta.ringkasan(harta)
    .map(
      ([label, nilai, jenis]) =>
        `<tr class="ringkasan-${jenis}"><th scope="row">${label}</th><td>${jenis === "kurang" ? "- " : ""}${rupiah(nilai)}</td></tr>`
    )
    .join("")}</tbody></table>`;
}

// Pasangan menerima dari dua sumber yang berbeda, jadi dijelaskan terpisah
function keteranganGonoGini(harta) {
  if (!harta.bersama) return [];
  const waris = appData.lastResult.baris.find((b) => b.nama === harta.pasangan)?.nominal || 0;
  return [
    `${harta.pasangan} menerima total ${rupiah(harta.bagianPasangan + waris)}: ${rupiah(harta.bagianPasangan)} dari harta bersama dan ${rupiah(waris)} dari warisan.`,
    harta.persenPasangan === 50
      ? "Harta bersama dibagi dua menurut Kompilasi Hukum Islam (KHI) Pasal 96. Ini pemisahan hak milik, bukan bagian dari warisan."
      : `Bagian pasangan atas harta bersama diisi ${harta.persenPasangan}%. Menurut Kompilasi Hukum Islam (KHI) Pasal 96, bagiannya adalah separuh.`,
  ];
}

function ringkasanHartaHTML() {
  const harta = appData.hartaTerakhir;
  const aset = harta.aset.length
    ? `<table class="ringkasan-table"><thead><tr><th>Aset</th><th>Nilai</th></tr></thead><tbody>${harta.aset
        .map(
          (a) =>
            `<tr><td>${esc(namaAset(a))}<small class="rincian">${a.nama ? Harta.JENIS_ASET[a.jenis] + " &middot; " : ""}${Harta.KEPEMILIKAN[a.milik]}</small></td><td>${rupiah(a.nilai)}</td></tr>`
        )
        .join("")}</tbody></table>`
    : "";
  return `<h4>Ringkasan Harta</h4>${aset}${tabelRingkasan(harta)}${keteranganGonoGini(harta)
    .map((k) => `<p>${k}</p>`)
    .join("")}`;
}

function renderRingkasanHarta() {
  const box = document.getElementById("ringkasan-harta");
  if (box) box.innerHTML = ringkasanHartaHTML();
}

function renderCatatan(catatan) {
  const box = document.getElementById("catatan-container");
  const list = document.getElementById("catatan-list");
  if (!box || !list) return;
  list.innerHTML = catatan.map((c) => `<li>${c}</li>`).join("");
  box.style.display = catatan.length ? "block" : "none";
}

function renderPerbandingan() {
  const box = document.getElementById("perbandingan-container");
  const isi = document.getElementById("perbandingan-isi");
  if (!box || !isi) return;

  const { mazhab, baris, adaPerbedaan } = Faraidh.bandingkan(appData.currentHeirs);
  const aktif = mazhab.indexOf(Faraidh.MAZHAB[appData.mazhab]);
  const kelas = (i) => (i === aktif ? ' class="mazhab-aktif"' : "");

  isi.innerHTML = `
    <p class="perbandingan-ket">${
      adaPerbedaan
        ? "Ada perbedaan pendapat untuk susunan ahli waris ini. Baris yang berbeda diberi warna."
        : "Keempat mazhab sepakat untuk susunan ahli waris ini."
    }</p>
    <div class="perbandingan-scroll" tabindex="0" role="region" aria-label="Tabel perbandingan empat mazhab">
      <table class="perbandingan-table">
        <thead><tr><th scope="col">Ahli Waris</th>${mazhab
          .map((m, i) => `<th scope="col"${kelas(i)}>${m}</th>`)
          .join("")}</tr></thead>
        <tbody>${baris
          .map(
            (b) => `<tr${b.berbeda ? ' class="berbeda"' : ""}><th scope="row">${b.nama}</th>${b.bagian
              .map((x, i) => `<td${kelas(i)}>${x.pecahan}<small class="rincian">${x.persen.toFixed(2)}%</small></td>`)
              .join("")}</tr>`
          )
          .join("")}</tbody>
      </table>
    </div>`;
  box.style.display = "block";
}

// ===== Cetak Waris =====
function printReport() {
  updatePrintInfo();

  const reportEl = document.querySelector("#result-container .excel-table-container");
  if (!reportEl || !appData.lastResult) {
    showAlert("Tidak ada hasil untuk dicetak", "warning");
    return;
  }

  const title = "Laporan Pembagian Waris - Siwaris";
  const preparedHTML = buildPrintHTML(title, ringkasanHartaHTML() + reportEl.outerHTML + catatanHTML());

  const isDarkTheme = document.body.classList.contains("dark-theme");
  if (isDarkTheme) document.body.classList.remove("dark-theme");

  const win = window.open("about:blank");
  win.document.open();
  win.document.write(preparedHTML);
  win.document.close();

  setTimeout(() => {
    win.focus();
    win.print();
    if (isDarkTheme) document.body.classList.add("dark-theme");
  }, 200);
}

// Catatan fikih untuk laporan cetak dan Excel
function catatanHTML() {
  const { catatan } = appData.lastResult;
  return catatan.length
    ? `<p><strong>Catatan mazhab</strong></p><ul>${catatan.map((c) => `<li>${c}</li>`).join("")}</ul>`
    : "";
}

// ===== Export ke Excel =====
function exportToExcel() {
  const table = document.querySelector("#result-container .excel-table");
  if (!table || !appData.lastResult) {
    showAlert("Tidak ada hasil perhitungan untuk diexport", "warning");
    return;
  }

  let html = ringkasanHartaHTML() + "<br>" + table.outerHTML + catatanHTML();
  let blob = new Blob([
    '\ufeff<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"/><style>table{border-collapse:collapse;width:100%;} th,td{border:1px solid #ddd;padding:8px;text-align:left;} th{background-color:#0056b3;color:white;}</style></head><body>' +
    html +
    '</body></html>'
  ], {
    type: "application/vnd.ms-excel"
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Laporan_SiWaris_${new Date().toISOString().slice(0,10)}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showAlert("Laporan Excel berhasil diunduh", "success");
}

// ===== Export ke PDF Resmi =====
function exportToPDF() {
  const table = document.querySelector("#result-container .excel-table");
  if (!table || !appData.lastResult) {
    showAlert("Tidak ada hasil perhitungan untuk diekspor ke PDF", "warning");
    return;
  }

  const { jsPDF } = window.jspdf || {};
  if (!jsPDF) {
    printReport();
    return;
  }

  try {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    const now = new Date();
    const gregorianDate = now.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
    const hijriDate = convertToHijri(now);
    const reportNumber =
      "SW/" +
      now.getFullYear() +
      "/" +
      String(now.getMonth() + 1).padStart(2, "0") +
      "/" +
      String(now.getDate()).padStart(2, "0") +
      "/" +
      String(now.getHours()).padStart(2, "0") +
      String(now.getMinutes()).padStart(2, "0");

    // Header biru elegan
    doc.setFillColor(0, 86, 179);
    doc.rect(0, 0, 210, 24, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.setTextColor(255, 255, 255);
    doc.text("SIWARIS UNTUK UMAT", 14, 11);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(220, 235, 255);
    doc.text("Laporan Pembagian Harta Warisan Sesuai Syariat Islam", 14, 18);

    // Meta box
    doc.setTextColor(60, 60, 60);
    doc.setFontSize(9);
    doc.text(`No. Laporan: ${reportNumber}`, 14, 32);
    doc.text(`Tanggal: ${gregorianDate} / ${hijriDate}`, 14, 37);
    doc.setFont("helvetica", "bold");
    doc.text(`Mazhab: ${appData.lastResult.namaMazhab}`, 196, 32, { align: "right" });

    // Ringkasan harta: rincian aset (jika ada), lalu pengurangan sampai harta yang dibagi
    const harta = appData.hartaTerakhir;
    const netDistribution = rupiah(harta.dibagi);
    const gayaTabel = { theme: "grid", styles: { fontSize: 8.5, textColor: [50, 50, 50] }, headStyles: { fillColor: [71, 85, 105], textColor: [255, 255, 255] } };
    let mulai = 43;
    if (harta.aset.length) {
      doc.autoTable({
        ...gayaTabel,
        startY: mulai,
        head: [["Aset", "Jenis", "Kepemilikan", "Nilai (Rp)"]],
        body: harta.aset.map((a) => [namaAset(a), Harta.JENIS_ASET[a.jenis], Harta.KEPEMILIKAN[a.milik], rupiah(a.nilai)]),
        columnStyles: { 3: { halign: "right", cellWidth: 40 } }
      });
      mulai = doc.lastAutoTable.finalY + 4;
    }
    const barisHarta = Harta.ringkasan(harta);
    doc.autoTable({
      ...gayaTabel,
      startY: mulai,
      head: [["Ringkasan harta", "Nominal (Rp)"]],
      body: barisHarta.map(([label, nilai, jenis]) => [label, (jenis === "kurang" ? "- " : "") + rupiah(nilai)]),
      columnStyles: { 1: { halign: "right", cellWidth: 50 } },
      didParseCell: (data) => {
        if (data.section === "body" && barisHarta[data.row.index][2] === "jumlah") {
          data.cell.styles.fontStyle = "bold";
          data.cell.styles.fillColor = [240, 244, 250];
        }
      }
    });

    // Siapkan data baris tabel
    const hasil = appData.lastResult;
    const rows = hasil.baris.map((r, i) => [
      i + 1,
      `${r.nama}\n${r.alasan}`,
      `${r.jumlah} orang`,
      r.status === "dapat" && r.pecahan !== r.label ? `${r.label}\n= ${r.pecahan}` : r.label,
      `${r.persen.toFixed(2)}%`,
      rupiah(r.nominal)
    ]);
    if (hasil.nominalSisa > 0)
      rows.push([
        rows.length + 1,
        LABEL_SISA,
        "-",
        `${hasil.sisa.n}/${hasil.sisa.d}`,
        `${((hasil.sisa.n / hasil.sisa.d) * 100).toFixed(2)}%`,
        rupiah(hasil.nominalSisa)
      ]);

    const totalHeirs = document.getElementById("total-heirs")?.textContent || "0";
    rows.push([
      "",
      "TOTAL",
      totalHeirs + " orang",
      "-",
      "100%",
      netDistribution
    ]);

    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 6,
      head: [["No", "Ahli Waris", "Jumlah", "Bagian", "Persentase", "Nominal (Rp)"]],
      body: rows,
      theme: "grid",
      headStyles: {
        fillColor: [0, 86, 179],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        halign: "center"
      },
      bodyStyles: {
        textColor: [50, 50, 50],
        fontSize: 9
      },
      columnStyles: {
        0: { halign: "center", cellWidth: 12 },
        1: { halign: "left" },
        2: { halign: "center", cellWidth: 20 },
        3: { halign: "center", cellWidth: 34 },
        4: { halign: "center", cellWidth: 24 },
        5: { halign: "right", cellWidth: 36 }
      },
      didParseCell: function(data) {
        if (data.section === "body" && data.row.index === rows.length - 1) {
          data.cell.styles.fontStyle = "bold";
          data.cell.styles.fillColor = [240, 244, 250];
        }
      }
    });

    // Catatan mazhab dan penutup; pindah halaman bila tidak muat
    let y = (doc.lastAutoTable?.finalY || 160) + 10;
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    const tulis = (teks, gaya) => {
      doc.setFont("helvetica", gaya);
      const baris = doc.splitTextToSize(teks, 182);
      if (y + baris.length * 4 > 285) {
        doc.addPage();
        y = 16;
      }
      doc.text(baris, 14, y);
      y += baris.length * 4 + 1.5;
    };
    keteranganGonoGini(harta).forEach((k) => tulis(`- ${k}`, "normal"));
    hasil.catatan.forEach((c) => tulis(`- ${c}`, "normal"));
    tulis(
      `Perhitungan mengikuti fikih mazhab ${hasil.namaMazhab}. Putusan Pengadilan Agama di Indonesia mengacu pada Kompilasi Hukum Islam (KHI) yang pada beberapa kasus berbeda. Untuk kasus bersengketa atau kompleks, konsultasikan kepada ahli faraidh atau Pengadilan Agama.`,
      "italic"
    );

    doc.save(`Laporan_Siwaris_${now.toISOString().slice(0, 10)}.pdf`);
    showAlert("Dokumen PDF berhasil diunduh!", "success");
  } catch (err) {
    console.error("Gagal export PDF:", err);
    printReport();
  }
}

// ===== Berbagi Hasil Perhitungan (Share Link) =====
function shareCalculation() {
  const harta = dataHarta();
  if (!harta.totalWealth || appData.currentHeirs.length === 0) {
    showAlert("Lakukan perhitungan waris terlebih dahulu sebelum membagikan", "warning");
    return;
  }

  const payload = { ...harta, mazhab: appData.mazhab, heirs: appData.currentHeirs };

  const shareUrl = `${window.location.origin}${window.location.pathname}#calc=${encodeURIComponent(JSON.stringify(payload))}`;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(shareUrl).then(() => {
      showAlert("Tautan perhitungan berhasil disalin ke clipboard!", "success");
    }).catch(() => {
      fallbackCopy(shareUrl);
    });
  } else {
    fallbackCopy(shareUrl);
  }
}

function fallbackCopy(text) {
  const input = document.createElement("textarea");
  input.value = text;
  document.body.appendChild(input);
  input.select();
  try {
    document.execCommand("copy");
    showAlert("Tautan perhitungan berhasil disalin!", "success");
  } catch (err) {
    prompt("Salin tautan ini:", text);
  }
  document.body.removeChild(input);
}

// ===== Baca Data dari Hash URL =====
function checkSharedUrl() {
  const hash = window.location.hash;
  if (!hash || !hash.includes("calc=")) return;
  try {
    const jsonStr = decodeURIComponent(hash.split("calc=")[1]);
    const data = JSON.parse(jsonStr);
    if (data) {
      isiHarta(data);
      setMazhab(data.mazhab);
      const dariVersiLama = loadHeirs(data.heirs);

      // Berpindah ke tab perhitungan
      const calcLink = document.querySelector('[data-target="calculator"]');
      if (calcLink) calcLink.click();

      setTimeout(() => {
        appData.lastResult = null;
        calculateInheritance();
        if (!appData.lastResult) return; // data tautan tidak sah, pesan sudah ditampilkan
        if (dariVersiLama) showAlert(PESAN_DATA_LAMA, "warning");
        else showAlert("Data pembagian waris berhasil dimuat dari tautan!", "success");
      }, 400);
    }
  } catch (e) {
    console.warn("Gagal membaca link share:", e);
  }
}

// ===== Template Cetak Umum =====
function buildPrintHTML(title, innerHTML) {
  const now = new Date();
  const gregorianDate = now.toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const hijriDate = convertToHijri(now);
  const reportNumber =
    "SW/" +
    now.getFullYear() +
    "/" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "/" +
    String(now.getDate()).padStart(2, "0") +
    "/" +
    String(now.getHours()).padStart(2, "0") +
    String(now.getMinutes()).padStart(2, "0");

  const style = `
  <style>
    :root { --primary:#0a7cff; --text:#222; --muted:#666; --border:#e5e7eb; }
    *{box-sizing:border-box}
    body{font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; color:var(--text); margin:0; padding:24px; background:#fff;}
    .print-header{display:flex; align-items:center; justify-content:space-between; margin-bottom:16px; border-bottom:1px solid var(--border); padding-bottom:12px;}
    .brand{display:flex; align-items:center; gap:12px;}
    .brand .logo{width:44px; height:44px; border-radius:8px; box-shadow: 0 6px 20px rgba(10,124,255,.25);}
    .brand .title-group h1{font-size:18px; margin:0;}
    .brand .title-group .sub{font-size:12px; color:var(--muted);}
    .meta{text-align:right; font-size:12px; color:var(--muted);}
    .meta .line{margin:2px 0;}
    .card{border:1px solid var(--border); border-radius:12px; overflow:hidden; margin-bottom:16px; box-shadow: 0 10px 30px rgba(15,23,42,.06);}
    .card .card-header{background:#f8fafc; padding:12px 16px; border-bottom:1px solid var(--border); font-weight:600;}
    .card .card-body{padding:16px;}
    table { width:100%; border-collapse: collapse; font-size:13px; }
    th,td{border-bottom:1px solid var(--border); padding:10px;}
    th{background:#f9fafb; text-align:left;}
    tfoot td{font-weight:700;}
    .note{font-size:12px; color:var(--muted);}
    caption{font-weight:600; text-align:left; padding-bottom:8px;}
    .rincian{display:block; font-size:11px; color:var(--muted);}
    ul{font-size:12px; padding-left:18px;}
    @page { size: A4; margin: 12mm; }
    @media print { body{padding:0;} .no-print{display:none} }
  </style>`;

  const wrapped = `
    <div class="card">
      <div class="card-header">Rincian Perhitungan</div>
      <div class="card-body">
        ${innerHTML}
      </div>
    </div>`;

  return `
  <html>
    <head><title>${title}</title>${style}</head>
    <body>
      <div class="print-header">
        <div class="brand">
          <img class="logo" src="assets/timbangan2.png" alt="Siwaris Logo">
          <div class="title-group">
            <h1>${title}</h1>
            <div class="sub">Siwaris untuk Umat</div>
          </div>
        </div>
        <div class="meta">
          <div class="line"><strong>No. Laporan:</strong> ${reportNumber}</div>
          <div class="line"><strong>Tanggal:</strong> ${gregorianDate}</div>
          <div class="line"><strong>Hijriyah:</strong> ${hijriDate}</div>
        </div>
      </div>
      ${wrapped}
      <div class="note">Putusan Pengadilan Agama di Indonesia mengacu pada Kompilasi Hukum Islam (KHI) yang pada beberapa kasus berbeda dari fikih mazhab. Untuk kasus kompleks, konsultasikan pada ahli faraidh.</div>
    </body>
  </html>`;
}

// ===== Mahjub & Chart Visualizer =====
let warisChartInstance = null;

function renderMahjub(mahjubList) {
  const container = document.getElementById("mahjub-container");
  const list = document.getElementById("mahjub-list");
  if (!container || !list) return;

  if (!mahjubList || mahjubList.length === 0) {
    container.style.display = "none";
    list.innerHTML = "";
    return;
  }

  list.innerHTML = "";
  mahjubList.forEach((m) => {
    const li = document.createElement("li");
    li.innerHTML = `<div><strong>${m.name} (${m.count} orang):</strong> ${m.reason}</div>`;
    list.appendChild(li);
  });
  container.style.display = "block";
}

function renderWarisChart(results) {
  const chartWrapper = document.getElementById("chart-wrapper");
  const canvas = document.getElementById("waris-chart");
  if (!chartWrapper || !canvas || typeof Chart === "undefined") return;

  if (!results || results.length === 0) {
    chartWrapper.style.display = "none";
    return;
  }

  chartWrapper.style.display = "block";

  const labels = results.map((r) => `${r.name} (${r.portion})`);
  const data = results.map((r) => Math.round(r.amount || 0));
  const percentages = results.map((r) => (r.pct || 0).toFixed(1));

  const colors = [
    "#0056b3",
    "#00a8ff",
    "#ffb703",
    "#10b981",
    "#ec4899",
    "#8b5cf6",
    "#f97316",
    "#14b8a6",
    "#6366f1",
    "#e11d48",
  ];

  if (warisChartInstance) {
    warisChartInstance.destroy();
  }

  const isDark = document.body.classList.contains("dark-theme");
  const ctx = canvas.getContext("2d");
  warisChartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: labels,
      datasets: [
        {
          data: data,
          backgroundColor: colors.slice(0, results.length),
          borderWidth: 2,
          borderColor: isDark ? "#252525" : "#ffffff",
          hoverOffset: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            boxWidth: 14,
            padding: 12,
            font: {
              family: "Montserrat, sans-serif",
              size: 11,
            },
            color: isDark ? "#e0e0e0" : "#333333",
          },
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const val = context.raw || 0;
              const pct = percentages[context.dataIndex] || 0;
              return ` Rp ${val.toLocaleString("id-ID")} (${pct}%)`;
            },
          },
        },
      },
      cutout: "55%",
    },
  });
}

// ===== PWA Service Worker & Install Prompt =====
let deferredInstallPrompt = null;

function setupPWA() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js")
        .then((reg) => {
          console.log("Service Worker Si-Waris terdaftar:", reg.scope);
        })
        .catch((err) => {
          console.warn("Registrasi Service Worker gagal:", err);
        });
    });
  }

  const installBtn = document.getElementById("pwa-install-btn");
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installBtn) {
      installBtn.style.display = "inline-flex";
    }
  });

  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === "accepted") {
        showAlert("Aplikasi Si-Waris berhasil dipasang di perangkat Anda!", "success");
      }
      deferredInstallPrompt = null;
      installBtn.style.display = "none";
    });
  }

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (installBtn) installBtn.style.display = "none";
    showAlert("Terima kasih telah memasang Si-Waris!", "success");
  });
}

// ===== Reset =====
function resetCalculator() {
  if (
    confirm(
      "Apakah Anda yakin ingin menghapus semua data dan memulai perhitungan baru?"
    )
  ) {
    isiHarta({});
    const hc = document.getElementById("heir-count");
    if (hc) hc.value = "1";
    appData.currentHeirs = [];
    updateHeirList();
    const rc = document.getElementById("result-container");
    if (rc) rc.classList.remove("active");

    appData.lastResult = null;
    appData.hartaTerakhir = null;

    ["mahjub-container", "catatan-container", "perbandingan-container", "chart-wrapper"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = "none";
    });
    if (warisChartInstance) {
      warisChartInstance.destroy();
      warisChartInstance = null;
    }

    showAlert("Kalkulator telah direset", "info");
    saveToLocalStorage();
  }
}

// ===== Mobile Menu =====
function toggleMobileMenu() {
  const nav = document.querySelector("nav");
  if (nav) nav.classList.toggle("active");
}

// ===== Statistik & Animasi Counter =====
function animateCounter(element, start, end, duration = 1000, suffix = "") {
  if (!element) return;
  if (start === end) {
    element.textContent = end.toLocaleString("id-ID") + suffix;
    return;
  }
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const easeOutQuad = 1 - (1 - progress) * (1 - progress);
    const current = Math.floor(easeOutQuad * (end - start) + start);
    element.textContent = current.toLocaleString("id-ID") + suffix;
    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      element.textContent = end.toLocaleString("id-ID") + suffix;
      element.parentElement?.classList.add("stat-updated");
      setTimeout(() => element.parentElement?.classList.remove("stat-updated"), 600);
    }
  };
  window.requestAnimationFrame(step);
}

function updateStats(animate = false) {
  const c = document.getElementById("stat-calculations");

  if (animate) {
    if (c) animateCounter(c, 0, appData.calculations, 1200);
  } else {
    if (c) c.textContent = appData.calculations.toLocaleString("id-ID");
  }
}
function updateCalculationStats() {
  const prevCalc = appData.calculations;
  appData.calculations++;
  localStorage.setItem("warisCalculations", appData.calculations);
  const c = document.getElementById("stat-calculations");
  if (c) animateCounter(c, prevCalc, appData.calculations, 600);
}

// ===== Alert =====
function showAlert(message, type = "info") {
  document.querySelectorAll(".custom-alert").forEach((a) => a.remove());
  const alert = document.createElement("div");
  alert.className = `custom-alert alert-${type}`;
  alert.innerHTML = `
    <div class="alert-content">
      <i class="fas fa-${getAlertIcon(type)}"></i>
      <span>${message}</span>
      <button class="alert-close">&times;</button>
    </div>`;
  document.body.appendChild(alert);

  if (!document.querySelector("#alert-styles")) {
    const styles = document.createElement("style");
    styles.id = "alert-styles";
    styles.textContent = `
      .custom-alert { position: fixed; top: 120px; right: 20px; z-index: 1000; min-width: 300px; max-width: 500px; animation: slideInRight 0.3s ease; }
      .alert-content { background: white; padding: 1rem 1.5rem; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); display: flex; align-items: center; gap: 10px; border-left: 4px solid #007bff; }
      .alert-success .alert-content { border-left-color: #28a745; }
      .alert-error .alert-content { border-left-color: #dc3545; }
      .alert-warning .alert-content { border-left-color: #ffc107; }
      .alert-info .alert-content { border-left-color: #17a2b8; }
      .alert-close { background: none; border: none; font-size: 1.2rem; cursor: pointer; margin-left: auto; }
      @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    `;
    document.head.appendChild(styles);
  }

  setTimeout(() => {
    if (alert.parentElement) alert.remove();
  }, 5000);
  alert
    .querySelector(".alert-close")
    ?.addEventListener("click", () => alert.remove());
}
function getAlertIcon(type) {
  const icons = {
    success: "check-circle",
    error: "exclamation-circle",
    warning: "exclamation-triangle",
    info: "info-circle",
  };
  return icons[type] || "info-circle";
}

// ===== LocalStorage =====
function saveToLocalStorage() {
  const data = {
    currentHeirs: appData.currentHeirs,
    harta: dataHarta(),
    mazhab: appData.mazhab,
    calculations: appData.calculations,
    lastSection: document.querySelector(".section.active")?.id || "home",
    theme: appData.theme,
  };
  localStorage.setItem("warisCalculator", JSON.stringify(data));
}
function loadFromLocalStorage() {
  const saved = localStorage.getItem("warisCalculator");
  if (saved) {
    try {
      const data = JSON.parse(saved);
      setMazhab(data.mazhab);
      isiHarta(data.harta || {});
      if (loadHeirs(data.currentHeirs)) showAlert(PESAN_DATA_LAMA, "warning");
      appData.calculations = data.calculations || 0;
      if (data.theme) appData.theme = data.theme;

      updateStats();

      if (data.lastSection && data.lastSection !== "home") {
        const navLink = document.querySelector(
          `[data-target="${data.lastSection}"]`
        );
        if (navLink) navLink.click();
      }
    } catch (e) {
      console.error("Error loading saved data:", e);
    }
  }
}

// ===== Kalkulator Tambahan =====
function bindAdditionalCalculators() {
  // Add Rupiah formatting to additional calculator inputs
  const rupiahInputs = [
    "mud_modal_owner",
    "mud_modal_manager",
    "mud_profit",
    "mus_modal_a",
    "mus_modal_b",
    "mus_profit",
    "bank_fund",
    "bank_profit",
  ];
  rupiahInputs.forEach((id) => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener("input", function () {
        this.value = formatRupiah(this.value);
      });
    }
  });

  const toIDR = (n) => Math.round(n).toLocaleString("id-ID");

  // Mudharabah
  function calcMudharabah() {
    try {
      const owner =
        parseFloat(
          (document.getElementById("mud_modal_owner")?.value || "").replace(
            /\./g,
            ""
          )
        ) || 0;
      const manager =
        parseFloat(
          (document.getElementById("mud_modal_manager")?.value || "").replace(
            /\./g,
            ""
          )
        ) || 0;
      const nis_owner =
        parseFloat(document.getElementById("mud_nisbah_owner")?.value) || 0;
      const nis_manager =
        parseFloat(document.getElementById("mud_nisbah_manager")?.value) || 0;
      const profit =
        parseFloat(
          (document.getElementById("mud_profit")?.value || "").replace(
            /\./g,
            ""
          )
        ) || 0;
      if (nis_owner < 0 || nis_manager < 0)
        return alert("Masukkan nisbah positif");
      if (nis_owner === 0 && nis_manager === 0)
        return alert("Nisbah tidak boleh 0 untuk kedua pihak");
      const totalNis = nis_owner + nis_manager || 1;
      const ownerShare = profit * (nis_owner / totalNis);
      const managerShare = profit * (nis_manager / totalNis);
      const tbody = document.querySelector("#mudharabah-result-table tbody");
      if (!tbody) return;
      tbody.innerHTML = `
      <tr><th>Partisipan</th><th>Modal (Rp)</th><th>Nisbah</th><th>Jumlah Keuntungan (Rp)</th></tr>
      <tr><td>Pemilik (Shahibul Maal)</td><td>Rp ${toIDR(
        owner
      )}</td><td>${nis_owner}%</td><td>Rp ${toIDR(ownerShare)}</td></tr>
      <tr><td>Pengelola (Mudharib)</td><td>Rp ${toIDR(
        manager
      )}</td><td>${nis_manager}%</td><td>Rp ${toIDR(managerShare)}</td></tr>
      <tr><td colspan="3"><strong>Total</strong></td><td><strong>Rp ${toIDR(
        ownerShare + managerShare
      )}</strong></td></tr>
    `;
    } catch (e) {
      console.error(e);
    }
  }
  document
    .getElementById("calc-mudharabah")
    ?.addEventListener("click", calcMudharabah);
  document.getElementById("reset-mudharabah")?.addEventListener("click", () => {
    [
      "mud_modal_owner",
      "mud_modal_manager",
      "mud_nisbah_owner",
      "mud_nisbah_manager",
      "mud_profit",
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    const tbody = document.querySelector("#mudharabah-result-table tbody");
    if (tbody)
      tbody.innerHTML =
        '<tr><td colspan="4" class="empty-table">Klik Hitung untuk melihat hasil</td></tr>';
  });
  document.getElementById("print-mudharabah")?.addEventListener("click", () => {
    const el =
      document.getElementById("mudharabah-result-table") ||
      document.querySelector("#mudharabah .report-body");
    if (!el) {
      alert("Tidak ada hasil untuk dicetak");
      return;
    }
    const html = buildPrintHTML("Laporan Mudharabah - Siwaris", el.outerHTML);
    const w = window.open("about:blank");
    w.document.open();
    w.document.write(html);
    w.document.close();
    setTimeout(() => {
      w.focus();
      w.print();
    }, 200);
  });

  // Musyarakah
  function calcMusyarakah() {
    try {
      const a =
        parseFloat(
          (document.getElementById("mus_modal_a")?.value || "").replace(
            /\./g,
            ""
          )
        ) || 0;
      const b =
        parseFloat(
          (document.getElementById("mus_modal_b")?.value || "").replace(
            /\./g,
            ""
          )
        ) || 0;
      const profit =
        parseFloat(
          (document.getElementById("mus_profit")?.value || "").replace(
            /\./g,
            ""
          )
        ) || 0;
      if (a <= 0 && b <= 0) {
        alert("Masukkan minimal satu modal > 0");
        return;
      }
      const total = a + b || 1;
      const shareA_pct = (a / total) * 100;
      const shareB_pct = (b / total) * 100;
      const profitA = profit * (a / total || 0);
      const profitB = profit * (b / total || 0);
      const tbody = document.querySelector("#musyarakah-result-table tbody");
      if (!tbody) return;
      tbody.innerHTML = `
      <tr><th>Partisipan</th><th>Modal (Rp)</th><th>% Modal</th><th>Keuntungan (Rp)</th></tr>
      <tr><td>Pihak A</td><td>Rp ${toIDR(a)}</td><td>${shareA_pct.toFixed(
        2
      )}%</td><td>Rp ${toIDR(profitA)}</td></tr>
      <tr><td>Pihak B</td><td>Rp ${toIDR(b)}</td><td>${shareB_pct.toFixed(
        2
      )}%</td><td>Rp ${toIDR(profitB)}</td></tr>
      <tr><td colspan="3"><strong>Total Keuntungan</strong></td><td><strong>Rp ${toIDR(
        profitA + profitB
      )}</strong></td></tr>
    `;
    } catch (e) {
      console.error(e);
    }
  }
  document
    .getElementById("calc-musyarakah")
    ?.addEventListener("click", calcMusyarakah);
  document.getElementById("reset-musyarakah")?.addEventListener("click", () => {
    ["mus_modal_a", "mus_modal_b", "mus_profit"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    const tbody = document.querySelector("#musyarakah-result-table tbody");
    if (tbody)
      tbody.innerHTML =
        '<tr><td colspan="4" class="empty-table">Klik Hitung untuk melihat hasil</td></tr>';
  });
  document.getElementById("print-musyarakah")?.addEventListener("click", () => {
    const el =
      document.getElementById("musyarakah-result-table") ||
      document.querySelector("#musyarakah .report-body");
    if (!el) {
      alert("Tidak ada hasil untuk dicetak");
      return;
    }
    const html = buildPrintHTML("Laporan Musyarakah - Siwaris", el.outerHTML);
    const w = window.open("about:blank");
    w.document.open();
    w.document.write(html);
    w.document.close();
    setTimeout(() => {
      w.focus();
      w.print();
    }, 200);
  });

  // Bagi Hasil Bank
  function calcBagiHasil() {
    try {
      const fund =
        parseFloat(
          (document.getElementById("bank_fund")?.value || "").replace(/\./g, "")
        ) || 0;
      let nisBank = parseFloat(
        document.getElementById("bank_nisbah_bank")?.value
      );
      let nisCust = parseFloat(
        document.getElementById("bank_nisbah_customer")?.value
      );
      const profit =
        parseFloat(
          (document.getElementById("bank_profit")?.value || "").replace(
            /\./g,
            ""
          )
        ) || 0;
      if (isNaN(nisBank) || isNaN(nisCust) || nisBank + nisCust <= 0) {
        alert("Masukkan nisbah bank & nasabah yang valid (persen).");
        return;
      }
      const totalNis = nisBank + nisCust;
      const bankShare = profit * (nisBank / totalNis);
      const custShare = profit * (nisCust / totalNis);
      const tbody = document.querySelector("#bagi-hasil-result-table tbody");
      if (!tbody) return;
      tbody.innerHTML = `
      <tr><th>Pihak</th><th>Nisbah</th><th>Keuntungan (Rp)</th></tr>
      <tr><td>Bank</td><td>${nisBank}%</td><td>Rp ${toIDR(bankShare)}</td></tr>
      <tr><td>Nasabah</td><td>${nisCust}%</td><td>Rp ${toIDR(
        custShare
      )}</td></tr>
      <tr><td colspan="2"><strong>Total Keuntungan</strong></td><td><strong>Rp ${toIDR(
        bankShare + custShare
      )}</strong></td></tr>
    `;
    } catch (e) {
      console.error(e);
    }
  }
  document
    .getElementById("calc-bagi-hasil")
    ?.addEventListener("click", calcBagiHasil);
  document.getElementById("reset-bagi-hasil")?.addEventListener("click", () => {
    [
      "bank_fund",
      "bank_nisbah_bank",
      "bank_nisbah_customer",
      "bank_profit",
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    const tbody = document.querySelector("#bagi-hasil-result-table tbody");
    if (tbody)
      tbody.innerHTML =
        '<tr><td colspan="3" class="empty-table">Klik Hitung untuk melihat hasil</td></tr>';
  });
  document.getElementById("print-bagi-hasil")?.addEventListener("click", () => {
    const el =
      document.getElementById("bagi-hasil-result-table") ||
      document.querySelector("#bagi-hasil .report-body");
    if (!el) {
      alert("Tidak ada hasil untuk dicetak");
      return;
    }
    const html = buildPrintHTML(
      "Laporan Bagi Hasil Bank - Siwaris",
      el.outerHTML
    );
    const w = window.open("about:blank");
    w.document.open();
    w.document.write(html);
    w.document.close();
    setTimeout(() => {
      w.focus();
      w.print();
    }, 200);
  });
}
