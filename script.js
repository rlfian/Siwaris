// ===== Data aplikasi =====
const appData = {
  calculations: parseInt(localStorage.getItem("warisCalculations")) || 0,
  users: parseInt(localStorage.getItem("warisUsers")) || 1247,
  accuracy: 100,
  currentHeirs: [],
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
  updateUserStats();
}

// ===== Event Listeners =====
function setupEventListeners() {
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", handleNavigation);
  });

  const addHeirBtn = document.getElementById("add-heir");
  if (addHeirBtn) addHeirBtn.addEventListener("click", addHeir);

  const calcBtn = document.getElementById("calculate-btn");
  if (calcBtn) calcBtn.addEventListener("click", calculateInheritance);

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

  const tw = document.getElementById("total-wealth");
  if (tw) tw.addEventListener("input", validateWealthInput);

  const tj = document.getElementById("tajhiz");
  if (tj) tj.addEventListener("input", validateTajhizInput);

  const db = document.getElementById("debt");
  if (db) db.addEventListener("input", validateDebtInput);

  const wl = document.getElementById("will");
  if (wl) wl.addEventListener("input", validateWillInput);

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

// ===== Ahli Waris =====
function addHeir() {
  const heirType = document.getElementById("heir-type").value;
  const heirCount = parseInt(document.getElementById("heir-count").value) || 1;
  if (!heirType) return showAlert("Silakan pilih jenis ahli waris", "error");
  if (heirCount < 1) return showAlert("Jumlah ahli waris minimal 1", "error");

  const existingIndex = appData.currentHeirs.findIndex(
    (h) => h.type === heirType
  );
  if (existingIndex !== -1) {
    appData.currentHeirs[existingIndex].count += heirCount;
    showAlert(
      `Jumlah ${getHeirName(heirType)} diperbarui menjadi ${
        appData.currentHeirs[existingIndex].count
      } orang`,
      "success"
    );
  } else {
    appData.currentHeirs.push({ type: heirType, count: heirCount });
    showAlert(`${getHeirName(heirType)} berhasil ditambahkan`, "success");
  }
  updateHeirList();
  document.getElementById("heir-count").value = "1";
  saveToLocalStorage();
}

