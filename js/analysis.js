/* =========================================================
   Fungsi analisis di sisi klien (untuk prototipe).
   Pada versi produksi, perhitungan ini sebaiknya dipindah
   ke backend / layanan GIS.
   ========================================================= */
(function (O) {
  const D = O.data;
  const byId = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
  const KEC = byId(D.KECAMATAN);
  const PROD = byId(D.PRODUK);

  const fmt = {
    int: (v) => Math.round(v).toLocaleString('id-ID'),
    dec: (v, d = 2) => (+v).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d }),
    pct: (v, d = 0) => (v * 100).toLocaleString('id-ID', { maximumFractionDigits: d }) + '%',
    juta: (v) => 'Rp ' + (+v).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt',
  };

  function filter(list, f = {}) {
    return list.filter((u) =>
      (!f.kecamatan || u.kecamatan === f.kecamatan) &&
      (!f.desa || u.desa === f.desa) &&
      (!f.produk || u.produk === f.produk) &&
      (!f.kelas || u.kelas === f.kelas));
  }

  /* ---------- Location Quotient ----------
     LQ_ij = (e_ij / e_j) / (E_i / E)
     e_ij: UMKM produk i di kecamatan j, e_j: total UMKM kecamatan j
     E_i : UMKM produk i di Kota Banjar, E  : total UMKM Kota Banjar   */
  function lq(list) {
    const E = list.length;
    const Ei = {}, ej = {}, eij = {};
    list.forEach((u) => {
      Ei[u.produk] = (Ei[u.produk] || 0) + 1;
      ej[u.kecamatan] = (ej[u.kecamatan] || 0) + 1;
      const k = u.kecamatan + '|' + u.produk;
      eij[k] = (eij[k] || 0) + 1;
    });
    const out = {};
    D.KECAMATAN.forEach((k) => {
      out[k.id] = {};
      D.PRODUK.forEach((p) => {
        const e = eij[k.id + '|' + p.id] || 0;
        out[k.id][p.id] = ej[k.id] && Ei[p.id] ? (e / ej[k.id]) / (Ei[p.id] / E) : 0;
      });
    });
    return { lq: out, Ei, ej, eij, E };
  }

  /* ---------- Jarak & proyeksi sederhana ---------- */
  const R = 6371000;
  function distM(a, b) {
    const toR = Math.PI / 180;
    const x = (b.lng - a.lng) * toR * Math.cos(((a.lat + b.lat) / 2) * toR);
    const y = (b.lat - a.lat) * toR;
    return Math.sqrt(x * x + y * y) * R;
  }
  const LAT0 = -7.37;
  const mPerLat = 110574, mPerLng = 111320 * Math.cos(LAT0 * Math.PI / 180);
  const toXY = (p) => ({ x: p.lng * mPerLng, y: p.lat * mPerLat });
  const toLL = (x, y) => [y / mPerLat, x / mPerLng];

  /* ---------- DBSCAN (klaster kedekatan spasial) ---------- */
  function dbscan(points, epsM = 450, minPts = 6) {
    const labels = new Array(points.length).fill(undefined);
    const neighbors = (i) => {
      const r = [];
      for (let j = 0; j < points.length; j++) if (distM(points[i], points[j]) <= epsM) r.push(j);
      return r;
    };
    let c = 0;
    for (let i = 0; i < points.length; i++) {
      if (labels[i] !== undefined) continue;
      const nb = neighbors(i);
      if (nb.length < minPts) { labels[i] = -1; continue; }
      labels[i] = c;
      const queue = nb.filter((j) => j !== i);
      while (queue.length) {
        const j = queue.shift();
        if (labels[j] === -1) labels[j] = c;
        if (labels[j] !== undefined) continue;
        labels[j] = c;
        const nb2 = neighbors(j);
        if (nb2.length >= minPts) queue.push(...nb2);
      }
      c++;
    }
    const clusters = Array.from({ length: c }, (_, id) => ({ id, members: [] }));
    labels.forEach((l, i) => { if (l >= 0) clusters[l].members.push(points[i]); });
    return clusters.map(profileCluster).sort((a, b) => b.members.length - a.members.length)
      .map((cl, i) => ({ ...cl, kode: 'K' + (i + 1) }));
  }

  function countBy(list, key) {
    const m = {};
    list.forEach((u) => { m[u[key]] = (m[u[key]] || 0) + 1; });
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  }

  function profileCluster(cl) {
    const m = cl.members;
    const prod = countBy(m, 'produk');
    const kec = countBy(m, 'kecamatan');
    const lat = m.reduce((s, u) => s + u.lat, 0) / m.length;
    const lng = m.reduce((s, u) => s + u.lng, 0) / m.length;
    const nearestPasar = D.FASILITAS.filter((f) => f.jenis === 'pasar')
      .map((f) => ({ f, d: distM({ lat, lng }, f) })).sort((a, b) => a.d - b.d)[0];
    return {
      ...cl,
      center: { lat, lng },
      hull: convexHull(m.map((u) => [u.lat, u.lng])),
      produkDominan: prod[0][0],
      shareDominan: prod[0][1] / m.length,
      produkMix: prod,
      kecamatan: kec[0][0],
      desa: countBy(m, 'desa').map((x) => x[0]),
      omzetRata: m.reduce((s, u) => s + u.omzet, 0) / m.length,
      tenagaKerja: m.reduce((s, u) => s + u.tenagaKerja, 0),
      digital: m.filter((u) => u.digital).length / m.length,
      pasarTerdekat: nearestPasar,
      potensiSentra: prod[0][1] / m.length >= 0.33 && m.length >= 8,
    };
  }

  function convexHull(pts) {
    const p = pts.map(([la, ln]) => [ln, la]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (p.length < 3) return pts;
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1)).map(([ln, la]) => [la, ln]);
  }

  /* ---------- Hexbin (konsentrasi UMKM) ---------- */
  function hexbin(points, sizeM = 450) {
    const bins = {};
    const sq3 = Math.sqrt(3);
    points.forEach((u) => {
      const { x, y } = toXY(u);
      // pointy-top axial coordinates
      let q = (sq3 / 3 * x - 1 / 3 * y) / sizeM;
      let r = (2 / 3 * y) / sizeM;
      let s = -q - r;
      let rq = Math.round(q), rr = Math.round(r), rs = Math.round(s);
      const dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s);
      if (dq > dr && dq > ds) rq = -rr - rs; else if (dr > ds) rr = -rq - rs;
      const k = rq + ',' + rr;
      (bins[k] = bins[k] || { q: rq, r: rr, members: [] }).members.push(u);
    });
    return Object.values(bins).map((b) => {
      const cx = sizeM * (sq3 * b.q + sq3 / 2 * b.r);
      const cy = sizeM * (3 / 2 * b.r);
      const poly = [];
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 180 * (60 * i - 30);
        poly.push(toLL(cx + sizeM * Math.cos(a), cy + sizeM * Math.sin(a)));
      }
      return { ...b, count: b.members.length, poly, center: toLL(cx, cy) };
    });
  }

  // Skala warna hijau → merah
  const RAMP = ['#1a9850', '#91cf60', '#d9ef8b', '#fee08b', '#fc8d59', '#d73027'];
  function rampColor(t) { return RAMP[Math.max(0, Math.min(RAMP.length - 1, Math.floor(t * RAMP.length)))]; }

  /* ---------- ORAF & prioritas ---------- */
  const orafAvg = (pid) => {
    const s = D.ORAF[pid];
    return s ? s.reduce((a, b) => a + b, 0) / s.length : null;
  };
  const kesiapanLabel = (v) => v == null ? 'Belum dinilai' : v >= 3.8 ? 'Siap' : v >= 3.2 ? 'Cukup siap' : v >= 2.6 ? 'Kurang siap' : 'Belum siap';

  /* Skor prioritas ILUSTRATIF. Rumus & bobot ISODF + IRM belum ditetapkan,
     sehingga bobot di bawah ini hanya placeholder yang nanti bisa dikonfigurasi. */
  const BOBOT = { lq: 0.5, sebaran: 0.3, rantaiNilai: 0.2, potensi: 0.55, kesiapan: 0.45 };

  function priorities(list) {
    const L = lq(list);
    return D.PRODUK.map((p) => {
      let lqMax = 0, kecBasis = [];
      D.KECAMATAN.forEach((k) => {
        const v = L.lq[k.id][p.id];
        if (v > lqMax) lqMax = v;
        if (v > 1) kecBasis.push(k.id);
      });
      const jumlah = L.Ei[p.id] || 0;
      const share = L.E ? jumlah / L.E : 0;
      const vc = D.RANTAI_NILAI[p.id];
      const potensi = BOBOT.lq * Math.min(lqMax / 2, 1) + BOBOT.sebaran * Math.min(share / 0.18, 1) + BOBOT.rantaiNilai * vc.skor / 100;
      const kes = orafAvg(p.id);
      const skor = kes == null ? potensi * BOBOT.potensi : BOBOT.potensi * potensi + BOBOT.kesiapan * kes / 5;
      let kategori;
      if (kes == null || jumlah < 5) kategori = 'D';
      else if (potensi >= 0.6 && kes >= 3.5) kategori = 'A';
      else if (potensi >= 0.5 && kes >= 3.0) kategori = 'B';
      else kategori = 'C';
      return { produk: p, jumlah, share, lqMax, kecBasis, potensi, kesiapan: kes, skor, kategori, rantaiNilai: vc };
    }).sort((a, b) => b.skor - a.skor);
  }

  const KATEGORI = {
    A: { nama: 'Priority A – Ready to Grow', arah: 'Ekspansi pasar & peningkatan skala' },
    B: { nama: 'Priority B – Potential to Develop', arah: 'Penguatan kapasitas & kualitas' },
    C: { nama: 'Priority C – Need Assistance', arah: 'Pendampingan & pembenahan dasar' },
    D: { nama: 'Priority D – Further Assessment', arah: 'Pendataan & kajian lanjutan' },
  };

  O.an = { KEC, PROD, fmt, filter, lq, distM, dbscan, hexbin, convexHull, countBy, rampColor, RAMP, orafAvg, kesiapanLabel, priorities, KATEGORI, BOBOT };
})(window.OCOP);
