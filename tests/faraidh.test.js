// Jalankan dari folder proyek: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const Faraidh = require("../faraidh.js");

const daftar = (o) => Object.entries(o).map(([type, count]) => ({ type, count }));
const SEMUA = Object.keys(Faraidh.MAZHAB);
const SLK = "saudara-laki-kandung", SPK = "saudara-perempuan-kandung";
const SLA = "saudara-laki-seayah", SPA = "saudara-perempuan-seayah", SB = "saudara-seibu";
const AL = "anak-laki", AP = "anak-perempuan", CL = "cucu-laki", CP = "cucu-perempuan";
const NI = "nenek-ibu", NA = "nenek-ayah";

function cek(nama, heirs, harapan, mazhab = SEMUA) {
  test(`${nama} [${mazhab.join(", ")}]`, () => {
    for (const m of mazhab) {
      const r = Faraidh.hitung(daftar(heirs), m);
      assert.deepEqual(Object.fromEntries(r.baris.map((b) => [b.type, b.pecahan])), harapan, m);
    }
  });
}

// ===== Disepakati keempat mazhab =====
cek("ayah saja", { ayah: 1 }, { ayah: "1" });
cek("ayah + ibu", { ayah: 1, ibu: 1 }, { ayah: "2/3", ibu: "1/3" });
cek("istri + ayah", { istri: 1, ayah: 1 }, { istri: "1/4", ayah: "3/4" });
cek("anak pr + ayah", { [AP]: 1, ayah: 1 }, { [AP]: "1/2", ayah: "1/2" });
cek("istri + anak pr + saudara", { istri: 1, [AP]: 1, [SLK]: 1 }, { istri: "1/8", [AP]: "1/2", [SLK]: "3/8" });
cek("anak pr + cucu lk", { [AP]: 1, [CL]: 1 }, { [AP]: "1/2", [CL]: "1/2" });
cek("istri + kakek", { istri: 1, kakek: 1 }, { istri: "1/4", kakek: "3/4" });
cek("nenek + anak lk", { [NI]: 1, [AL]: 1 }, { [NI]: "1/6", [AL]: "5/6" });
cek("dua nenek berbagi 1/6", { [NI]: 1, [NA]: 1, [AL]: 1 }, { [NI]: "1/12", [NA]: "1/12", [AL]: "5/6" });
cek("istri + 2 anak lk + anak pr", { istri: 1, [AL]: 2, [AP]: 1 }, { istri: "1/8", [AL]: "7/10", [AP]: "7/40" });
cek("suami + ibu + anak lk", { suami: 1, ibu: 1, [AL]: 1 }, { suami: "1/4", ibu: "1/6", [AL]: "7/12" });
cek("umariyyatain suami", { suami: 1, ayah: 1, ibu: 1 }, { suami: "1/2", ayah: "1/3", ibu: "1/6" });
cek("umariyyatain istri", { istri: 1, ayah: 1, ibu: 1 }, { istri: "1/4", ayah: "1/2", ibu: "1/4" });
cek("bukan umariyyatain bila yang ada kakek", { suami: 1, kakek: 1, ibu: 1 }, { suami: "1/2", kakek: "1/6", ibu: "1/3" });
cek("saudara yang terhalang tetap mengurangi bagian ibu", { ayah: 1, ibu: 1, [SLK]: 2 }, { ayah: "5/6", ibu: "1/6", [SLK]: "0" });
cek("anak pr + cucu pr + saudari (hadis Ibnu Mas'ud)", { [AP]: 1, [CP]: 1, [SPK]: 1 }, { [AP]: "1/2", [CP]: "1/6", [SPK]: "1/3" });
cek("2 anak pr menghalangi cucu pr", { [AP]: 2, [CP]: 1, ayah: 1 }, { [AP]: "2/3", [CP]: "0", ayah: "1/3" });
cek("cucu lk menolong cucu pr", { [AP]: 2, [CP]: 1, [CL]: 1 }, { [AP]: "2/3", [CP]: "1/9", [CL]: "2/9" });
cek("saudari kandung + saudari seayah (radd)", { [SPK]: 1, [SPA]: 1 }, { [SPK]: "3/4", [SPA]: "1/4" });
cek("saudari kandung + saudara-saudari seayah", { [SPK]: 1, [SLA]: 1, [SPA]: 1 }, { [SPK]: "1/2", [SLA]: "1/3", [SPA]: "1/6" });
cek("saudari ma'al ghair menghalangi saudara seayah", { [AP]: 1, [SPK]: 1, [SLA]: 1 }, { [AP]: "1/2", [SPK]: "1/2", [SLA]: "0" });
cek("'aul ke 7", { suami: 1, [SPK]: 2 }, { suami: "3/7", [SPK]: "4/7" });
cek("'aul ke 8 (mubahalah)", { suami: 1, ibu: 1, [SPK]: 1 }, { suami: "3/8", ibu: "1/4", [SPK]: "3/8" });
cek("'aul ke 10 (syuraihiyyah)", { suami: 1, ibu: 1, [SB]: 2, [SPK]: 2 }, { suami: "3/10", ibu: "1/10", [SB]: "1/5", [SPK]: "2/5" });
cek("'aul ke 17", { istri: 3, [NI]: 1, [NA]: 1, [SB]: 4, [SPK]: 8 }, { istri: "3/17", [NI]: "1/17", [NA]: "1/17", [SB]: "4/17", [SPK]: "8/17" });
cek("'aul ke 27 (minbariyyah)", { istri: 1, ayah: 1, ibu: 1, [AP]: 2 }, { istri: "1/9", ayah: "4/27", ibu: "4/27", [AP]: "16/27" });
cek("cucu lk tidak kebagian sisa", { suami: 1, ayah: 1, ibu: 1, [AP]: 2, [CL]: 1 }, { suami: "1/5", ayah: "2/15", ibu: "2/15", [AP]: "8/15", [CL]: "0" });
cek("radd tanpa pasangan", { ibu: 1, [AP]: 1 }, { ibu: "1/4", [AP]: "3/4" });
cek("radd dengan istri", { istri: 1, ibu: 1, [AP]: 1 }, { istri: "1/8", ibu: "7/32", [AP]: "21/32" });
cek("kakek + anak lk: saudara terhalang", { kakek: 1, [AL]: 1, [SLK]: 1 }, { kakek: "1/6", [AL]: "5/6", [SLK]: "0" });