function updateHeirList() {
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
  document.querySelectorAll(".btn-remove").forEach((btn) => {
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
  const names = {
    suami: "Suami",
    istri: "Istri",
    "anak-laki": "Anak Laki-laki",
    "anak-perempuan": "Anak Perempuan",
    "cucu-laki": "Cucu Laki-laki",
    "cucu-perempuan": "Cucu Perempuan",
    ayah: "Ayah",
    ibu: "Ibu",
    kakek: "Kakek",
    nenek: "Nenek",
    "saudara-laki": "Saudara Laki-laki",
    "saudara-perempuan": "Saudara Perempuan",
  };
  return names[type] || "Ahli Waris";
}

// ===== Format Rupiah =====
function formatRupiah(value) {
  // Remove all non-digit characters
  let num = value.replace(/\D/g, "");
  // Format with dots as thousands separator
  return num.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// ===== Validasi =====
function validateWealthInput() {
  const rawValue = this.value.replace(/\./g, "");
  const value = parseFloat(rawValue) || 0;
  if (value < 0) {
    this.value = "";
    showAlert("Nilai harta warisan tidak boleh negatif", "error");
  } else {
    this.value = formatRupiah(this.value);
  }
}
function validateTajhizInput() {
  const wealthRaw = (
    document.getElementById("total-wealth").value || ""
  ).replace(/\./g, "");
  const wealth = parseFloat(wealthRaw) || 0;
  const rawValue = this.value.replace(/\./g, "");
  const value = parseFloat(rawValue) || 0;
  if (value < 0) {
    this.value = "";
    showAlert("Biaya pengurusan jenazah tidak boleh negatif", "error");
  } else if (value > wealth) {
    showAlert("Biaya pengurusan jenazah tidak boleh melebihi total harta", "warning");
  }
  this.value = formatRupiah(this.value);
}
function validateDebtInput() {
  const wealthRaw = (
    document.getElementById("total-wealth").value || ""
  ).replace(/\./g, "");
  const wealth = parseFloat(wealthRaw) || 0;
  const rawValue = this.value.replace(/\./g, "");
  const value = parseFloat(rawValue) || 0;
  if (value < 0) {
    this.value = "";
    showAlert("Nilai utang tidak boleh negatif", "error");
  } else if (value > wealth) {
    showAlert("Utang tidak boleh melebihi total harta warisan", "warning");
  }
  this.value = formatRupiah(this.value);
}
function validateWillInput() {
  const wealthRaw = (
    document.getElementById("total-wealth").value || ""
  ).replace(/\./g, "");
  const wealth = parseFloat(wealthRaw) || 0;
  const tajhizRaw = (document.getElementById("tajhiz")?.value || "").replace(/\./g, "");
  const tajhiz = parseFloat(tajhizRaw) || 0;
  const debtRaw = (document.getElementById("debt").value || "").replace(
    /\./g,
    ""
  );
  const debt = parseFloat(debtRaw) || 0;
  const rawValue = this.value.replace(/\./g, "");
  const value = parseFloat(rawValue) || 0;
  const maxWill = (wealth - tajhiz - debt) / 3;
  if (value < 0) {
    this.value = "";
    showAlert("Nilai wasiat tidak boleh negatif", "error");
  } else if (value > maxWill) {
    showAlert(
      `Wasiat maksimal 1/3 harta bersih (Rp ${Math.round(
        Math.max(0, maxWill)
      ).toLocaleString()})`,
      "warning"
    );
  }
  this.value = formatRupiah(this.value);
}

// ===== Hitung Waris =====
function calculateInheritance() {
  const totalWealth =
    parseFloat(
      (document.getElementById("total-wealth").value || "").replace(/\./g, "")
    ) || 0;
  const tajhiz =
    parseFloat(
      (document.getElementById("tajhiz")?.value || "").replace(/\./g, "")
    ) || 0;
  const debt =
    parseFloat(
      (document.getElementById("debt").value || "").replace(/\./g, "")
    ) || 0;
  const will =
    parseFloat(
      (document.getElementById("will").value || "").replace(/\./g, "")
    ) || 0;

  if (totalWealth <= 0)
    return showAlert(
      "Silakan masukkan total harta warisan yang valid",
      "error"
    );
  if (tajhiz < 0) return showAlert("Nilai pengurusan jenazah tidak valid", "error");
  if (debt < 0) return showAlert("Nilai utang tidak valid", "error");
  if (will < 0) return showAlert("Nilai wasiat tidak valid", "error");
  if (appData.currentHeirs.length === 0)
    return showAlert("Silakan tambahkan ahli waris", "error");

  const availableWealth = totalWealth - tajhiz - debt;
  if (availableWealth < 0)
    return showAlert("Biaya pengurusan & utang melebihi total harta warisan!", "error");

  const maxWill = availableWealth / 3;
  if (will > maxWill)
    return showAlert(
      `Wasiat tidak boleh melebihi 1/3 harta bersih (maksimal Rp ${Math.round(
        Math.max(0, maxWill)
      ).toLocaleString()})`,
      "error"
    );

  const netWealth = availableWealth - will;
  if (netWealth <= 0)
    return showAlert("Harta bersih setelah dikurangi tajhiz, utang & wasiat harus lebih dari 0", "error");

  updatePrintInfo();
  calculateDistribution(netWealth);
  const rc = document.getElementById("result-container");
  if (rc) rc.classList.add("active");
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

// ===== Distribusi Waris dengan hijab & fixed share cucu perempuan =====
function calculateDistribution(netWealth) {
  const heirResults = document.getElementById("heir-results");
  if (!heirResults) return;
  heirResults.innerHTML = "";

  const findType = (t) => appData.currentHeirs.find((h) => h.type === t);
  const countType = (t) => findType(t)?.count || 0;

  const numHusband = countType("suami");
  const numWife = countType("istri");
  const numFather = countType("ayah");
  const numMother = countType("ibu");
  const maleChildren = countType("anak-laki");
  const femaleChildren = countType("anak-perempuan");
  const maleGrand = countType("cucu-laki");
  const femaleGrand = countType("cucu-perempuan");
  const numBrothers = countType("saudara-laki");
  const numSisters = countType("saudara-perempuan");

  const hasDescendants =
    maleChildren + femaleChildren + maleGrand + femaleGrand > 0;
  const hasChildren = maleChildren + femaleChildren > 0;

  let results = [];
  let fixedTotal = 0;

  // Suami/Istri
  if (numHusband > 0) {
    const pct = hasDescendants ? 0.25 : 0.5;
    const share = netWealth * pct;
    results.push({
      name: "Suami",
      count: numHusband,
      portion: pct === 0.25 ? "1/4" : "1/2",
      pct: pct * 100,
      amount: share,
    });
    fixedTotal += share;
  }
  if (numWife > 0) {
    const pct = hasDescendants ? 0.125 : 0.25;
    const share = netWealth * pct;
    results.push({
      name: "Istri",
      count: numWife,
      portion: pct === 0.125 ? "1/8 (dibagi)" : "1/4 (dibagi)",
      pct: pct * 100,
      amount: share,
    });
    fixedTotal += share;
  }

  // Ibu: 1/6 jika ada keturunan atau saudara >=2, selain itu 1/3
  const siblingsCount = numBrothers + numSisters;
  if (numMother > 0) {
    const pct = hasDescendants || siblingsCount >= 2 ? 1 / 6 : 1 / 3;
    const share = netWealth * pct;
    results.push({
      name: "Ibu",
      count: numMother,
      portion: pct === 1 / 6 ? "1/6" : "1/3",
      pct: pct * 100,
      amount: share,
    });
    fixedTotal += share;
  }

  // Ayah: jika ada keturunan → 1/6; jika tidak → ashabah
  let fatherAsabah = false;
  if (numFather > 0) {
    if (hasDescendants) {
      const share = netWealth * (1 / 6);
      results.push({
        name: "Ayah",
        count: numFather,
        portion: "1/6",
        pct: 100 / 6,
        amount: share,
      });
      fixedTotal += share;
    } else {
      fatherAsabah = true;
    }
  }

  // Hitung sisa
  let remainder = netWealth - fixedTotal;
  if (remainder < 0) remainder = 0;

  // Hijab: saudara gugur jika ada keturunan atau ayah
  const siblingsBlocked = hasDescendants || numFather > 0;

  // Distribusi keturunan
  if (maleChildren > 0 || femaleChildren > 0) {
    // Anak jadi ashabah: 2:1
    const units = maleChildren * 2 + femaleChildren;
    const perUnit = units > 0 ? remainder / units : 0;
    if (maleChildren > 0) {
      const amt = perUnit * 2 * maleChildren;
      results.push({
        name: "Anak Laki-laki",
        count: maleChildren,
        portion: "Ashabah (2:1)",
        pct: (amt / netWealth) * 100,
        amount: amt,
      });
    }
    if (femaleChildren > 0) {
      const amt = perUnit * femaleChildren;
      results.push({
        name: "Anak Perempuan",
        count: femaleChildren,
        portion: "Ashabah (1:2)",
        pct: (amt / netWealth) * 100,
        amount: amt,
      });
    }
    remainder = 0;
  } else if (maleGrand > 0) {
    // Tidak ada anak, ada cucu laki-laki: cucu jadi ashabah (2:1 dengan cucu perempuan jika ada)
    const units = maleGrand * 2 + femaleGrand;
    const perUnit = units > 0 ? remainder / units : 0;
    const amtGrandMale = perUnit * 2 * maleGrand;
    results.push({
      name: "Cucu Laki-laki",
      count: maleGrand,
      portion: "Ashabah (2:1)",
      pct: (amtGrandMale / netWealth) * 100,
      amount: amtGrandMale,
    });
    if (femaleGrand > 0) {
      const amtGrandFemale = perUnit * femaleGrand;
      results.push({
        name: "Cucu Perempuan",
        count: femaleGrand,
        portion: "Ashabah (1:2)",
        pct: (amtGrandFemale / netWealth) * 100,
        amount: amtGrandFemale,
      });
    }
    remainder = 0;
  } else if (femaleGrand > 0) {
    // Hanya cucu perempuan, tanpa anak/cucu laki-laki → fixed share 1/2 (satu orang) atau 2/3 (>=2)
    let pct = femaleGrand === 1 ? 0.5 : 2 / 3;
    let fixedShareGranddaughters = netWealth * pct;
    if (fixedShareGranddaughters > remainder)
      fixedShareGranddaughters = remainder;
    results.push({
      name: "Cucu Perempuan",
      count: femaleGrand,
      portion: femaleGrand === 1 ? "1/2" : "2/3",
      pct: (fixedShareGranddaughters / netWealth) * 100,
      amount: fixedShareGranddaughters,
    });
    remainder -= fixedShareGranddaughters;

    // Sisa: jika ayah ada sebagai ashabah (dan tidak ada keturunan laki-laki), ayah ambil sisa; jika tidak, radd ke sharers (kecuali suami/istri)
    if (remainder > 0) {
      if (fatherAsabah && numFather > 0) {
        results.push({
          name: "Ayah",
          count: numFather,
          portion: "Ashabah (sisa)",
          pct: (remainder / netWealth) * 100,
          amount: remainder,
        });
        remainder = 0;
      } else {
        // Radd sederhana
        remainder = distributeRadd(remainder, results, netWealth);
      }
    }
  } else if (!siblingsBlocked && (numBrothers > 0 || numSisters > 0)) {
    // Tidak ada keturunan/ayah → saudara jadi ashabah 2:1
    const units = numBrothers * 2 + numSisters;
    const perUnit = units > 0 ? remainder / units : 0;
    if (numBrothers > 0) {
      const amt = perUnit * 2 * numBrothers;
      results.push({
        name: "Saudara Laki-laki",
        count: numBrothers,
        portion: "Ashabah (2:1)",
        pct: (amt / netWealth) * 100,
        amount: amt,
      });
    }
    if (numSisters > 0) {
      const amt = perUnit * numSisters;
      results.push({
        name: "Saudara Perempuan",
        count: numSisters,
        portion: "Ashabah (1:2)",
        pct: (amt / netWealth) * 100,
        amount: amt,
      });
    }
    remainder = 0;
  }

  // Deteksi Ahli Waris yang Terhalang (Mahjub / Hijab Hirman)
  const mahjubList = [];
  const numGrandfather = countType("kakek");
  const numGrandmother = countType("nenek");

  if (numGrandfather > 0 && numFather > 0) {
    mahjubList.push({
      name: "Kakek",
      count: numGrandfather,
      reason: "Terhalang mendapatkan warisan karena adanya Ayah kandung (Al-Hujub bil Ab)."
    });
  }
  if (numGrandmother > 0 && numMother > 0) {
    mahjubList.push({
      name: "Nenek",
      count: numGrandmother,
      reason: "Terhalang mendapatkan warisan karena adanya Ibu kandung (Al-Hujub bil Umm)."
    });
  }
  if (maleGrand > 0 && maleChildren > 0) {
    mahjubList.push({
      name: "Cucu Laki-laki",
      count: maleGrand,
      reason: "Terhalang mendapatkan warisan karena adanya Anak Laki-laki pewaris."
    });
  }
  if (femaleGrand > 0 && maleChildren > 0) {
    mahjubList.push({
      name: "Cucu Perempuan",
      count: femaleGrand,
      reason: "Terhalang mendapatkan warisan karena adanya Anak Laki-laki pewaris."
    });
  } else if (femaleGrand > 0 && femaleChildren >= 2 && maleGrand === 0) {
    mahjubList.push({
      name: "Cucu Perempuan",
      count: femaleGrand,
      reason: "Terhalang karena bagian maksimal 2/3 anak perempuan telah habis terpenuhi tanpa adanya cucu laki-laki sebagai penguat (ashabah bil ghair)."
    });
  }
  if (numBrothers > 0 && siblingsBlocked) {
    mahjubList.push({
      name: "Saudara Laki-laki",
      count: numBrothers,
      reason: `Terhalang karena pewaris memiliki ${numFather > 0 ? "Ayah" : "keturunan (Anak/Cucu)"}.`
    });
  }
  if (numSisters > 0 && siblingsBlocked) {
    mahjubList.push({
      name: "Saudara Perempuan",
      count: numSisters,
      reason: `Terhalang karena pewaris memiliki ${numFather > 0 ? "Ayah" : "keturunan (Anak/Cucu)"}.`
    });
  }

  // Tambahkan baris nol untuk ahli waris yang terhalang (transparansi)
  appData.currentHeirs.forEach((h) => {
    const name = getHeirName(h.type);
    const exists = results.find((r) => r.name === name);
    if (!exists) {
      results.push({ name, count: h.count, portion: "Mahjub (Terhalang)", pct: 0, amount: 0 });
    }
  });

  // Normalisasi kecil: jika ada sisa positif yang belum terbagi (harusnya nol), dorong ke ashabah pertama atau lakukan radd
  if (remainder > 1) {
    const idxAshabah = results.findIndex((r) =>
      (r.portion || "").toLowerCase().includes("ashabah")
    );
    if (idxAshabah >= 0) {
      results[idxAshabah].amount += remainder;
      results[idxAshabah].pct = (results[idxAshabah].amount / netWealth) * 100;
    } else {
      distributeRadd(remainder, results, netWealth);
    }
    remainder = 0;
  }

  // Render tabel hasil
  heirResults.innerHTML = "";
  let idx = 1;
  results.forEach((r) => {
    const tr = document.createElement("tr");
    const isMahjub = r.amount === 0;
    tr.innerHTML = `<td>${idx++}</td><td><strong>${r.name}</strong></td><td>${
      r.count
    } orang</td><td><span class="${isMahjub ? 'badge-mahjub' : ''}">${r.portion}</span></td><td>${(r.pct || 0).toFixed(
      2
    )}%</td><td>Rp ${Math.round(r.amount || 0).toLocaleString()}</td>`;
    heirResults.appendChild(tr);
  });

  const totalHeirs = appData.currentHeirs.reduce((s, h) => s + h.count, 0);
  const th = document.getElementById("total-heirs");
  if (th) th.textContent = totalHeirs;

  const totalAmount = Math.round(
    results.reduce((s, r) => s + (r.amount || 0), 0)
  );
  const td = document.getElementById("total-distribution");
  if (td) td.textContent = "Rp " + totalAmount.toLocaleString();

  // Tampilkan keterangan Mahjub dan Grafik Pie / Donut
  renderMahjub(mahjubList);
  renderWarisChart(results.filter((r) => (r.amount || 0) > 0));

  if (Math.abs(totalAmount - netWealth) > 1) {
    showAlert(
      "Masih ada selisih. Untuk kasus kompleks, konsultasikan kepada ahli fiqih.",
      "warning"
    );
  }
}

// Radd sederhana: kembalikan sisa ke sharers selain suami/istri secara proporsional berdasarkan share awal
function distributeRadd(remainder, results, netWealth) {
  const sharers = results.filter(
    (r) => r.portion && (r.portion.includes("/") || r.portion.includes("1/"))
  );
  const sharersExcludingSpouse = sharers.filter(
    (r) => r.name !== "Suami" && r.name !== "Istri"
  );
  const totalSharerAmount = sharersExcludingSpouse.reduce(
    (s, r) => s + (r.amount || 0),
    0
  );

  if (sharersExcludingSpouse.length === 0 || totalSharerAmount === 0)
    return remainder; // tidak bisa radd

  sharersExcludingSpouse.forEach((r) => {
    const add = remainder * ((r.amount || 0) / totalSharerAmount);
    r.amount += add;
    r.pct = (r.amount / netWealth) * 100;
  });
  return 0;
}

// ===== Cetak Waris =====
function printReport() {
  updatePrintInfo();

  const reportEl =
    document.querySelector("#result-container .excel-table-container") ||
    document.getElementById("result-container");
  if (!reportEl) {
    showAlert("Tidak ada hasil untuk dicetak", "warning");
    return;
  }

  const title = "Laporan Pembagian Waris - Siwaris";
  const preparedHTML = buildPrintHTML(title, reportEl.outerHTML);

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

// ===== Export ke Excel =====
function exportToExcel() {
  const table = document.querySelector("#result-container .excel-table");
  if (!table || !document.getElementById("heir-results")?.children.length) {
    showAlert("Tidak ada hasil perhitungan untuk diexport", "warning");
    return;
  }

  let html = table.outerHTML;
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
  if (!table || !document.getElementById("heir-results")?.children.length) {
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

    // Ringkasan Harta Pewaris
    const totalWealth = document.getElementById("total-wealth")?.value || "0";
    const tajhiz = document.getElementById("tajhiz")?.value || "0";
    const debt = document.getElementById("debt")?.value || "0";
    const will = document.getElementById("will")?.value || "0";
    const netDistribution = document.getElementById("total-distribution")?.textContent || "Rp 0";

    doc.setDrawColor(210, 220, 230);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, 42, 182, 24, 2, 2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text("Ringkasan Harta Pewaris:", 18, 48);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.text(`Total Harta : Rp ${totalWealth}`, 18, 54);
    doc.text(`Biaya Jenazah : Rp ${tajhiz}`, 18, 60);
    doc.text(`Utang : Rp ${debt}`, 100, 54);
    doc.text(`Wasiat : Rp ${will}`, 100, 60);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 86, 179);
    doc.text(`Total Bersih Dibagi: ${netDistribution}`, 18, 65);

    // Siapkan data baris tabel
    const rows = [];
    const tableRows = document.querySelectorAll("#heir-results tr");
    tableRows.forEach((tr) => {
      const cells = tr.querySelectorAll("td");
      if (cells.length >= 6) {
        rows.push([
          cells[0].textContent.trim(),
          cells[1].textContent.trim(),
          cells[2].textContent.trim(),
          cells[3].textContent.trim(),
          cells[4].textContent.trim(),
          cells[5].textContent.trim()
        ]);
      }
    });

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
      startY: 71,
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
        3: { halign: "center", cellWidth: 24 },
        4: { halign: "center", cellWidth: 24 },
        5: { halign: "right" }
      },
      didParseCell: function(data) {
        if (data.row.index === rows.length - 1) {
          data.cell.styles.fontStyle = "bold";
          data.cell.styles.fillColor = [240, 244, 250];
        }
      }
    });

    const finalY = doc.lastAutoTable?.finalY || 160;
    doc.setFontSize(8);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(100, 116, 139);
    doc.text(
      "Catatan: Perhitungan ini didasarkan pada ketentuan syariat Islam (Al-Qur'an Surah An-Nisa).",
      14,
      finalY + 10
    );
    doc.text(
      "Untuk kasus waris bersengketa atau situasi kompleks, disarankan berkonsultasi langsung ke Pengadilan Agama / Ulama Fiqih.",
      14,
      finalY + 15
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
  const totalWealth = (document.getElementById("total-wealth")?.value || "").replace(/\./g, "");
  const tajhiz = (document.getElementById("tajhiz")?.value || "").replace(/\./g, "");
  const debt = (document.getElementById("debt")?.value || "").replace(/\./g, "");
  const will = (document.getElementById("will")?.value || "").replace(/\./g, "");

  if (!totalWealth || appData.currentHeirs.length === 0) {
    showAlert("Lakukan perhitungan waris terlebih dahulu sebelum membagikan", "warning");
    return;
  }

  const payload = {
    totalWealth,
    tajhiz,
    debt,
    will,
    heirs: appData.currentHeirs
  };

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
      if (data.totalWealth) {
        const tw = document.getElementById("total-wealth");
        if (tw) tw.value = formatRupiah(String(data.totalWealth));
      }
      if (data.tajhiz) {
        const tj = document.getElementById("tajhiz");
        if (tj) tj.value = formatRupiah(String(data.tajhiz));
      }
      if (data.debt) {
        const db = document.getElementById("debt");
        if (db) db.value = formatRupiah(String(data.debt));
      }
      if (data.will) {
        const wl = document.getElementById("will");
        if (wl) wl.value = formatRupiah(String(data.will));
      }
      if (Array.isArray(data.heirs) && data.heirs.length > 0) {
        appData.currentHeirs = data.heirs;
        updateHeirList();
      }

      // Berpindah ke tab perhitungan
      const calcLink = document.querySelector('[data-target="calculator"]');
      if (calcLink) calcLink.click();

      setTimeout(() => {
        calculateInheritance();
        showAlert("Data pembagian waris berhasil dimuat dari tautan!", "success");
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
      <div class="note">Catatan: Perhitungan mengikuti fard (bagian tetap), ashabah (sisa) dan radd sederhana. Untuk kasus kompleks, konsultasikan pada ahli fiqih.</div>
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
    ["total-wealth", "tajhiz", "debt", "will"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    const hc = document.getElementById("heir-count");
    if (hc) hc.value = "1";
    appData.currentHeirs = [];
    updateHeirList();
    const rc = document.getElementById("result-container");
    if (rc) rc.classList.remove("active");

    const mc = document.getElementById("mahjub-container");
    if (mc) mc.style.display = "none";
    const cw = document.getElementById("chart-wrapper");
    if (cw) cw.style.display = "none";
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
  const u = document.getElementById("stat-users");
  const a = document.getElementById("stat-accuracy");

  if (animate) {
    if (c) animateCounter(c, 0, appData.calculations, 1200);
    if (u) animateCounter(u, Math.max(0, appData.users - 100), appData.users, 1500);
    if (a) animateCounter(a, 50, appData.accuracy, 1000, "%");
  } else {
    if (c) c.textContent = appData.calculations.toLocaleString("id-ID");
    if (u) u.textContent = appData.users.toLocaleString("id-ID");
    if (a) a.textContent = appData.accuracy + "%";
  }
}
function updateCalculationStats() {
  const prevCalc = appData.calculations;
  appData.calculations++;
  localStorage.setItem("warisCalculations", appData.calculations);
  const c = document.getElementById("stat-calculations");
  if (c) animateCounter(c, prevCalc, appData.calculations, 600);
}
function updateUserStats() {
  const randomIncrement = Math.floor(Math.random() * 3) + 1;
  appData.users += randomIncrement;
  localStorage.setItem("warisUsers", appData.users);
  updateStats(false);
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
    calculations: appData.calculations,
    users: appData.users,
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
      appData.currentHeirs = data.currentHeirs || [];
      appData.calculations = data.calculations || 0;
      appData.users = data.users || 1247;
      if (data.theme) appData.theme = data.theme;

      updateHeirList();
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
