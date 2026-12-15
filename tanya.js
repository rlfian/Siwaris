/*
 * Urutan pertanyaan untuk tanya jawab bertahap. Tidak menyentuh DOM, sehingga bisa diuji lewat Node.
 * Kerabat hanya dilewati bila pasti terhalang DAN tidak memengaruhi bagian orang lain
 * di keempat mazhab (dibuktikan di tests/tanya.test.js).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Tanya = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const yaTidak = (id, label, bantuan) => ({ id, label, bantuan, jenis: "ya-tidak" });
  const jumlah = (id, label, bantuan, maks = 99) => ({ id, label, bantuan, jenis: "jumlah", maks });
  const uang = (id, label, bantuan) => ({ id, label, bantuan, jenis: "uang" });

  /*
   * j = jawaban yang masih berlaku sampai langkah sebelumnya.
   * opsi.adaAset = total harta sudah berasal dari rincian aset di form.
   */
  const LANGKAH = [
    {
      id: "pewaris",
      judul: "Siapa yang meninggal?",
      isi: () => [
        {
          id: "kelamin",
          label: "Pewaris adalah",
          jenis: "pilihan",
          pilihan: [["laki", "Laki-laki"], ["perempuan", "Perempuan"]],
        },
      ],
    },
    {
      id: "pasangan",
      judul: "Pasangan",
      isi: (j) =>
        j.kelamin === "laki"
          ? [jumlah("istri", "Berapa istri yang masih hidup?", "Tidak termasuk yang sudah bercerai. Isi 0 jika tidak ada.", 4)]
          : [yaTidak("suami", "Apakah suaminya masih hidup?", "Pilih Tidak jika sudah bercerai atau belum menikah.")],
    },
    {
      id: "anak",
      judul: "Anak kandung",
      isi: () => [
        jumlah("anak-laki", "Anak laki-laki yang masih hidup"),
        jumlah("anak-perempuan", "Anak perempuan yang masih hidup"),
      ],
    },
    {
      id: "cucu",
      judul: "Cucu dari anak laki-laki",
      keterangan: "Hanya cucu yang ayahnya (anak laki-laki pewaris) sudah wafat. Cucu dari anak perempuan tidak dihitung di sini.",
      isi: (j) =>
        j["anak-laki"]
          ? []
          : [
              jumlah("cucu-laki", "Cucu laki-laki yang masih hidup"),
              jumlah("cucu-perempuan", "Cucu perempuan yang masih hidup"),
            ],
    },
    {
      id: "orang-tua",
      judul: "Orang tua pewaris",
      isi: () => [yaTidak("ayah", "Apakah ayahnya masih hidup?"), yaTidak("ibu", "Apakah ibunya masih hidup?")],
    },
    {
      id: "kakek-nenek",
      judul: "Kakek dan nenek pewaris",
      isi: (j) => [
        ...(j.ayah ? [] : [yaTidak("kakek", "Apakah kakek (ayah dari ayah) masih hidup?")]),
        ...(j.ibu
          ? []
          : [
              yaTidak("nenek-ibu", "Apakah nenek dari pihak ibu (ibu dari ibu) masih hidup?"),
              yaTidak("nenek-ayah", "Apakah nenek dari pihak ayah (ibu dari ayah) masih hidup?"),
            ]),
      ],
    },
    {
      id: "saudara",
      judul: "Saudara pewaris",
      keterangan: "Isi semua saudara yang masih hidup, karena jumlahnya bisa memengaruhi bagian orang lain. Isi 0 jika tidak ada.",
      isi: (j) => {
        const keturunanLaki = j["anak-laki"] || j["cucu-laki"];
        const keturunan = keturunanLaki || j["anak-perempuan"] || j["cucu-perempuan"];
        // Walaupun terhalang ayah, dua saudara atau lebih mengurangi bagian ibu
        const mengurangiIbu = j.ibu && !keturunan;
        const kandungSeayah = !keturunanLaki && (!j.ayah || mengurangiIbu);
        const seibu = !keturunan && (!j.ayah || mengurangiIbu);
        return [
          ...(kandungSeayah
            ? [
                jumlah("saudara-laki-kandung", "Saudara laki-laki kandung", "Seayah dan seibu dengan pewaris"),
                jumlah("saudara-perempuan-kandung", "Saudara perempuan kandung", "Seayah dan seibu dengan pewaris"),
                jumlah("saudara-laki-seayah", "Saudara laki-laki seayah", "Ayah sama, ibu berbeda"),
                jumlah("saudara-perempuan-seayah", "Saudara perempuan seayah", "Ayah sama, ibu berbeda"),
              ]
            : []),
          ...(seibu ? [jumlah("saudara-seibu", "Saudara seibu (laki-laki dan perempuan)", "Ibu sama, ayah berbeda")] : []),
        ];
      },
    },
    {
      id: "harta",
      judul: "Harta",
      isi: (j, opsi) => {
        if (opsi.adaAset) return [];
        const satuPasangan = j.suami || j.istri === 1;
        return [
          uang(
            "total",
            "Berapa total hartanya?",
            satuPasangan
              ? "Semua harta milik pewaris, termasuk seluruh harta bersama dengan pasangan."
              : "Hanya harta milik pewaris sendiri."
          ),
          ...(satuPasangan
            ? [
                uang(
                  "bersama",
                  "Dari total itu, berapa yang termasuk harta bersama (gono-gini)?",
                  "Harta yang diperoleh selama menikah, atas nama siapa pun. Tidak termasuk warisan, hibah, dan harta sebelum menikah. Kosongkan jika tidak ada."
                ),
              ]
            : []),
        ];
      },
    },
    {
      id: "potongan",
      judul: "Biaya, utang, dan wasiat",
      keterangan: "Kosongkan yang tidak ada.",
      isi: (j, opsi) => [
        ...(j.bersama || opsi.adaAsetBersama
          ? [uang("utangBersama", "Utang bersama suami istri", "Misalnya sisa KPR atau cicilan keluarga. Dikurangkan dari harta bersama.")]
          : []),
        uang("tajhiz", "Biaya pengurusan jenazah"),
        uang("utang", "Utang pribadi pewaris"),
        uang("wasiat", "Wasiat", "Untuk selain ahli waris, maksimal 1/3 harta setelah utang."),
      ],
    },
    {
      id: "mazhab",
      judul: "Mazhab yang dipakai",
      keterangan: "Perbandingan keempat mazhab tetap ditampilkan di hasil.",
      isi: () => [
        {
          id: "mazhab",
          label: "Hitung menurut mazhab",
          jenis: "pilihan",
          bawaan: "syafii",
          pilihan: [["syafii", "Syafi'i"], ["hanafi", "Hanafi"], ["maliki", "Maliki"], ["hanbali", "Hanbali"]],
        },
      ],
    },
  ];

  const BUKAN_AHLI_WARIS = ["kelamin", "total", "bersama", "utangBersama", "tajhiz", "utang", "wasiat", "mazhab"];

  /*
   * Menelusuri langkah dari awal dan membuang jawaban dari pertanyaan yang sudah tidak berlaku,
   * misalnya jumlah cucu yang diisi sebelum pengguna kembali dan menambah anak laki-laki.
   */
  function susun(jawaban, opsi = {}) {
    const berlaku = {};
    const langkah = [];
    LANGKAH.forEach((l) => {
      const pertanyaan = l.isi(berlaku, opsi);
      if (!pertanyaan.length) return;
      langkah.push({ id: l.id, judul: l.judul, keterangan: l.keterangan, pertanyaan });
      pertanyaan.forEach((p) => {
        const nilai = jawaban[p.id] ?? p.bawaan;
        if (nilai !== undefined) berlaku[p.id] = nilai;
      });
    });
    const heirs = Object.entries(berlaku)
      .filter(([id, nilai]) => !BUKAN_AHLI_WARIS.includes(id) && nilai)
      .map(([type, nilai]) => ({ type, count: nilai === true ? 1 : nilai }));
    return { langkah, jawaban: berlaku, heirs };
  }

  // Pesan kesalahan untuk satu langkah, atau null bila sudah lengkap
  function periksa(langkah, jawaban) {
    for (const p of langkah.pertanyaan) {
      const nilai = jawaban[p.id];
      if ((p.jenis === "ya-tidak" || p.jenis === "pilihan") && nilai === undefined)
        return { id: p.id, pesan: "Pilih salah satu jawaban dulu" };
      if (p.jenis === "jumlah" && nilai !== undefined && !(Number.isInteger(nilai) && nilai >= 0 && nilai <= p.maks))
        return { id: p.id, pesan: `Isi dengan angka 0 sampai ${p.maks}` };
    }
    return null;
  }

  return { susun, periksa };
});
