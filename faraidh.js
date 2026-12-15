/*
 * Mesin hitung faraidh 4 mazhab (Hanafi, Maliki, Syafi'i, Hanbali).
 * Tidak menyentuh DOM, sehingga bisa dipakai di browser maupun diuji lewat Node.
 * Semua bagian dihitung sebagai pecahan eksak, baru dibulatkan saat menjadi Rupiah.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Faraidh = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ===== Pecahan =====
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const F = (n, d = 1) => {
    const g = gcd(n, d) || 1;
    return { n: n / g, d: d / g };
  };
  const add = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
  const sub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
  const mul = (a, b) => F(a.n * b.n, a.d * b.d);
  const div = (a, b) => F(a.n * b.d, a.d * b.n);
  const cmp = (a, b) => a.n * b.d - b.n * a.d;
  const str = (a) => (a.d === 1 ? String(a.n) : `${a.n}/${a.d}`);
  const sum = (list) => list.reduce(add, F(0));
  const NOL = F(0);
  const SATU = F(1);

  // ===== Data acuan =====
  const MAZHAB = {
    syafii: "Syafi'i",
    hanafi: "Hanafi",
    maliki: "Maliki",
    hanbali: "Hanbali",
  };

  const AHLI_WARIS = {
    suami: { nama: "Suami", maks: 1 },
    istri: { nama: "Istri", maks: 4 },
    "anak-laki": { nama: "Anak Laki-laki", maks: 99 },
    "anak-perempuan": { nama: "Anak Perempuan", maks: 99 },
    "cucu-laki": { nama: "Cucu Laki-laki (dari anak laki-laki)", maks: 99 },
    "cucu-perempuan": { nama: "Cucu Perempuan (dari anak laki-laki)", maks: 99 },
    ayah: { nama: "Ayah", maks: 1 },
    ibu: { nama: "Ibu", maks: 1 },
    kakek: { nama: "Kakek (ayah dari ayah)", maks: 1 },
    "nenek-ibu": { nama: "Nenek (ibu dari ibu)", maks: 1 },
    "nenek-ayah": { nama: "Nenek (ibu dari ayah)", maks: 1 },
    "saudara-laki-kandung": { nama: "Saudara Laki-laki Kandung", maks: 99 },
    "saudara-perempuan-kandung": { nama: "Saudara Perempuan Kandung", maks: 99 },
    "saudara-laki-seayah": { nama: "Saudara Laki-laki Seayah", maks: 99 },
    "saudara-perempuan-seayah": { nama: "Saudara Perempuan Seayah", maks: 99 },
    "saudara-seibu": { nama: "Saudara Seibu (lk/pr)", maks: 99 },
  };

  // Jenis dari versi lama, yang belum membedakan jalur nenek dan saudara
  const JENIS_LAMA = {
    nenek: "nenek-ibu",
    "saudara-laki": "saudara-laki-kandung",
    "saudara-perempuan": "saudara-perempuan-kandung",
  };

  const punya = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const normalisasiMazhab = (m) =>
    typeof m === "string" && punya(MAZHAB, m) ? m : "syafii";

  // Menyaring data dari luar (link bagikan, localStorage): hanya jenis yang dikenal dan angka bulat
  function normalisasiAhliWaris(input) {
    const jumlah = new Map();
    let dariVersiLama = false;
    (Array.isArray(input) ? input : []).forEach((h) => {
      if (!h || typeof h.type !== "string") return;
      let type = h.type;
      if (punya(JENIS_LAMA, type)) {
        type = JENIS_LAMA[type];
        dariVersiLama = true;
      }
      const count = Number(h.count);
      if (!punya(AHLI_WARIS, type) || !Number.isInteger(count) || count < 1) return;
      jumlah.set(type, (jumlah.get(type) || 0) + count);
    });
    return {
      heirs: [...jumlah].map(([type, count]) => ({ type, count })),
      dariVersiLama,
    };
  }

  // Mengembalikan pesan kesalahan, atau null bila susunan ahli waris sah
  function periksa(heirs) {
    if (!heirs.length) return "Silakan tambahkan ahli waris";
    const ada = (t) => heirs.some((h) => h.type === t);
    if (ada("suami") && ada("istri"))
      return "Suami dan istri tidak bisa dimasukkan bersamaan karena pewaris hanya salah satunya";
    for (const h of heirs) {
      const info = punya(AHLI_WARIS, h.type) ? AHLI_WARIS[h.type] : null;
      if (!info) return "Jenis ahli waris tidak dikenal";
      if (!Number.isInteger(h.count) || h.count < 1)
        return `Jumlah ${info.nama} harus bilangan bulat minimal 1`;
      if (h.count > info.maks)
        return `Jumlah ${info.nama} maksimal ${info.maks} orang`;
    }
    return null;
  }

  // ===== Perhitungan bagian =====
  function hitung(heirs, mazhabInput) {
    const salah = periksa(heirs);
    if (salah) throw new Error(salah);

    const mazhab = normalisasiMazhab(mazhabInput);
    const n = (t) => heirs.find((h) => h.type === t)?.count || 0;

    const suami = n("suami"), istri = n("istri");
    const anakL = n("anak-laki"), anakP = n("anak-perempuan");
    const cucuL = n("cucu-laki"), cucuP = n("cucu-perempuan");
    const ayah = n("ayah"), ibu = n("ibu"), kakek = n("kakek");
    const nenekI = n("nenek-ibu"), nenekA = n("nenek-ayah");
    const kandungL = n("saudara-laki-kandung"), kandungP = n("saudara-perempuan-kandung");
    const seayahL = n("saudara-laki-seayah"), seayahP = n("saudara-perempuan-seayah");
    const seibu = n("saudara-seibu");

    const keturunanL = anakL + cucuL > 0;
    const keturunan = keturunanL || anakP + cucuP > 0;
    const jmlSaudara = kandungL + kandungP + seayahL + seayahP + seibu;

    const baris = {}; // type -> { bagian, label, alasan, status }
    const catatan = [];
    const set = (type, bagian, label, alasan, status = "dapat") => {
      if (n(type)) baris[type] = { bagian, label, alasan, status };
    };
    const halang = (type, alasan) =>
      set(type, NOL, "Mahjub (Terhalang)", alasan, "mahjub");
    const habis = (type, alasan) =>
      set(type, NOL, "Ashabah (sisa habis)", alasan, "habis");

    // --- Suami / istri ---
    if (suami)
      set("suami", keturunan ? F(1, 4) : F(1, 2), keturunan ? "1/4" : "1/2",
        keturunan ? "Pewaris memiliki keturunan" : "Pewaris tidak memiliki keturunan");
    if (istri)
      set("istri", keturunan ? F(1, 8) : F(1, 4), keturunan ? "1/8" : "1/4",
        (keturunan ? "Pewaris memiliki keturunan" : "Pewaris tidak memiliki keturunan") +
          (istri > 1 ? "; dibagi rata di antara para istri" : ""));
    const bagianPasangan = suami ? baris.suami.bagian : istri ? baris.istri.bagian : NOL;

    // --- Ibu ---
    if (ibu) {
      if (keturunan) set("ibu", F(1, 6), "1/6", "Pewaris memiliki keturunan");
      else if (jmlSaudara >= 2) set("ibu", F(1, 6), "1/6", "Pewaris memiliki dua saudara atau lebih");
      else if (ayah && (suami || istri)) {
        set("ibu", div(sub(SATU, bagianPasangan), F(3)), "1/3 dari sisa",
          "Masalah Umariyyatain: ibu bersama ayah dan suami/istri");
        catatan.push("Masalah Umariyyatain: ibu mendapat 1/3 dari sisa setelah bagian suami/istri, bukan 1/3 dari seluruh harta.");
      } else set("ibu", F(1, 3), "1/3", "Tidak ada keturunan dan saudara kurang dari dua");
    }

    // --- Nenek: 1/6, dibagi rata bila berdua ---
    const nenekAktif = [];
    if (nenekI) {
      if (ibu) halang("nenek-ibu", "Terhalang oleh ibu");
      else nenekAktif.push("nenek-ibu");
    }
    if (nenekA) {
      if (ibu) halang("nenek-ayah", "Terhalang oleh ibu");
      else if (ayah && mazhab !== "hanbali") halang("nenek-ayah", "Terhalang oleh ayah");
      else nenekAktif.push("nenek-ayah");
      if (ayah && !ibu)
        catatan.push(mazhab === "hanbali"
          ? "Mazhab Hanbali: nenek dari pihak ayah tetap mewarisi walaupun ayah masih ada."
          : `Mazhab ${MAZHAB[mazhab]}: nenek dari pihak ayah terhalang oleh ayah. Menurut mazhab Hanbali ia tetap mewarisi.`);
    }
    nenekAktif.forEach((t) =>
      set(t, F(1, 6 * nenekAktif.length), nenekAktif.length > 1 ? "1/6 (berdua)" : "1/6",
        "Tidak ada ibu" + (nenekAktif.length > 1 ? "; 1/6 dibagi rata untuk kedua nenek" : "")));

    // Penerima sisa: { anggota: [[type, bobot]], alasan }
    let ashabah = null;

    // --- Anak ---
    if (anakL) {
      ashabah = { anggota: [["anak-laki", 2], ["anak-perempuan", 1]], alasan: "Anak menerima sisa; laki-laki dua kali bagian perempuan" };
    } else if (anakP) {
      set("anak-perempuan", anakP === 1 ? F(1, 2) : F(2, 3), anakP === 1 ? "1/2" : "2/3",
        anakP === 1 ? "Seorang anak perempuan tanpa anak laki-laki" : "Dua anak perempuan atau lebih tanpa anak laki-laki");
    }

    // --- Cucu dari anak laki-laki ---
    if (anakL) {
      halang("cucu-laki", "Terhalang oleh anak laki-laki");
      halang("cucu-perempuan", "Terhalang oleh anak laki-laki");
    } else if (cucuL) {
      ashabah = { anggota: [["cucu-laki", 2], ["cucu-perempuan", 1]], alasan: "Cucu menerima sisa karena tidak ada anak laki-laki; laki-laki dua kali bagian perempuan" };
    } else if (cucuP) {
      if (anakP === 0)
        set("cucu-perempuan", cucuP === 1 ? F(1, 2) : F(2, 3), cucuP === 1 ? "1/2" : "2/3",
          "Menempati kedudukan anak perempuan karena tidak ada anak");
      else if (anakP === 1)
        set("cucu-perempuan", F(1, 6), "1/6", "Menyempurnakan 2/3 bersama seorang anak perempuan");
      else halang("cucu-perempuan", "Bagian 2/3 sudah habis untuk dua anak perempuan atau lebih, dan tidak ada cucu laki-laki");
    }

    // --- Ayah / kakek ---
    const adaSaudaraAshabah = kandungL + kandungP + seayahL + seayahP > 0;
    const kakekBerbagi = kakek && !ayah && !keturunanL && adaSaudaraAshabah && mazhab !== "hanafi";
    const sebagaiAyah = (type) => {
      if (keturunanL) set(type, F(1, 6), "1/6", "Ada keturunan laki-laki");
      else if (keturunan) {
        set(type, F(1, 6), "1/6", "Hanya ada keturunan perempuan; berhak 1/6 ditambah sisa jika ada");
        ashabah = { anggota: [[type, 1]], alasan: "Hanya ada keturunan perempuan; mendapat 1/6 ditambah sisa" };
      } else ashabah = { anggota: [[type, 1]], alasan: "Menerima seluruh sisa karena tidak ada keturunan" };
    };
    if (ayah) {
      sebagaiAyah("ayah");
      halang("kakek", "Terhalang oleh ayah");
    } else if (kakek && !kakekBerbagi) sebagaiAyah("kakek");

    // --- Saudara seibu ---
    if (seibu) {
      if (keturunan) halang("saudara-seibu", "Terhalang oleh keturunan pewaris");
      else if (ayah) halang("saudara-seibu", "Terhalang oleh ayah");
      else if (kakek) halang("saudara-seibu", "Terhalang oleh kakek");
      else
        set("saudara-seibu", seibu === 1 ? F(1, 6) : F(1, 3), seibu === 1 ? "1/6" : "1/3",
          seibu === 1 ? "Seorang saudara seibu" : "Dua saudara seibu atau lebih; dibagi rata tanpa membedakan laki-laki dan perempuan");
    }

    // --- Saudara kandung dan seayah ---
    const KANDUNG = ["saudara-laki-kandung", "saudara-perempuan-kandung"];
    const SEAYAH = ["saudara-laki-seayah", "saudara-perempuan-seayah"];
    const penghalang = keturunanL ? "keturunan laki-laki" : ayah ? "ayah" : kakek && mazhab === "hanafi" ? "kakek" : null;
    if (penghalang) {
      [...KANDUNG, ...SEAYAH].forEach((t) => halang(t, `Terhalang oleh ${penghalang}`));
      if (penghalang === "kakek" && adaSaudaraAshabah)
        catatan.push("Mazhab Hanafi: kakek menghalangi saudara. Menurut mazhab Maliki, Syafi'i, dan Hanbali, saudara kandung/seayah berbagi dengan kakek.");
    } else if (!kakekBerbagi) {
      // Kandung
      let kandungPenghalang = null;
      if (kandungL) {
        ashabah = { anggota: [["saudara-laki-kandung", 2], ["saudara-perempuan-kandung", 1]], alasan: "Saudara kandung menerima sisa; laki-laki dua kali bagian perempuan" };
        kandungPenghalang = "saudara laki-laki kandung";
      } else if (kandungP && keturunan) {
        ashabah = { anggota: [["saudara-perempuan-kandung", 1]], alasan: "Menerima sisa bersama keturunan perempuan (ashabah ma'al ghair)" };
        kandungPenghalang = "saudara perempuan kandung yang menjadi ashabah bersama keturunan perempuan";
      } else if (kandungP)
        set("saudara-perempuan-kandung", kandungP === 1 ? F(1, 2) : F(2, 3), kandungP === 1 ? "1/2" : "2/3",
          (kandungP === 1 ? "Seorang saudara perempuan kandung" : "Dua saudara perempuan kandung atau lebih") + " tanpa keturunan, ayah, atau saudara laki-laki kandung");
      // Seayah
      if (kandungPenghalang) SEAYAH.forEach((t) => halang(t, `Terhalang oleh ${kandungPenghalang}`));
      else if (seayahL)
        ashabah = { anggota: [["saudara-laki-seayah", 2], ["saudara-perempuan-seayah", 1]], alasan: "Saudara seayah menerima sisa; laki-laki dua kali bagian perempuan" };
      else if (seayahP) {
        if (kandungP >= 2) halang("saudara-perempuan-seayah", "Bagian 2/3 sudah habis untuk dua saudara perempuan kandung atau lebih");
        else if (kandungP === 1) set("saudara-perempuan-seayah", F(1, 6), "1/6", "Menyempurnakan 2/3 bersama seorang saudara perempuan kandung");
        else if (keturunan)
          ashabah = { anggota: [["saudara-perempuan-seayah", 1]], alasan: "Menerima sisa bersama keturunan perempuan (ashabah ma'al ghair)" };
        else
          set("saudara-perempuan-seayah", seayahP === 1 ? F(1, 2) : F(2, 3), seayahP === 1 ? "1/2" : "2/3",
            (seayahP === 1 ? "Seorang saudara perempuan seayah" : "Dua saudara perempuan seayah atau lebih") + " tanpa keturunan, ayah, atau saudara kandung");
      }
    }

    const totalBagian = () => sum(Object.values(baris).map((b) => b.bagian));

    // --- Kakek bersama saudara kandung/seayah (Maliki, Syafi'i, Hanbali) ---
    if (kakekBerbagi) {
      const adaFardh = totalBagian().n > 0;
      const sisa = sub(SATU, totalBagian());
      const unitKandung = kandungL * 2 + kandungP;
      const unitSeayah = seayahL * 2 + seayahP;
      const semuaSaudara = [...KANDUNG, ...SEAYAH];
      const satuSaudari = kandungL + seayahL === 0 && kandungP + seayahP === 1;
      catatan.push(`Mazhab ${MAZHAB[mazhab]}: kakek berbagi dengan saudara kandung/seayah dan diberi cara hitung yang paling menguntungkannya. Menurut mazhab Hanafi, saudara terhalang oleh kakek.`);

      if (suami && ibu && satuSaudari && baris.ibu.bagian.d === 3) {
        // Akdariyyah: 1/2 + 1/3 + 1/6 + 1/2, 'aul ke 9, lalu bagian kakek & saudari digabung 2:1
        const saudari = kandungP ? "saudara-perempuan-kandung" : "saudara-perempuan-seayah";
        set("suami", F(1, 3), "1/2 ('aul)", baris.suami.alasan);
        set("ibu", F(2, 9), "1/3 ('aul)", baris.ibu.alasan);
        set("kakek", F(8, 27), "Akdariyyah (2:1)", "Bagian kakek (1/6) dan saudari (1/2) digabung setelah 'aul, lalu dibagi 2:1");
        set(saudari, F(4, 27), "Akdariyyah (1:2)", "Bagian kakek (1/6) dan saudari (1/2) digabung setelah 'aul, lalu dibagi 2:1");
        catatan.push("Masalah Akdariyyah: suami, ibu, kakek, dan seorang saudari. Asal masalah 6 naik ('aul) menjadi 9.");
      } else if (mazhab === "maliki" && suami && (ibu || nenekAktif.length) && seibu >= 2 && kandungL + seayahL > 0 && !keturunan) {
        set("kakek", sisa, "Ashabah (sisa)", "Kakek mengambil seluruh sisa pada masalah Malikiyyah");
        semuaSaudara.forEach((t) => halang(t, "Terhalang oleh kakek pada masalah Malikiyyah"));
        catatan.push("Masalah Malikiyyah / Syibh al-Malikiyyah: khusus mazhab Maliki, kakek mengambil seluruh sisa saat bersama suami, ibu/nenek, dan dua saudara seibu atau lebih.");
      } else if (cmp(sisa, F(1, 6)) <= 0) {
        set("kakek", F(1, 6), "1/6", "Sisa tidak lebih dari 1/6, sehingga kakek diberi 1/6");
        semuaSaudara.forEach((t) => habis(t, "Tidak ada sisa setelah kakek menerima 1/6"));
      } else {
        const pilihan = [
          { b: mul(sisa, F(2, 2 + unitKandung + unitSeayah)), l: "Muqasamah", a: "Berbagi sisa seperti seorang saudara laki-laki" },
          { b: div(sisa, F(3)), l: adaFardh ? "1/3 dari sisa" : "1/3", a: adaFardh ? "1/3 dari sisa lebih menguntungkan bagi kakek" : "1/3 harta lebih menguntungkan bagi kakek" },
        ];
        if (adaFardh) pilihan.push({ b: F(1, 6), l: "1/6", a: "1/6 dari seluruh harta lebih menguntungkan bagi kakek" });
        const terbaik = pilihan.reduce((x, y) => (cmp(y.b, x.b) > 0 ? y : x));
        set("kakek", terbaik.b, terbaik.l, terbaik.a);

        const untukSaudara = sub(sisa, terbaik.b);
        const bagiSeayah = (jatah) => {
          const alasan = "Sisa setelah bagian kakek" + (seayahL && seayahP ? "; laki-laki dua kali bagian perempuan" : "");
          set("saudara-laki-seayah", mul(jatah, F(seayahL * 2, unitSeayah)), "Sisa bersama kakek", alasan);
          set("saudara-perempuan-seayah", mul(jatah, F(seayahP, unitSeayah)), "Sisa bersama kakek", alasan);
        };
        if (!unitKandung) bagiSeayah(untukSaudara);
        else {
          let jatahKandung = untukSaudara;
          if (!kandungL && unitSeayah) {
            const batas = kandungP === 1 ? F(1, 2) : F(2, 3);
            if (cmp(untukSaudara, batas) > 0) jatahKandung = batas;
          }
          const alasan = "Sisa setelah bagian kakek" + (kandungL && kandungP ? "; laki-laki dua kali bagian perempuan" : "");
          set("saudara-laki-kandung", mul(jatahKandung, F(kandungL * 2, unitKandung)), "Sisa bersama kakek", alasan);
          set("saudara-perempuan-kandung", mul(jatahKandung, F(kandungP, unitKandung)), "Sisa bersama kakek", alasan);
          if (unitSeayah) {
            const lebih = sub(untukSaudara, jatahKandung);
            if (lebih.n > 0) bagiSeayah(lebih);
            else SEAYAH.forEach((t) => halang(t, "Ikut diperhitungkan saat berbagi dengan kakek, lalu bagiannya diambil saudara kandung (mu'addah)"));
            catatan.push("Mu'addah: saudara seayah ikut dihitung saat berbagi dengan kakek, lalu saudara kandung mengambil haknya lebih dulu.");
          }
        }
      }
      ashabah = null;
    }

    // --- 'Aul, ashabah, atau radd ---
    let sisaAkhir = NOL;
    const total = totalBagian();
    if (cmp(total, SATU) > 0) {
      Object.values(baris).forEach((b) => {
        if (b.bagian.n > 0) {
          b.bagian = div(b.bagian, total);
          b.label += " ('aul)";
        }
      });
      catatan.push(`Terjadi 'aul: jumlah bagian pasti ${str(total)} melebihi harta, sehingga semua bagian dikurangi secara proporsional.`);
    }
    if (ashabah) {
      const anggota = ashabah.anggota.filter(([t]) => n(t));
      const sisa = cmp(total, SATU) < 0 ? sub(SATU, total) : NOL;
      if (sisa.n > 0) {
        const unit = anggota.reduce((s, [t, w]) => s + w * n(t), 0);
        anggota.forEach(([t, w]) => {
          const dapat = mul(sisa, F(w * n(t), unit));
          const lama = baris[t];
          if (lama) set(t, add(lama.bagian, dapat), `${lama.label} + sisa`, ashabah.alasan);
          else set(t, dapat, anggota.length > 1 ? (w === 2 ? "Ashabah (2:1)" : "Ashabah (1:2)") : "Ashabah (sisa)", ashabah.alasan);
        });
      } else {
        // Hanya bila saudara kandung memang penerima sisa dan saudara seibu tidak terhalang
        const musytarakah =
          ashabah.anggota[0][0] === "saudara-laki-kandung" &&
          baris["saudara-seibu"]?.status === "dapat" &&
          suami && seibu >= 2 && (ibu || nenekAktif.length);
        if (musytarakah && (mazhab === "maliki" || mazhab === "syafii")) {
          const kepala = seibu + kandungL + kandungP;
          const alasan = "Musytarakah: saudara kandung bergabung dengan saudara seibu dalam 1/3 dan dibagi rata per orang";
          ["saudara-seibu", ...KANDUNG].forEach((t) => set(t, F(n(t), 3 * kepala), "1/3 (bersama)", alasan));
        } else
          anggota.forEach(([t]) => {
            if (!baris[t]) habis(t, "Penerima sisa, tetapi harta sudah habis untuk bagian pasti");
          });
        if (musytarakah)
          catatan.push("Masalah Musytarakah: menurut Maliki dan Syafi'i saudara kandung ikut berbagi 1/3 dengan saudara seibu. Menurut Hanafi dan Hanbali mereka tidak mendapat bagian karena sisa habis.");
      }
    } else if (cmp(total, SATU) < 0) {
      const sisa = sub(SATU, total);
      const penerima = Object.entries(baris).filter(([t, b]) => b.bagian.n > 0 && t !== "suami" && t !== "istri");
      if (penerima.length) {
        const dasar = sum(penerima.map(([, b]) => b.bagian));
        penerima.forEach(([, b]) => {
          b.bagian = add(b.bagian, mul(sisa, div(b.bagian, dasar)));
          b.label += " + radd";
        });
        catatan.push(
          `Terjadi radd: sisa ${str(sisa)} dikembalikan kepada ahli waris selain suami/istri secara proporsional.` +
            (mazhab === "maliki" || mazhab === "syafii"
              ? ` Pendapat asal mazhab ${MAZHAB[mazhab]} menyerahkan sisa ke baitulmal; radd dipakai ulama muta'akhirin bila baitulmal tidak berfungsi semestinya.`
              : ""));
      } else {
        sisaAkhir = sisa;
        catatan.push(`Sisa ${str(sisa)} tidak memiliki penerima dalam daftar ini. Periksa adanya kerabat lain (dzawil arham); jika tidak ada, sisa diserahkan ke baitulmal.`);
      }
      catatan.push("Kerabat laki-laki yang lebih jauh (keponakan, paman, sepupu dari pihak ayah) belum ada di daftar. Jika ada, mereka lebih berhak atas sisa, sehingga hasil ini berubah.");
    }

    return {
      mazhab,
      namaMazhab: MAZHAB[mazhab],
      baris: heirs.map((h) => ({
        type: h.type,
        nama: AHLI_WARIS[h.type].nama,
        jumlah: h.count,
        ...baris[h.type],
        pecahan: str(baris[h.type].bagian),
        persen: (baris[h.type].bagian.n / baris[h.type].bagian.d) * 100,
      })),
      sisa: sisaAkhir,
      catatan,
    };
  }

  // Membagi nominal ke Rupiah bulat dengan metode sisa terbesar, sehingga totalnya selalu tepat
  function bagiNominal(harta, daftarPecahan) {
    const H = BigInt(Math.round(harta));
    const item = daftarPecahan.map((p) => {
      const atas = H * BigInt(p.n);
      const d = BigInt(p.d);
      return { nilai: atas / d, sisa: Number(atas % d) / p.d };
    });
    let kurang = H - item.reduce((s, x) => s + x.nilai, 0n);
    const urut = item.filter((x) => x.sisa > 0).sort((a, b) => b.sisa - a.sisa);
    for (let k = 0; kurang > 0n && k < urut.length; k++, kurang--) urut[k].nilai += 1n;
    return item.map((x) => Number(x.nilai));
  }

  function bagikan(harta, heirs, mazhab) {
    const hasil = hitung(heirs, mazhab);
    const nominal = bagiNominal(harta, [...hasil.baris.map((b) => b.bagian), hasil.sisa]);
    hasil.baris.forEach((b, i) => (b.nominal = nominal[i]));
    hasil.nominalSisa = nominal[nominal.length - 1];
    hasil.harta = Math.round(harta);
    return hasil;
  }

  // Hasil keempat mazhab berdampingan, dengan penanda baris yang berbeda
  function bandingkan(heirs) {
    const hasil = Object.keys(MAZHAB).map((m) => hitung(heirs, m));
    const baris = heirs.map((h, i) => ({
      nama: AHLI_WARIS[h.type].nama,
      bagian: hasil.map((r) => ({ pecahan: r.baris[i].pecahan, persen: r.baris[i].persen })),
      berbeda: new Set(hasil.map((r) => r.baris[i].pecahan)).size > 1,
    }));
    return { mazhab: Object.values(MAZHAB), baris, adaPerbedaan: baris.some((b) => b.berbeda) };
  }

  return { MAZHAB, AHLI_WARIS, normalisasiMazhab, normalisasiAhliWaris, periksa, hitung, bagikan, bandingkan };
});
