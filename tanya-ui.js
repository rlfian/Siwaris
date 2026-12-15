/*
 * Tampilan tanya jawab bertahap. Urutan pertanyaannya ada di tanya.js.
 * Form utama baru berubah saat pengguna menekan "Hitung" di langkah terakhir.
 */
(function () {
  "use strict";

  let jawaban = {};
  let posisi = 0;
  const el = (id) => document.getElementById(id);

  function keadaan() {
    const aset = Harta.jumlahAset(appData.aset);
    const opsi = { adaAset: aset.total > 0, adaAsetBersama: aset.bersama > 0 };
    const s = Tanya.susun(jawaban, opsi);
    const j = s.jawaban;
    s.harta = {
      total: opsi.adaAset ? aset.total : j.total,
      bersama: opsi.adaAset ? aset.bersama : j.bersama,
      utangBersama: j.utangBersama,
      tajhiz: j.tajhiz,
      utang: j.utang,
      wasiat: j.wasiat,
    };
    return s;
  }

  function buka() {
    posisi = Math.min(posisi, keadaan().langkah.length);
    tampilkan();
    el("tanya-dialog").showModal();
    fokus();
  }

  function fokus() {
    el("tanya-isi").querySelector("input")?.focus();
  }

  function pertanyaanHTML(p) {
    const nilai = jawaban[p.id] ?? p.bawaan;
    const bantuan = p.bantuan ? `<small class="form-help" id="b-${p.id}">${p.bantuan}</small>` : "";
    const jelas = p.bantuan ? `aria-describedby="b-${p.id}"` : "";

    if (p.jenis === "jumlah")
      return `<div class="form-group">
        <label for="t-${p.id}">${p.label}</label>
        <div class="tanya-jumlah">
          <button type="button" data-ubah="-1" data-untuk="t-${p.id}" aria-label="Kurangi ${p.label}">&minus;</button>
          <input type="number" id="t-${p.id}" name="${p.id}" inputmode="numeric" min="0" max="${p.maks}" step="1" value="${nilai ?? 0}" ${jelas} />
          <button type="button" data-ubah="1" data-untuk="t-${p.id}" aria-label="Tambah ${p.label}">+</button>
        </div>${bantuan}</div>`;

    if (p.jenis === "uang")
      return `<div class="form-group">
        <label for="t-${p.id}">${p.label}</label>
        <input type="text" id="t-${p.id}" name="${p.id}" inputmode="numeric" autocomplete="off" placeholder="Rp" data-uang value="${nilai ? formatRupiah(String(nilai)) : ""}" ${jelas} />
        ${bantuan}</div>`;

    const pilihan = p.jenis === "ya-tidak" ? [["ya", "Ya"], ["tidak", "Tidak"]] : p.pilihan;
    const terpilih = p.jenis === "ya-tidak" ? { true: "ya", false: "tidak" }[nilai] : nilai;
    return `<fieldset class="form-group tanya-pilihan" ${jelas}>
      <legend>${p.label}</legend>
      <div>${pilihan
        .map(
          ([id, nama]) =>
            `<label><input type="radio" name="${p.id}" value="${id}" ${id === terpilih ? "checked" : ""} /><span>${nama}</span></label>`
        )
        .join("")}</div>${bantuan}</fieldset>`;
  }

  function ringkasanHTML(s) {
    const heirs = s.heirs.length
      ? `<ul>${s.heirs.map((h) => `<li>${getHeirName(h.type)}: ${h.count} orang</li>`).join("")}</ul>`
      : "<p>Tidak ada.</p>";
    const h = Harta.hitung(s.harta, s.heirs);
    const adaData = appData.currentHeirs.length || dataHarta().totalWealth;
    return `<h4>Ahli waris</h4>${heirs}
      <h4>Harta</h4>${h.error ? `<p>${h.error}</p>` : tabelRingkasan(h)}
      <p class="form-help">Kerabat yang pasti terhalang oleh ahli waris lain tidak ditanyakan.${
        adaData ? " Data yang sekarang ada di form akan diganti." : ""
      }</p>`;
  }

  function tampilkan() {
    const s = keadaan();
    const terakhir = posisi >= s.langkah.length;
    const l = s.langkah[posisi];
    el("tanya-judul").textContent = terakhir ? "Periksa kembali" : l.judul;
    const ket = el("tanya-keterangan");
    ket.textContent = terakhir ? "" : l.keterangan || "";
    ket.hidden = !ket.textContent;
    el("tanya-isi").innerHTML = terakhir ? ringkasanHTML(s) : l.pertanyaan.map(pertanyaanHTML).join("");
    el("tanya-langkah").textContent = terakhir ? "Langkah terakhir" : `Langkah ${posisi + 1}`;
    el("tanya-progres").max = s.langkah.length + 1;
    el("tanya-progres").value = posisi + 1;
    el("tanya-kembali").disabled = posisi === 0;
    el("tanya-lanjut").textContent = terakhir ? "Hitung" : "Lanjut";
    galat("");
    el("tanya-dialog").scrollTop = 0;
  }

  function galat(pesan, id) {
    el("tanya-galat").textContent = pesan;
    if (id) el("tanya-isi").querySelector(`[name="${id}"]`)?.focus();
  }

  // Menyalin isian yang tampil ke `jawaban`
  function simpanIsian(langkah) {
    const form = el("tanya-form");
    langkah.pertanyaan.forEach((p) => {
      const isi = form.elements[p.id]?.value ?? "";
      if (p.jenis === "jumlah") jawaban[p.id] = isi === "" ? 0 : Number(isi);
      else if (p.jenis === "uang") jawaban[p.id] = Harta.angka(isi);
      else if (isi === "") delete jawaban[p.id];
      else jawaban[p.id] = p.jenis === "ya-tidak" ? isi === "ya" : isi;
    });
  }

  function lanjut(e) {
    e.preventDefault();
    const langkah = keadaan().langkah[posisi];
    if (!langkah) return selesai();

    simpanIsian(langkah);
    const salah = Tanya.periksa(langkah, jawaban);
    if (salah) return galat(salah.pesan, salah.id);

    const s = keadaan();
    if (langkah.id === "harta" || langkah.id === "potongan") {
      const h = Harta.hitung(s.harta, s.heirs);
      if (h.error && (langkah.id === "potongan" || ["total", "bersama"].includes(h.kode))) return galat(h.error, h.kode);
    }
    // Setelah langkah saudara semua kerabat sudah ditanyakan
    if (langkah.id === "harta" || (langkah.id === "potongan" && !s.langkah.some((l) => l.id === "harta"))) {
      const salahWaris = Faraidh.periksa(s.heirs);
      if (salahWaris)
        return galat(
          s.heirs.length
            ? salahWaris
            : "Belum ada ahli waris dari jawaban sebelumnya. Kembali dan periksa lagi. Jika memang tidak ada, kasus ini perlu dikonsultasikan ke ahli faraidh."
        );
    }
    posisi++;
    tampilkan();
    fokus();
  }

  function kembali() {
    const langkah = keadaan().langkah[posisi];
    if (langkah) simpanIsian(langkah);
    posisi = Math.max(0, posisi - 1);
    tampilkan();
    fokus();
  }

  function ulangi() {
    jawaban = {};
    posisi = 0;
    tampilkan();
    fokus();
  }

  function selesai() {
    const s = keadaan();
    const h = Harta.hitung(s.harta, s.heirs);
    const salah = Faraidh.periksa(s.heirs) || h.error;
    if (salah) return galat(salah);

    setMazhab(s.jawaban.mazhab);
    loadHeirs(s.heirs);
    isiHarta({
      totalWealth: h.total,
      bersama: h.bersama,
      utangBersama: h.utangBersama,
      tajhiz: h.tajhiz,
      debt: h.utang,
      will: h.wasiat,
      aset: appData.aset,
    });
    el("tanya-dialog").close();
    jawaban = {};
    posisi = 0;
    calculateInheritance();
  }

  document.addEventListener("DOMContentLoaded", () => {
    el("tanya-buka").addEventListener("click", buka);
    el("tanya-tutup").addEventListener("click", () => el("tanya-dialog").close());
    el("tanya-kembali").addEventListener("click", kembali);
    el("tanya-ulang").addEventListener("click", ulangi);
    el("tanya-form").addEventListener("submit", lanjut);
    el("tanya-isi").addEventListener("input", (e) => {
      if (e.target.matches("[data-uang]")) e.target.value = formatRupiah(e.target.value);
      galat("");
    });
    el("tanya-isi").addEventListener("click", (e) => {
      const tombol = e.target.closest("[data-ubah]");
      if (!tombol) return;
      const input = el(tombol.dataset.untuk);
      const nilai = (Number(input.value) || 0) + Number(tombol.dataset.ubah);
      input.value = Math.min(Number(input.max), Math.max(0, nilai));
      galat("");
    });
    // Menutup di tengah jalan tidak menghapus jawaban pada langkah yang sedang tampil
    el("tanya-dialog").addEventListener("close", () => {
      const langkah = keadaan().langkah[posisi];
      if (langkah && el("tanya-isi").querySelector("input")) simpanIsian(langkah);
    });
  });
})();