// ===== Berbeda antar mazhab =====
const HANAFI = ["hanafi"];
const BERBAGI = ["maliki", "syafii", "hanbali"];
cek("kakek + saudara", { kakek: 1, [SLK]: 1 }, { kakek: "1", [SLK]: "0" }, HANAFI);
cek("kakek + saudara", { kakek: 1, [SLK]: 1 }, { kakek: "1/2", [SLK]: "1/2" }, BERBAGI);
cek("kakek + saudari", { kakek: 1, [SPK]: 1 }, { kakek: "2/3", [SPK]: "1/3" }, BERBAGI);
cek("kakek + 3 saudara: 1/3 harta", { kakek: 1, [SLK]: 3 }, { kakek: "1/3", [SLK]: "2/3" }, BERBAGI);
cek("anak pr + kakek + saudari", { [AP]: 1, kakek: 1, [SPK]: 1 }, { [AP]: "1/2", kakek: "1/3", [SPK]: "1/6" }, BERBAGI);
cek("ibu + kakek + 5 saudara: 1/3 sisa", { ibu: 1, kakek: 1, [SLK]: 5 }, { ibu: "1/6", kakek: "5/18", [SLK]: "5/9" }, BERBAGI);
cek("suami + ibu + kakek + saudara: sisa tinggal 1/6", { suami: 1, ibu: 1, kakek: 1, [SLK]: 1 }, { suami: "1/2", ibu: "1/3", kakek: "1/6", [SLK]: "0" }, BERBAGI);
cek("kakek + saudara dengan 'aul ke 15", { [AP]: 2, suami: 1, ibu: 1, kakek: 1, [SLK]: 1 }, { [AP]: "8/15", suami: "1/5", ibu: "2/15", kakek: "2/15", [SLK]: "0" }, BERBAGI);
cek("kharqa'", { ibu: 1, kakek: 1, [SPK]: 1 }, { ibu: "1/3", kakek: "4/9", [SPK]: "2/9" }, BERBAGI);
cek("kharqa'", { ibu: 1, kakek: 1, [SPK]: 1 }, { ibu: "1/3", kakek: "2/3", [SPK]: "0" }, HANAFI);
cek("akdariyyah", { suami: 1, ibu: 1, kakek: 1, [SPK]: 1 }, { suami: "1/3", ibu: "2/9", kakek: "8/27", [SPK]: "4/27" }, BERBAGI);
cek("akdariyyah", { suami: 1, ibu: 1, kakek: 1, [SPK]: 1 }, { suami: "1/2", ibu: "1/3", kakek: "1/6", [SPK]: "0" }, HANAFI);
cek("mu'addah", { kakek: 1, [SLK]: 1, [SLA]: 1 }, { kakek: "1/3", [SLK]: "2/3", [SLA]: "0" }, BERBAGI);
cek("'asyriyyah Zaid", { kakek: 1, [SPK]: 1, [SLA]: 1 }, { kakek: "2/5", [SPK]: "1/2", [SLA]: "1/10" }, BERBAGI);
cek("'isyriniyyah Zaid", { kakek: 1, [SPK]: 1, [SPA]: 2 }, { kakek: "2/5", [SPK]: "1/2", [SPA]: "1/10" }, BERBAGI);
cek("mukhtasharah Zaid", { ibu: 1, kakek: 1, [SPK]: 1, [SLA]: 1, [SPA]: 1 }, { ibu: "1/6", kakek: "5/18", [SPK]: "1/2", [SLA]: "1/27", [SPA]: "1/54" }, BERBAGI);

