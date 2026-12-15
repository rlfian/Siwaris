/*
 * Perhitungan harta sebelum dibagi: rincian aset, harta bersama (gono-gini),
 * biaya jenazah, utang, dan wasiat. Tidak menyentuh DOM, sehingga bisa diuji lewat Node.
 *
 * Harta bersama mengikuti Kompilasi Hukum Islam: separuh menjadi hak pasangan yang
 * hidup lebih lama (Pasal 96), dan utang keluarga dibebankan pada harta bersama (Pasal 93).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Harta = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const JENIS_ASET = {
    rumah: "Rumah / bangunan",
    tanah: "Tanah",
    kendaraan: "Kendaraan",
    emas: "Emas / perhiasan",
    tabungan: "Tabungan / uang tunai",
    investasi: "Investasi / saham",
    usaha: "Usaha",
    piutang: "Piutang",
    lainnya: "Lainnya",
  };
  const KEPEMILIKAN = {
    pribadi: "Milik pewaris sendiri",
    bersama: "Harta bersama (gono-gini)",
  };
  const MAKS_ASET = 50;
  const MAKS_NAMA = 60;
  const PERSEN_BAWAAN = 50;

  const punya = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");

  // Menerima angka atau teks berformat ("1.500.000"); selain itu dianggap 0
  function angka(nilai) {
    const n = typeof nilai === "number" ? nilai : Number(String(nilai ?? "").replace(/\D/g, ""));
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  }

  function normalisasiPersen(nilai) {
    if (nilai === undefined || nilai === null || nilai === "") return PERSEN_BAWAAN;
    const n = Number(nilai);
    return Number.isInteger(n) && n >= 0 && n <= 100 ? n : PERSEN_BAWAAN;
  }

  // Menyaring data dari luar (link bagikan, localStorage)
  function normalisasiAset(input) {
    return (Array.isArray(input) ? input : [])
      .filter((a) => a && typeof a === "object" && angka(a.nilai) > 0)
      .slice(0, MAKS_ASET)
      .map((a) => ({
        jenis: typeof a.jenis === "string" && punya(JENIS_ASET, a.jenis) ? a.jenis : "lainnya",
        nama: typeof a.nama === "string" ? a.nama.trim().slice(0, MAKS_NAMA) : "",
        nilai: angka(a.nilai),
        milik: a.milik === "bersama" ? "bersama" : "pribadi",
      }));
  }

  function jumlahAset(aset) {
    const jumlah = (daftar) => daftar.reduce((t, a) => t + a.nilai, 0);
    return { total: jumlah(aset), bersama: jumlah(aset.filter((a) => a.milik === "bersama")) };
  }

  /*
   * heirs dipakai untuk memastikan ada pasangan yang berhak atas harta bersama.
   * Mengembalikan { error, kode } bila data belum sah.
   */
  function hitung(data, heirs = []) {
    const total = angka(data.total);
    const bersama = angka(data.bersama);
    const utangBersama = bersama ? angka(data.utangBersama) : 0;
    const persenPasangan = normalisasiPersen(data.persenPasangan);
    const tajhiz = angka(data.tajhiz);
    const utang = angka(data.utang);
    const wasiat = angka(data.wasiat);
    const gagal = (kode, error) => ({ kode, error });

    if (total <= 0) return gagal("total", "Silakan masukkan total harta yang valid");
    if (bersama > total) return gagal("bersama", "Harta bersama tidak boleh melebihi total harta");

    const jumlah = (type) => heirs.find((h) => h.type === type)?.count || 0;
    const pasangan = jumlah("suami") ? "Suami" : jumlah("istri") ? "Istri" : null;
    if (bersama) {
      if (!pasangan)
        return gagal(
          "pasangan",
          "Harta bersama memerlukan suami atau istri di daftar ahli waris. Jika pasangan sudah wafat atau bercerai, kosongkan harta bersama dan masukkan hanya bagian milik pewaris."
        );
      if (jumlah("istri") > 1)
        return gagal(
          "pasangan",
          "Harta bersama dengan tiap istri terpisah, jadi belum bisa dihitung otomatis. Kosongkan harta bersama dan masukkan hanya bagian milik pewaris."
        );
      if (utangBersama > bersama)
        return gagal(
          "utangBersama",
          "Utang bersama melebihi harta bersama. Masukkan kelebihan yang menjadi tanggungan pewaris di kolom utang pewaris."
        );
    }

    const bersamaBersih = bersama - utangBersama;
    // BigInt menjaga ketelitian untuk nilai yang sangat besar; pembulatan rupiah ganjil untuk pasangan
    const bagianPasangan = Number((BigInt(bersamaBersih) * BigInt(persenPasangan) + 50n) / 100n);
    const peninggalan = total - utangBersama - bagianPasangan;
    const setelahUtang = peninggalan - tajhiz - utang;
    if (setelahUtang < 0)
      return gagal("utang", `Biaya pengurusan jenazah dan utang melebihi harta pewaris (${rupiah(peninggalan)})`);

    const maksWasiat = Math.floor(setelahUtang / 3);
    if (wasiat > maksWasiat)
      return gagal("wasiat", `Wasiat maksimal 1/3 harta setelah utang (${rupiah(maksWasiat)})`);

    const dibagi = setelahUtang - wasiat;
    if (dibagi <= 0) return gagal("habis", "Tidak ada harta yang tersisa untuk dibagi setelah biaya jenazah dan utang");

    return {
      total,
      bersama,
      utangBersama,
      persenPasangan,
      pasangan: bersama ? pasangan : null,
      bagianPasangan,
      peninggalan,
      tajhiz,
      utang,
      maksWasiat,
      wasiat,
      dibagi,
    };
  }

  // Baris ringkasan untuk layar, cetak, Excel, dan PDF: [keterangan, nominal, jenis]
  function ringkasan(h) {
    const baris = [["Total harta", h.total, "awal"]];
    const kurang = (label, nilai) => nilai > 0 && baris.push([label, nilai, "kurang"]);
    if (h.bersama) {
      kurang("Utang bersama", h.utangBersama);
      kurang(`Hak ${h.pasangan.toLowerCase()} atas harta bersama (${h.persenPasangan}%)`, h.bagianPasangan);
      baris.push(["Harta milik pewaris", h.peninggalan, "jumlah"]);
    }
    kurang("Biaya pengurusan jenazah", h.tajhiz);
    kurang("Utang pewaris", h.utang);
    kurang("Wasiat", h.wasiat);
    baris.push(["Harta yang dibagi kepada ahli waris", h.dibagi, "jumlah"]);
    return baris;
  }

  return {
    JENIS_ASET,
    KEPEMILIKAN,
    MAKS_ASET,
    MAKS_NAMA,
    PERSEN_BAWAAN,
    angka,
    normalisasiPersen,
    normalisasiAset,
    jumlahAset,
    hitung,
    ringkasan,
  };
});
