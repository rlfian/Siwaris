const test = require("node:test");
const assert = require("node:assert/strict");
const Harta = require("../harta.js");

const ISTRI = [{ type: "istri", count: 1 }];
const SUAMI = [{ type: "suami", count: 1 }];
const ANAK = [{ type: "anak-laki", count: 1 }];

test("tanpa harta bersama: sama dengan rumus lama", () => {
  const h = Harta.hitung({ total: 120e6, tajhiz: 5e6, utang: 10e6, wasiat: 15e6 }, ANAK);
  assert.equal(h.peninggalan, 120e6);
  assert.equal(h.dibagi, 90e6);
  assert.equal(h.bagianPasangan, 0);
});

test("harta bersama dibagi dua setelah utang bersama", () => {
  // 600 jt: 400 jt bersama (utang 100 jt), 200 jt bawaan
  const h = Harta.hitung({ total: 600e6, bersama: 400e6, utangBersama: 100e6, tajhiz: 10e6, utang: 40e6, wasiat: 50e6 }, ISTRI);
  assert.equal(h.bagianPasangan, 150e6);
  assert.equal(h.peninggalan, 350e6);
  assert.equal(h.maksWasiat, 100e6);
  assert.equal(h.dibagi, 250e6);
  assert.equal(h.pasangan, "Istri");
});

test("persentase pasangan bisa diubah, termasuk 0", () => {
  assert.equal(Harta.hitung({ total: 100, bersama: 100, persenPasangan: 60 }, SUAMI).bagianPasangan, 60);
  assert.equal(Harta.hitung({ total: 100, bersama: 100, persenPasangan: 0 }, SUAMI).dibagi, 100);
  assert.equal(Harta.hitung({ total: 100, bersama: 100, persenPasangan: "abc" }, SUAMI).persenPasangan, 50);
});

test("tidak ada rupiah yang hilang", () => {
  for (const bersama of [1, 3, 999, 1000001, 9007199254740991])
    for (const persenPasangan of [1, 33, 50, 99]) {
      const h = Harta.hitung({ total: bersama, bersama, persenPasangan }, ISTRI);
      if (!h.error) assert.equal(h.bagianPasangan + h.dibagi, bersama);
    }
});

test("data yang tidak sah ditolak dengan sebab yang tepat", () => {
  const kode = (d, w = ISTRI) => Harta.hitung(d, w).kode;
  assert.equal(kode({}), "total");
  assert.equal(kode({ total: 100, bersama: 101 }), "bersama");
  assert.equal(kode({ total: 100, bersama: 50 }, ANAK), "pasangan");
  assert.equal(kode({ total: 100, bersama: 50 }, [{ type: "istri", count: 2 }]), "pasangan");
  assert.equal(kode({ total: 100, bersama: 50, utangBersama: 51 }), "utangBersama");
  assert.equal(kode({ total: 100, bersama: 100, utang: 51 }), "utang");
  assert.equal(kode({ total: 90, wasiat: 31 }), "wasiat");
  assert.equal(kode({ total: 90, utang: 90 }), "habis");
  assert.equal(kode({ total: 90, wasiat: 30 }), undefined);
});

test("utang bersama diabaikan bila tidak ada harta bersama", () => {
  assert.equal(Harta.hitung({ total: 100, utangBersama: 40 }, ISTRI).dibagi, 100);
});

test("rincian aset disaring dan dijumlahkan", () => {
  const aset = Harta.normalisasiAset([
    { jenis: "rumah", nama: " Rumah Bogor ", nilai: "500.000.000", milik: "bersama" },
    { jenis: "__proto__", nama: 5, nilai: 100, milik: "x" },
    { jenis: "emas", nilai: -5 },
    { jenis: "emas", nilai: 1e300 },
    null,
    "x",
  ]);
  assert.deepEqual(aset, [
    { jenis: "rumah", nama: "Rumah Bogor", nilai: 500e6, milik: "bersama" },
    { jenis: "lainnya", nama: "", nilai: 100, milik: "pribadi" },
  ]);
  assert.deepEqual(Harta.jumlahAset(aset), { total: 500000100, bersama: 500e6 });
  assert.deepEqual(Harta.normalisasiAset("bukan daftar"), []);
  assert.equal(Harta.normalisasiAset(Array(80).fill({ nilai: 1 })).length, Harta.MAKS_ASET);
});

test("ringkasan selalu berakhir di harta yang dibagi", () => {
  const h = Harta.hitung({ total: 600, bersama: 400, utangBersama: 100, tajhiz: 10, utang: 40, wasiat: 50 }, ISTRI);
  const baris = Harta.ringkasan(h);
  const kurang = baris.filter((b) => b[2] === "kurang").reduce((t, b) => t + b[1], 0);
  assert.equal(baris[0][1] - kurang, h.dibagi);
  assert.equal(baris.at(-1)[1], h.dibagi);
  assert.equal(Harta.ringkasan(Harta.hitung({ total: 5 }, ANAK)).length, 2);
});