const MUSYTARAKAH = { suami: 1, ibu: 1, [SB]: 2, [SLK]: 1 };
cek("musytarakah", MUSYTARAKAH, { suami: "1/2", ibu: "1/6", [SB]: "2/9", [SLK]: "1/9" }, ["maliki", "syafii"]);
cek("musytarakah", MUSYTARAKAH, { suami: "1/2", ibu: "1/6", [SB]: "1/3", [SLK]: "0" }, ["hanafi", "hanbali"]);

const MALIKIYYAH = { suami: 1, ibu: 1, kakek: 1, [SB]: 2, [SLA]: 1 };
cek("malikiyyah", MALIKIYYAH, { suami: "1/2", ibu: "1/6", kakek: "1/3", [SB]: "0", [SLA]: "0" }, ["maliki", "hanafi"]);
cek("malikiyyah", MALIKIYYAH, { suami: "1/2", ibu: "1/6", kakek: "1/6", [SB]: "0", [SLA]: "1/6" }, ["syafii", "hanbali"]);

cek("ayah + nenek pihak ayah", { ayah: 1, [NA]: 1 }, { ayah: "1", [NA]: "0" }, ["hanafi", "maliki", "syafii"]);
cek("ayah + nenek pihak ayah", { ayah: 1, [NA]: 1 }, { ayah: "5/6", [NA]: "1/6" }, ["hanbali"]);

// ===== Nominal dan data masukan =====
test("istri saja: sisa 3/4 tidak punya penerima", () => {
  const r = Faraidh.bagikan(1000, daftar({ istri: 1 }), "syafii");
  assert.equal(r.baris[0].nominal, 250);
  assert.equal(r.nominalSisa, 750);
});

test("data dari luar disaring", () => {
  const r = Faraidh.normalisasiAhliWaris([
    { type: "istri", count: "<img src=x onerror=alert(1)>" },
    { type: "__proto__", count: 1 },
    { type: "constructor", count: 1 },
    { type: "ayah", count: -1 },
    { type: "ibu", count: 1.5 },
    null,
    { type: "nenek", count: 1 },
    { type: AL, count: "2" },
  ]);
  assert.deepEqual(r, { heirs: daftar({ [NI]: 1, [AL]: 2 }), dariVersiLama: true });
  assert.deepEqual(Faraidh.normalisasiAhliWaris("bukan array").heirs, []);
  assert.equal(Faraidh.normalisasiMazhab("toString"), "syafii");
});

test("susunan yang tidak sah ditolak", () => {
  for (const h of [{ suami: 1, istri: 1 }, { istri: 5 }, { ayah: 2 }, { suami: 2 }, {}])
    assert.ok(Faraidh.periksa(daftar(h)), JSON.stringify(h));
  assert.equal(Faraidh.periksa(daftar({ istri: 4, [AL]: 1 })), null);
});

test("semua kombinasi: total tepat, tidak ada nilai negatif, mazhab hanya berbeda di kasus khilaf", () => {
  const HARTA = 1000003;
  const pilihan = Object.entries({
    [AL]: [0, 1], [AP]: [0, 1, 2], [CL]: [0, 1], [CP]: [0, 1, 2],
    ayah: [0, 1], ibu: [0, 1], kakek: [0, 1], [NI]: [0, 1], [NA]: [0, 1],
    [SLK]: [0, 1], [SPK]: [0, 1, 2], [SLA]: [0, 1], [SPA]: [0, 1, 2], [SB]: [0, 1, 2],
  });
  let jumlah = 0;

  const periksaSatu = (h) => {
    const d = daftar(h);
    if (!d.length) return;
    jumlah++;
    const hasil = SEMUA.map((m) => {
      const r = Faraidh.bagikan(HARTA, d, m);
      let rupiah = r.nominalSisa;
      let bagian = r.sisa.n / r.sisa.d;
      for (const b of r.baris) {
        if (!(b.bagian.n >= 0 && b.nominal >= 0 && b.alasan && b.label)) assert.fail(`${m} ${JSON.stringify(h)} ${JSON.stringify(b)}`);
        rupiah += b.nominal;
        bagian += b.bagian.n / b.bagian.d;
      }
      if (rupiah !== HARTA || Math.abs(bagian - 1) > 1e-12) assert.fail(`${m} ${JSON.stringify(h)}: ${rupiah}, ${bagian}`);
      return r.baris.map((b) => b.pecahan).join();
    });
    const khilaf =
      (h.kakek && (h[SLK] || h[SPK] || h[SLA] || h[SPA])) ||
      (h.ayah && h[NA]) ||
      (h.suami && h[SB] >= 2 && h[SLK]);
    if (!khilaf && new Set(hasil).size > 1) assert.fail("berbeda tanpa khilaf: " + JSON.stringify(h));
  };
  const jalan = (i, h) => {
    if (i === pilihan.length) return periksaSatu(h);
    const [type, nilai] = pilihan[i];
    for (const v of nilai) jalan(i + 1, v ? { ...h, [type]: v } : h);
  };
  [{}, { suami: 1 }, { istri: 1 }].forEach((awal) => jalan(0, awal));
  assert.ok(jumlah > 300000, String(jumlah));
});
