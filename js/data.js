/* =========================================================
   DATA CONTOH (DUMMY) — hanya untuk prototipe tampilan.
   Koordinat, batas wilayah, nama usaha dan seluruh angka
   dibangkitkan secara acak (seeded) dan BUKAN data aktual.
   Nanti diganti dengan data dari API/database.
   ========================================================= */
window.OCOP = window.OCOP || {};

(function (O) {
  // Pembangkit acak deterministik agar tampilan konsisten setiap dibuka
  let seed = 20261221;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const gauss = () => { let u = 0; while (!u) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const weighted = (obj) => {
    const keys = Object.keys(obj);
    let r = rnd() * keys.reduce((s, k) => s + obj[k], 0);
    for (const k of keys) { r -= obj[k]; if (r <= 0) return k; }
    return keys[0];
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function inPoly(lat, lng, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [yi, xi] = poly[i], [yj, xj] = poly[j];
      if ((yi > lat) !== (yj > lat) && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  // ---------- Wilayah (batas ilustratif, bukan batas resmi) ----------
  const KECAMATAN = [
    {
      id: 'purwaharja', nama: 'Purwaharja', warna: '#3b82f6', target: 70,
      poly: [[-7.300, 108.490], [-7.300, 108.575], [-7.345, 108.582], [-7.350, 108.535], [-7.342, 108.488]],
      desa: [
        { nama: 'Purwaharja', lat: -7.325, lng: 108.535 }, { nama: 'Karangpanimbal', lat: -7.312, lng: 108.512 },
        { nama: 'Mekarharja', lat: -7.318, lng: 108.558 }, { nama: 'Raharja', lat: -7.334, lng: 108.505 },
      ],
    },
    {
      id: 'banjar', nama: 'Banjar', warna: '#10b981', target: 120,
      poly: [[-7.342, 108.488], [-7.350, 108.535], [-7.345, 108.582], [-7.378, 108.588], [-7.382, 108.500]],
      desa: [
        { nama: 'Banjar', lat: -7.364, lng: 108.540 }, { nama: 'Cibeureum', lat: -7.372, lng: 108.560 },
        { nama: 'Mekarsari', lat: -7.357, lng: 108.524 }, { nama: 'Situbatu', lat: -7.356, lng: 108.504 },
        { nama: 'Balokang', lat: -7.361, lng: 108.571 }, { nama: 'Neglasari', lat: -7.372, lng: 108.514 },
      ],
    },
    {
      id: 'pataruman', nama: 'Pataruman', warna: '#f59e0b', target: 95,
      poly: [[-7.382, 108.500], [-7.378, 108.588], [-7.432, 108.592], [-7.435, 108.505]],
      desa: [
        { nama: 'Pataruman', lat: -7.392, lng: 108.548 }, { nama: 'Binangun', lat: -7.404, lng: 108.523 },
        { nama: 'Hegarsari', lat: -7.396, lng: 108.572 }, { nama: 'Karyamukti', lat: -7.418, lng: 108.556 },
        { nama: 'Sinartanjung', lat: -7.420, lng: 108.528 }, { nama: 'Mulyasari', lat: -7.412, lng: 108.578 },
      ],
    },
    {
      id: 'langensari', nama: 'Langensari', warna: '#ef4444', target: 105,
      poly: [[-7.345, 108.582], [-7.330, 108.660], [-7.375, 108.690], [-7.430, 108.655], [-7.432, 108.592], [-7.378, 108.588]],
      desa: [
        { nama: 'Langensari', lat: -7.372, lng: 108.622 }, { nama: 'Muktisari', lat: -7.356, lng: 108.640 },
        { nama: 'Rejasari', lat: -7.392, lng: 108.610 }, { nama: 'Bojongkantong', lat: -7.405, lng: 108.640 },
        { nama: 'Kujangsari', lat: -7.383, lng: 108.661 }, { nama: 'Waringinsari', lat: -7.355, lng: 108.604 },
      ],
    },
  ];

  // ---------- Produk lokal ----------
  const PRODUK = [
    { id: 'sale', nama: 'Sale Pisang', kategori: 'Makanan', bahan: 'Pisang', hpp: 18000, harga: 28000, kemasan: 'Standing pouch', warna: '#f59e0b' },
    { id: 'rangginang', nama: 'Rangginang', kategori: 'Makanan', bahan: 'Beras ketan', hpp: 12000, harga: 20000, kemasan: 'Plastik + label', warna: '#a16207' },
    { id: 'opak', nama: 'Opak', kategori: 'Makanan', bahan: 'Ketan / singkong', hpp: 9000, harga: 15000, kemasan: 'Plastik', warna: '#d97706' },
    { id: 'galendo', nama: 'Galendo', kategori: 'Makanan', bahan: 'Kelapa', hpp: 14000, harga: 25000, kemasan: 'Kotak kertas', warna: '#65a30d' },
    { id: 'gula', nama: 'Gula Kelapa', kategori: 'Makanan', bahan: 'Nira kelapa', hpp: 13000, harga: 19000, kemasan: 'Daun / plastik', warna: '#92400e' },
    { id: 'keripik', nama: 'Keripik Singkong', kategori: 'Makanan', bahan: 'Singkong', hpp: 10000, harga: 17000, kemasan: 'Standing pouch', warna: '#eab308' },
    { id: 'kopi', nama: 'Kopi Bubuk', kategori: 'Minuman', bahan: 'Biji kopi', hpp: 45000, harga: 75000, kemasan: 'Pouch valve', warna: '#78350f' },
    { id: 'batik', nama: 'Batik Banjar', kategori: 'Fesyen', bahan: 'Kain mori', hpp: 120000, harga: 225000, kemasan: 'Box', warna: '#7c3aed' },
    { id: 'anyaman', nama: 'Anyaman Bambu', kategori: 'Kriya', bahan: 'Bambu', hpp: 25000, harga: 45000, kemasan: '-', warna: '#0d9488' },
    { id: 'kayu', nama: 'Kerajinan Kayu', kategori: 'Kriya', bahan: 'Kayu', hpp: 60000, harga: 110000, kemasan: '-', warna: '#be185d' },
  ];

  // Kecenderungan produk per kecamatan (agar hasil LQ bervariasi)
  const AFINITAS = {
    purwaharja: { rangginang: 6, opak: 5, anyaman: 4 },
    banjar: { batik: 6, kopi: 5, galendo: 3 },
    pataruman: { galendo: 5, kayu: 5, keripik: 3 },
    langensari: { sale: 8, gula: 5, keripik: 3 },
  };

  const PREFIX = ['UD', 'CV', 'KUB', 'Rumah Produksi', 'Dapur', 'Sentra', 'IKM'];
  const KATA = ['Sari', 'Mekar', 'Berkah', 'Jaya', 'Barokah', 'Mandiri', 'Lestari', 'Putri', 'Rasa', 'Makmur', 'Saluyu', 'Rahayu', 'Sinar', 'Wargi'];
  const DEPAN = ['Asep', 'Dede', 'Euis', 'Iis', 'Yayan', 'Neneng', 'Ujang', 'Rina', 'Tati', 'Ade', 'Cucu', 'Enok', 'Dadang', 'Lilis', 'Heni', 'Agus', 'Siti', 'Yanti', 'Wawan', 'Nining'];
  const BELAKANG = ['Suryana', 'Rahmat', 'Hidayat', 'Kurniasih', 'Saepudin', 'Nurhayati', 'Sumarna', 'Komara', 'Supriatna', 'Maryani'];

  // ---------- UMKM ----------
  const UMKM = [];
  let n = 1;
  for (const kec of KECAMATAN) {
    const w = {};
    PRODUK.forEach((p) => { w[p.id] = (AFINITAS[kec.id][p.id] || 1); });
    for (let i = 0; i < kec.target; i++) {
      const desa = pick(kec.desa);
      let lat, lng, tries = 0;
      do {
        lat = desa.lat + gauss() * 0.0065;
        lng = desa.lng + gauss() * 0.0065;
      } while (!inPoly(lat, lng, kec.poly) && ++tries < 30);
      if (tries >= 30) { lat = desa.lat; lng = desa.lng; }

      const pid = weighted(w);
      const produk = PRODUK.find((p) => p.id === pid);
      const kelas = weighted({ Mikro: 76, Kecil: 19, Menengah: 5 });
      const tk = kelas === 'Mikro' ? 1 + Math.floor(rnd() * 4) : kelas === 'Kecil' ? 5 + Math.floor(rnd() * 15) : 20 + Math.floor(rnd() * 40);
      const omzet = kelas === 'Mikro' ? 3 + rnd() * 20 : kelas === 'Kecil' ? 25 + rnd() * 100 : 150 + rnd() * 300;
      const tahunDaftar = +weighted({ 2019: 6, 2020: 8, 2021: 10, 2022: 13, 2023: 16, 2024: 18, 2025: 20, 2026: 22 });
      const nib = rnd() < 0.62;

      UMKM.push({
        id: 'UMKM-' + String(n).padStart(4, '0'),
        nama: `${pick(PREFIX)} ${pick(KATA)} ${pick(KATA)}`,
        pemilik: `${pick(DEPAN)} ${pick(BELAKANG)}`,
        nib: nib ? '91' + Math.floor(1e10 + rnd() * 8.9e10) : null,
        kecamatan: kec.id,
        desa: desa.nama,
        lat: +lat.toFixed(6),
        lng: +lng.toFixed(6),
        produk: produk.id,
        kategori: produk.kategori,
        kelas,
        tenagaKerja: tk,
        omzet: +omzet.toFixed(1), // juta rupiah / bulan
        kapasitas: Math.round((kelas === 'Mikro' ? 50 : kelas === 'Kecil' ? 400 : 2500) * (0.6 + rnd() * 0.8)), // unit / bulan
        tahunMulai: Math.min(tahunDaftar, 2000 + Math.floor(rnd() * 26)),
        tahunDaftar,
        aktif: rnd() < 0.93,
        pirt: rnd() < 0.45,
        halal: rnd() < 0.3,
        digital: rnd() < 0.48,
        pembiayaan: rnd() < 0.35,
        kelengkapan: 55 + Math.floor(rnd() * 46), // % kelengkapan data
      });
      n++;
    }
  }

  // ---------- ORAF (skor 1–5 per dimensi, ilustratif) ----------
  const DIMENSI_ORAF = ['Produk', 'Produksi', 'Pasar', 'Kelembagaan', 'Inovasi', 'Keberlanjutan'];
  const BASE_ORAF = { sale: 3.9, rangginang: 3.4, opak: 2.8, galendo: 3.1, gula: 3.2, keripik: 3.0, kopi: 3.6, batik: 3.8, anyaman: 2.6, kayu: null };
  const ORAF = {};
  PRODUK.forEach((p) => {
    const b = BASE_ORAF[p.id];
    ORAF[p.id] = b == null ? null : DIMENSI_ORAF.map(() => +clamp(b + gauss() * 0.45, 1, 5).toFixed(1));
  });

  // ---------- Rantai nilai (skor 0–100, ilustratif) ----------
  const RANTAI_NILAI = {
    sale: { dianalisis: true, skor: 72, bottleneck: 'Kemasan & sertifikasi' },
    rangginang: { dianalisis: true, skor: 58, bottleneck: 'Pasokan ketan & pemasaran' },
    batik: { dianalisis: true, skor: 66, bottleneck: 'Regenerasi perajin' },
    galendo: { dianalisis: true, skor: 49, bottleneck: 'Umur simpan produk' },
    gula: { dianalisis: true, skor: 55, bottleneck: 'Standar mutu' },
    kopi: { dianalisis: true, skor: 63, bottleneck: 'Pasokan biji lokal' },
    opak: { dianalisis: false, skor: 45 },
    keripik: { dianalisis: false, skor: 50 },
    anyaman: { dianalisis: false, skor: 40 },
    kayu: { dianalisis: false, skor: 38 },
  };

  // ---------- Fasilitas ekonomi (lokasi ilustratif) ----------
  const FASILITAS = [
    { nama: 'Pasar Banjar', jenis: 'pasar', lat: -7.3668, lng: 108.5372 },
    { nama: 'Pasar Langensari', jenis: 'pasar', lat: -7.3762, lng: 108.6178 },
    { nama: 'Pasar Pataruman', jenis: 'pasar', lat: -7.3942, lng: 108.5481 },
    { nama: 'Pasar Purwaharja', jenis: 'pasar', lat: -7.3262, lng: 108.5381 },
    { nama: 'Stasiun Banjar', jenis: 'distribusi', lat: -7.3701, lng: 108.5448 },
    { nama: 'Terminal Banjar', jenis: 'distribusi', lat: -7.3598, lng: 108.5521 },
    { nama: 'Gudang Logistik Langensari', jenis: 'distribusi', lat: -7.3881, lng: 108.6322 },
    { nama: 'Rumah Kemasan', jenis: 'fasilitas', lat: -7.3581, lng: 108.5302 },
    { nama: 'PLUT-KUMKM', jenis: 'fasilitas', lat: -7.3641, lng: 108.5462 },
    { nama: 'Galeri Produk Lokal', jenis: 'fasilitas', lat: -7.3712, lng: 108.5322 },
    { nama: 'Layanan KUR / Perbankan', jenis: 'fasilitas', lat: -7.3662, lng: 108.5412 },
  ];

  // Jalan utama (garis ilustratif)
  const JALAN = [
    { nama: 'Jalan arteri (ilustratif)', kelas: 'arteri', coords: [[-7.318, 108.490], [-7.345, 108.520], [-7.366, 108.540], [-7.372, 108.580], [-7.376, 108.620], [-7.380, 108.688]] },
    { nama: 'Jalan kolektor (ilustratif)', kelas: 'kolektor', coords: [[-7.302, 108.548], [-7.330, 108.540], [-7.366, 108.540], [-7.395, 108.548], [-7.432, 108.560]] },
    { nama: 'Jalan kolektor (ilustratif)', kelas: 'kolektor', coords: [[-7.376, 108.620], [-7.405, 108.640], [-7.430, 108.645]] },
    { nama: 'Jalan lokal (ilustratif)', kelas: 'lokal', coords: [[-7.356, 108.504], [-7.372, 108.514], [-7.404, 108.523], [-7.420, 108.528]] },
  ];

  // ---------- Intervensi program (ilustratif) ----------
  const INTERVENSI = [
    { nama: 'Pelatihan standar mutu & kemasan', produk: 'sale', opd: 'Dinas KUKMP', progres: 78, status: 'Berjalan' },
    { nama: 'Fasilitasi sertifikasi halal', produk: 'rangginang', opd: 'Dinas KUKMP', progres: 55, status: 'Berjalan' },
    { nama: 'Digital marketing & marketplace', produk: 'batik', opd: 'Diskominfo', progres: 92, status: 'Hampir selesai' },
    { nama: 'Bantuan alat produksi', produk: 'gula', opd: 'Disnaker', progres: 30, status: 'Berjalan' },
    { nama: 'Kurasi produk & galeri', produk: 'kopi', opd: 'Disparbud', progres: 100, status: 'Selesai' },
    { nama: 'Kajian umur simpan produk', produk: 'galendo', opd: 'Bappelitbangda', progres: 15, status: 'Persiapan' },
  ];

  O.data = { KECAMATAN, PRODUK, UMKM, DIMENSI_ORAF, ORAF, RANTAI_NILAI, FASILITAS, JALAN, INTERVENSI, REKOMENDASI_AI: 24 };
  O.util = { inPoly };
})(window.OCOP);
