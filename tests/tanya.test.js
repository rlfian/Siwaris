const test = require("node:test");
const assert = require("node:assert/strict");
const Tanya = require("../tanya.js");
const Faraidh = require("../faraidh.js");

const idLangkah = (j, o) => Tanya.susun(j, o).langkah.map((l) => l.id);
const idPertanyaan = (j, o) => Tanya.susun(j, o).langkah.flatMap((l) => l.pertanyaan.map((p) => p.id));

test("kerabat yang dilewati tidak mengubah hasil siapa pun di keempat mazhab", () => {
  const pilihan = {
    "anak-laki": [0, 1], "anak-perempuan": [0, 1, 2], "cucu-laki": [0, 1], "cucu-perempuan": [0, 1],
    ayah: [false, true], ibu: [false, true], kakek: [false, true], "nenek-ibu": [false, true], "nenek-ayah": [false, true],
    "saudara-laki-kandung": [0, 1], "saudara-perempuan-kandung": [0, 1], "saudara-laki-seayah": [0, 1],
    "saudara-perempuan-seayah": [0, 1], "saudara-seibu": [0, 1, 2],
  };
  let kombinasi = [{}];
  for (const [id, nilai] of Object.entries(pilihan))
    kombinasi = kombinasi.flatMap((k) => nilai.map((n) => ({ ...k, [id]: n })));

  let dilewati = 0;
  for (const pasangan of [{ kelamin: "laki", istri: 0 }, { kelamin: "laki", istri: 1 }, { kelamin: "perempuan", suami: true }])
    for (const k of kombinasi) {
      const jawaban = { ...pasangan, ...k };
      const semua = Object.entries(jawaban)
        .filter(([id, n]) => id !== "kelamin" && n)
        .map(([type, n]) => ({ type, count: Number(n) }));
      const ditanya = Tanya.susun(jawaban).heirs;
      if (!semua.length || ditanya.length === semua.length) continue;
      dilewati++;
      for (const m of Object.keys(Faraidh.MAZHAB)) {
        const lengkap = Faraidh.hitung(semua, m).baris.filter((b) => b.pecahan !== "0");
        const ringkas = Faraidh.hitung(ditanya, m).baris.filter((b) => b.pecahan !== "0");
        const pecahan = (baris) => baris.map((b) => `${b.type}=${b.pecahan}`).sort().join();
        if (pecahan(lengkap) !== pecahan(ringkas))
          assert.fail(`${m} ${JSON.stringify(jawaban)}\n${pecahan(lengkap)}\n${pecahan(ringkas)}`);
      }
    }
  assert.ok(dilewati > 1000);
});

test("jawaban lama dibuang bila pertanyaannya tidak berlaku lagi", () => {
  const j = { kelamin: "laki", istri: 1, "anak-laki": 1, "cucu-laki": 3, suami: true, ayah: true, kakek: true, ibu: true, "saudara-seibu": 2 };
  assert.deepEqual(Tanya.susun(j).heirs, [
    { type: "istri", count: 1 },
    { type: "anak-laki", count: 1 },
    { type: "ayah", count: 1 },
    { type: "ibu", count: 1 },
  ]);
  assert.deepEqual(idLangkah(j), ["pewaris", "pasangan", "anak", "orang-tua", "harta", "potongan", "mazhab"]);
});

test("harta bersama hanya ditanyakan bila ada satu pasangan", () => {
  assert.ok(idPertanyaan({ kelamin: "perempuan", suami: true }).includes("bersama"));
  assert.ok(idPertanyaan({ kelamin: "laki", istri: 1 }).includes("bersama"));
  assert.ok(!idPertanyaan({ kelamin: "laki", istri: 2 }).includes("bersama"));
  assert.ok(!idPertanyaan({ kelamin: "perempuan", suami: false }).includes("bersama"));
  assert.ok(idPertanyaan({ kelamin: "laki", istri: 1, bersama: 5 }).includes("utangBersama"));
  assert.ok(!idPertanyaan({ kelamin: "laki", istri: 0, bersama: 5 }).includes("utangBersama"));
});

test("pertanyaan total harta dilewati bila rincian aset sudah diisi", () => {
  assert.ok(!idLangkah({ kelamin: "laki" }, { adaAset: true }).includes("harta"));
  assert.ok(idPertanyaan({ kelamin: "laki" }, { adaAset: true, adaAsetBersama: true }).includes("utangBersama"));
});

test("pemeriksaan jawaban", () => {
  const [pewaris, pasangan] = Tanya.susun({ kelamin: "laki" }).langkah;
  assert.equal(Tanya.periksa(pewaris, {}).id, "kelamin");
  assert.equal(Tanya.periksa(pewaris, { kelamin: "laki" }), null);
  assert.equal(Tanya.periksa(pasangan, { istri: 5 }).id, "istri");
  assert.equal(Tanya.periksa(pasangan, {}), null);
});
