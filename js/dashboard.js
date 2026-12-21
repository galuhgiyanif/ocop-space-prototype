/* =========================================================
   Dashboard Utama (Modul 01)
   ========================================================= */
(function (O) {
  const D = O.data, A = O.an, f = A.fmt, icon = O.ui.icon;
  const $ = (id) => document.getElementById(id);
  const state = { kecamatan: '', desa: '', produk: '', kelas: '' };

  document.getElementById('lastUpdate').textContent =
    new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  // ---------- Filter ----------
  const opt = (v, t) => `<option value="${v}">${t}</option>`;
  $('fKec').innerHTML = opt('', 'Semua kecamatan') + D.KECAMATAN.map((k) => opt(k.id, k.nama)).join('');
  $('fProd').innerHTML = opt('', 'Semua produk') + D.PRODUK.map((p) => opt(p.id, p.nama)).join('');
  $('fKelas').innerHTML = opt('', 'Semua kelas') + ['Mikro', 'Kecil', 'Menengah'].map((k) => opt(k, k)).join('');
  function fillDesa() {
    const list = state.kecamatan ? A.KEC[state.kecamatan].desa : D.KECAMATAN.flatMap((k) => k.desa);
    $('fDesa').innerHTML = opt('', 'Semua desa/kelurahan') + list.map((d) => opt(d.nama, d.nama)).join('');
    $('fDesa').value = state.desa;
  }
  fillDesa();

  [['fKec', 'kecamatan'], ['fDesa', 'desa'], ['fProd', 'produk'], ['fKelas', 'kelas']].forEach(([id, key]) => {
    $(id).addEventListener('change', (e) => {
      state[key] = e.target.value;
      if (key === 'kecamatan') { state.desa = ''; fillDesa(); }
      if (key === 'desa' && state.desa && !state.kecamatan) {
        state.kecamatan = D.KECAMATAN.find((k) => k.desa.some((d) => d.nama === state.desa)).id;
        $('fKec').value = state.kecamatan;
      }
      update();
    });
  });
  $('btnReset').addEventListener('click', () => {
    Object.keys(state).forEach((k) => { state[k] = ''; });
    ['fKec', 'fProd', 'fKelas'].forEach((id) => { $(id).value = ''; });
    fillDesa();
    update();
  });

  // ---------- Charts setup ----------
  Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
  Chart.defaults.color = '#62746c';
  Chart.defaults.plugins.legend.labels.boxWidth = 10;
  Chart.defaults.plugins.legend.labels.boxHeight = 10;

  const KELAS_WARNA = { Mikro: '#34d399', Kecil: '#0b7a55', Menengah: '#0d3328' };
  const chartKec = new Chart($('chartKec'), {
    type: 'bar',
    data: { labels: D.KECAMATAN.map((k) => k.nama), datasets: [] },
    options: {
      maintainAspectRatio: false,
      scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, grid: { color: '#eef2f0' }, beginAtZero: true } },
      plugins: { legend: { position: 'bottom' } },
    },
  });
  const TAHUN = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
  const chartTren = new Chart($('chartTren'), {
    type: 'line',
    data: { labels: TAHUN, datasets: [] },
    options: {
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      scales: { x: { grid: { display: false } }, y: { grid: { color: '#eef2f0' }, beginAtZero: true } },
      plugins: { legend: { position: 'bottom' } },
    },
  });

  // ORAF radar
  const assessed = D.PRODUK.filter((p) => D.ORAF[p.id]);
  $('orafA').innerHTML = assessed.map((p) => opt(p.id, p.nama)).join('');
  $('orafB').innerHTML = opt('', '— Tanpa pembanding —') + assessed.map((p) => opt(p.id, p.nama)).join('');
  $('orafA').value = 'sale'; $('orafB').value = 'rangginang';
  const chartOraf = new Chart($('chartOraf'), {
    type: 'radar',
    data: { labels: D.DIMENSI_ORAF, datasets: [] },
    options: {
      maintainAspectRatio: false,
      scales: { r: { min: 0, max: 5, ticks: { stepSize: 1, backdropColor: 'transparent' }, grid: { color: '#e3e9e6' }, angleLines: { color: '#e3e9e6' }, pointLabels: { font: { size: 11, weight: '600' } } } },
      plugins: { legend: { position: 'bottom' } },
    },
  });
  function updateOraf() {
    const ds = [];
    const mk = (pid, color) => ({
      label: A.PROD[pid].nama + ' (' + f.dec(A.orafAvg(pid), 2) + ')',
      data: D.ORAF[pid], borderColor: color, backgroundColor: color + '33', pointBackgroundColor: color, borderWidth: 2,
    });
    ds.push(mk($('orafA').value, '#0b7a55'));
    if ($('orafB').value && $('orafB').value !== $('orafA').value) ds.push(mk($('orafB').value, '#f59e0b'));
    chartOraf.data.datasets = ds;
    chartOraf.update();
  }
  $('orafA').addEventListener('change', updateOraf);
  $('orafB').addEventListener('change', updateOraf);
  updateOraf();

  // ---------- Mini map ----------
  const CITY = L.latLngBounds(D.KECAMATAN.flatMap((k) => k.poly));
  const map = L.map('miniMap', { scrollWheelZoom: false, zoomControl: true, zoomSnap: 0.25 });
  map.fitBounds(CITY, { padding: [10, 10] });
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles &copy; Esri', maxZoom: 16 }).addTo(map);
  const kecLayer = L.layerGroup().addTo(map);
  const ptLayer = L.layerGroup().addTo(map);
  $('miniLegend').innerHTML = D.KECAMATAN.map((k) => `<span><i class="sw" style="background:${k.warna}"></i>${k.nama}</span>`).join('')
    + '<span class="muted">· batas wilayah ilustratif</span>';

  // ---------- Update all ----------
  function update() {
    const data = A.filter(D.UMKM, state);
    const dataKelas = A.filter(D.UMKM, { kelas: state.kelas });            // basis LQ & prioritas
    const dataNoWil = A.filter(D.UMKM, { produk: state.produk, kelas: state.kelas }); // perbandingan wilayah
    const L = A.lq(dataKelas);
    const prio = A.priorities(dataKelas);

    renderKPI(data, L, prio);
    renderChartKec(dataNoWil);
    renderTrend(data);
    renderMap(data);
    renderLQ(L);
    renderPrio(prio);
    renderInt();
    renderWil(dataNoWil);
    renderWarnings(data);
    renderAI(data, L, prio);
  }

  function kpi(label, value, note, ic, bar) {
    return `<div class="kpi">
      <div class="kpi-top"><span class="kpi-label">${label}</span><span class="kpi-icon">${icon(ic)}</span></div>
      <div class="kpi-value">${value}</div>
      ${bar != null ? `<div class="kpi-bar"><span style="width:${Math.round(bar * 100)}%"></span></div>` : ''}
      <div class="kpi-note">${note}</div>
    </div>`;
  }

  function renderKPI(data, L, prio) {
    const aktif = data.filter((u) => u.aktif).length;
    const produkSet = new Set(data.map((u) => u.produk));
    const kecSet = new Set(data.map((u) => u.kecamatan));
    const desaSet = new Set(data.map((u) => u.desa));
    const kecScope = state.kecamatan ? [state.kecamatan] : D.KECAMATAN.map((k) => k.id);
    const basis = D.PRODUK.filter((p) => kecScope.some((k) => L.lq[k][p.id] > 1)).length;
    const pasangan = kecScope.reduce((s, k) => s + D.PRODUK.filter((p) => L.lq[k][p.id] > 1).length, 0);
    const klaster = A.dbscan(data).length;
    const dinilai = D.PRODUK.filter((p) => D.ORAF[p.id]);
    const avgOraf = dinilai.reduce((s, p) => s + A.orafAvg(p.id), 0) / dinilai.length;
    const prioAB = prio.filter((p) => p.kategori === 'A' || p.kategori === 'B');
    const vc = Object.values(D.RANTAI_NILAI).filter((v) => v.dianalisis).length;
    const prog = D.INTERVENSI.reduce((s, i) => s + i.progres, 0) / D.INTERVENSI.length;

    $('kpis').innerHTML = [
      kpi('Total UMKM', f.int(data.length), `${f.int(aktif)} aktif · ${f.int(data.length - aktif)} tidak aktif`, 'store'),
      kpi('Total Produk', `${produkSet.size}<span class="muted" style="font-size:15px"> / ${D.PRODUK.length}</span>`, 'Jenis produk lokal', 'box'),
      kpi('Sebaran Wilayah', `${kecSet.size} <span class="muted" style="font-size:15px">kec</span> · ${desaSet.size} <span class="muted" style="font-size:15px">desa</span>`, 'Kecamatan & desa/kelurahan', 'map'),
      kpi('Produk Basis', basis, `LQ &gt; 1 · ${pasangan} pasangan produk–kecamatan`, 'chart'),
      kpi('Klaster Produk', klaster, 'Teridentifikasi (DBSCAN 450 m)', 'layers'),
      kpi('Kesiapan Produk', f.dec(avgOraf, 1), `${dinilai.length} produk dinilai ORAF`, 'check', avgOraf / 5),
      kpi('Produk Prioritas', prioAB.length, 'Kategori A &amp; B', 'star'),
      kpi('Rantai Nilai', `${vc}<span class="muted" style="font-size:15px"> / ${D.PRODUK.length}</span>`, 'Produk sudah dianalisis', 'link', vc / D.PRODUK.length),
      kpi('Rekomendasi AI', D.REKOMENDASI_AI, 'Rekomendasi intervensi dihasilkan', 'ai'),
      kpi('Kinerja Program', Math.round(prog) + '%', `${D.INTERVENSI.length} intervensi berjalan`, 'pulse', prog / 100),
    ].join('');
  }

  function renderChartKec(data) {
    chartKec.data.datasets = ['Mikro', 'Kecil', 'Menengah'].map((kl) => ({
      label: kl,
      data: D.KECAMATAN.map((k) => data.filter((u) => u.kecamatan === k.id && u.kelas === kl).length),
      backgroundColor: D.KECAMATAN.map((k) => !state.kecamatan || state.kecamatan === k.id ? KELAS_WARNA[kl] : KELAS_WARNA[kl] + '40'),
      borderRadius: 4, maxBarThickness: 56,
    }));
    chartKec.update();
  }

  function renderTrend(data) {
    const cum = (arr) => TAHUN.map((t) => arr.filter((u) => u.tahunDaftar <= t).length);
    chartTren.data.datasets = [
      { label: 'UMKM terdaftar', data: cum(data), borderColor: '#0b7a55', backgroundColor: '#0b7a5522', fill: true, tension: .35, pointRadius: 3 },
      { label: 'Memiliki NIB', data: cum(data.filter((u) => u.nib)), borderColor: '#f59e0b', backgroundColor: 'transparent', tension: .35, pointRadius: 3 },
      { label: 'Pemasaran digital', data: cum(data.filter((u) => u.digital)), borderColor: '#2563eb', backgroundColor: 'transparent', borderDash: [5, 4], tension: .35, pointRadius: 3 },
    ];
    chartTren.update();
  }

  function renderMap(data) {
    kecLayer.clearLayers(); ptLayer.clearLayers();
    D.KECAMATAN.forEach((k) => {
      const sel = !state.kecamatan || state.kecamatan === k.id;
      L.polygon(k.poly, { color: k.warna, weight: sel ? 2 : 1, fillOpacity: sel ? 0.08 : 0.02, dashArray: '4 4' }).addTo(kecLayer)
        .bindTooltip(k.nama, { sticky: true });
    });
    data.forEach((u) => {
      L.circleMarker([u.lat, u.lng], { radius: 4, weight: 1, color: '#fff', fillColor: A.KEC[u.kecamatan].warna, fillOpacity: .85 })
        .bindPopup(`<b>${u.nama}</b><br>${A.PROD[u.produk].nama} · ${u.kelas}<br><span class="muted">${u.desa}, ${A.KEC[u.kecamatan].nama}</span>`)
        .addTo(ptLayer);
    });
    if (state.kecamatan) map.fitBounds(A.KEC[state.kecamatan].poly, { padding: [10, 10] });
    else map.fitBounds(CITY, { padding: [10, 10] });
  }

  function lqBadge(v) {
    if (v > 1.2) return '<span class="badge b-green">Basis</span>';
    if (v > 1) return '<span class="badge b-blue">Basis lemah</span>';
    if (v === 0) return '<span class="badge b-gray">Tidak ada</span>';
    return '<span class="badge b-gray">Nonbasis</span>';
  }

  function renderLQ(L) {
    const hi = (pid) => state.produk === pid ? ' style="background:#e7f5ef"' : '';
    if (state.kecamatan) {
      const k = state.kecamatan;
      $('lqSub').textContent = `Kecamatan ${A.KEC[k].nama} dibanding Kota Banjar · indikator: jumlah UMKM`;
      const rows = D.PRODUK.map((p) => ({ p, v: L.lq[k][p.id], n: L.eij[k + '|' + p.id] || 0 })).sort((a, b) => b.v - a.v);
      $('tblLQ').innerHTML = `<thead><tr><th>Produk</th><th class="r">UMKM</th><th class="r">LQ</th><th>Status</th></tr></thead><tbody>${
        rows.map((r) => `<tr${hi(r.p.id)}><td><b>${r.p.nama}</b><div class="muted" style="font-size:11.5px">${r.p.kategori}</div></td><td class="r num">${r.n}</td><td class="r num"><b>${f.dec(r.v)}</b></td><td>${lqBadge(r.v)}</td></tr>`).join('')}</tbody>`;
    } else {
      $('lqSub').textContent = 'Seluruh kecamatan dibanding Kota Banjar · indikator: jumlah UMKM';
      const rows = D.PRODUK.map((p) => {
        let best = null;
        D.KECAMATAN.forEach((k) => { if (!best || L.lq[k.id][p.id] > best.v) best = { k, v: L.lq[k.id][p.id] }; });
        const basisKec = D.KECAMATAN.filter((k) => L.lq[k.id][p.id] > 1);
        return { p, best, basisKec, n: L.Ei[p.id] || 0 };
      }).sort((a, b) => b.best.v - a.best.v);
      $('tblLQ').innerHTML = `<thead><tr><th>Produk</th><th class="r">UMKM</th><th class="r">LQ tertinggi</th><th>Wilayah basis</th><th>Status</th></tr></thead><tbody>${
        rows.map((r) => `<tr${hi(r.p.id)}><td><b>${r.p.nama}</b><div class="muted" style="font-size:11.5px">${r.p.kategori}</div></td><td class="r num">${r.n}</td><td class="r num"><b>${f.dec(r.best.v)}</b></td><td>${
          r.basisKec.map((k) => `<span class="badge b-gray" style="margin:1px"><i class="sw" style="background:${k.warna}"></i>${k.nama}</span>`).join('') || '<span class="muted">–</span>'
        }</td><td>${lqBadge(r.best.v)}</td></tr>`).join('')}</tbody>`;
    }
  }

  function renderPrio(prio) {
    $('tblPrio').innerHTML = `<thead><tr><th>#</th><th>Produk</th><th class="r">Skor</th><th class="r">LQ maks</th><th>Kesiapan</th><th>Kategori</th></tr></thead><tbody>${
      prio.map((p, i) => `<tr${state.produk === p.produk.id ? ' style="background:#e7f5ef"' : ''}>
        <td class="num muted">${i + 1}</td>
        <td><b>${p.produk.nama}</b><div class="muted" style="font-size:11.5px">${p.jumlah} UMKM · ${A.KATEGORI[p.kategori].arah}</div></td>
        <td class="r num"><b>${f.dec(p.skor * 100, 1)}</b></td>
        <td class="r num">${f.dec(p.lqMax)}</td>
        <td>${p.kesiapan == null ? '<span class="muted">Belum dinilai</span>' : f.dec(p.kesiapan, 1) + ' <span class="muted">· ' + A.kesiapanLabel(p.kesiapan) + '</span>'}</td>
        <td><span class="badge b-${p.kategori}" title="${A.KATEGORI[p.kategori].nama}">${A.KATEGORI[p.kategori].nama.split(' – ')[0]}</span></td>
      </tr>`).join('')}</tbody>`;
  }

  function renderInt() {
    const cls = (s) => s === 'Selesai' ? 'b-green' : s === 'Persiapan' ? 'b-gray' : s === 'Hampir selesai' ? 'b-blue' : 'b-amber';
    $('tblInt').innerHTML = `<thead><tr><th>Intervensi</th><th>Progres</th></tr></thead><tbody>${
      D.INTERVENSI.map((i) => `<tr>
        <td><b>${i.nama}</b><div class="muted" style="font-size:11.5px">${A.PROD[i.produk].nama} · ${i.opd}</div></td>
        <td style="min-width:150px"><div style="display:flex;align-items:center;gap:8px"><div class="progress" style="flex:1"><span style="width:${i.progres}%"></span></div><span class="num" style="font-size:12px;width:34px;text-align:right">${i.progres}%</span></div>
        <span class="badge ${cls(i.status)}" style="margin-top:4px">${i.status}</span></td>
      </tr>`).join('')}</tbody>`;
  }

  function renderWil(data) {
    const L = A.lq(A.filter(D.UMKM, { kelas: state.kelas }));
    $('tblWil').innerHTML = `<thead><tr><th>Kecamatan</th><th class="r">UMKM</th><th class="r">Desa/Kel</th><th>Produk dominan</th><th>Produk basis</th><th class="r">Omzet rata-rata/bln</th><th class="r">Tenaga kerja</th><th class="r">Digital</th><th class="r">Ber-NIB</th></tr></thead><tbody>${
      D.KECAMATAN.map((k) => {
        const d = data.filter((u) => u.kecamatan === k.id);
        const dom = d.length ? A.countBy(d, 'produk')[0] : null;
        const basis = D.PRODUK.filter((p) => L.lq[k.id][p.id] > 1).map((p) => p.nama);
        const pr = (fn) => d.length ? f.pct(d.filter(fn).length / d.length) : '–';
        return `<tr${state.kecamatan === k.id ? ' style="background:#e7f5ef"' : ''}>
          <td><b><i class="sw" style="background:${k.warna};margin-right:6px"></i>${k.nama}</b></td>
          <td class="r num">${d.length}</td>
          <td class="r num">${k.desa.length}</td>
          <td>${dom ? `${A.PROD[dom[0]].nama} <span class="muted">(${dom[1]})</span>` : '–'}</td>
          <td style="max-width:260px">${basis.join(', ') || '–'}</td>
          <td class="r num">${d.length ? f.juta(d.reduce((s, u) => s + u.omzet, 0) / d.length) : '–'}</td>
          <td class="r num">${f.int(d.reduce((s, u) => s + u.tenagaKerja, 0))}</td>
          <td class="r num">${pr((u) => u.digital)}</td>
          <td class="r num">${pr((u) => u.nib)}</td>
        </tr>`;
      }).join('')}</tbody>`;
  }

  function renderWarnings(data) {
    const noNib = data.filter((u) => !u.nib).length;
    const lowData = data.filter((u) => u.kelengkapan < 70).length;
    const inactive = data.filter((u) => !u.aktif).length;
    const noOraf = D.PRODUK.filter((p) => !D.ORAF[p.id]).map((p) => p.nama);
    const noVc = D.PRODUK.filter((p) => !D.RANTAI_NILAI[p.id].dianalisis).length;
    const items = [
      ['err', `<b>${lowData}</b> UMKM memiliki kelengkapan data &lt; 70%`],
      ['warn', `<b>${noNib}</b> UMKM belum tercatat memiliki NIB`],
      ['warn', `<b>${inactive}</b> UMKM berstatus tidak aktif, perlu verifikasi lapangan`],
      ['warn', `Produk belum dinilai ORAF: <b>${noOraf.join(', ') || '–'}</b>`],
      ['warn', `<b>${noVc}</b> produk belum dianalisis rantai nilainya`],
    ];
    $('warnings').innerHTML = items.map(([t, m]) => `<li><span class="ico ${t}">!</span><span>${m}</span></li>`).join('');
  }

  function renderAI(data, L, prio) {
    if (!data.length) { $('aiSummary').innerHTML = '<p>Tidak ada data untuk kombinasi filter ini.</p>'; return; }
    const wil = state.desa ? `Desa/Kelurahan ${state.desa}` : state.kecamatan ? `Kecamatan ${A.KEC[state.kecamatan].nama}` : 'Kota Banjar';
    const dom = A.countBy(data, 'produk')[0];
    const kecScope = state.kecamatan ? [state.kecamatan] : D.KECAMATAN.map((k) => k.id);
    let top = null;
    kecScope.forEach((k) => D.PRODUK.forEach((p) => { const v = L.lq[k][p.id]; if (!top || v > top.v) top = { k, p, v }; }));
    const digital = data.filter((u) => u.digital).length / data.length;
    const mikro = data.filter((u) => u.kelas === 'Mikro').length / data.length;
    const A1 = prio.filter((p) => p.kategori === 'A').map((p) => p.produk.nama);
    const B1 = prio.filter((p) => p.kategori === 'B').map((p) => p.produk.nama);
    $('aiSummary').innerHTML = `
      <p>${wil} memiliki <strong>${f.int(data.length)} UMKM</strong> pada filter ini, didominasi <strong>${A.PROD[dom[0]].nama}</strong> (${dom[1]} unit). Sebanyak ${f.pct(mikro)} berskala mikro.</p>
      <p>Spesialisasi tertinggi ada pada <strong>${top.p.nama}</strong> di ${A.KEC[top.k].nama} (LQ ${f.dec(top.v)}). Baru <strong>${f.pct(digital)}</strong> UMKM yang memanfaatkan pemasaran digital, sehingga ini menjadi peluang intervensi.</p>
      <p>Kandidat prioritas: ${A1.length ? `<strong>${A1.join(', ')}</strong> (siap tumbuh)` : 'belum ada kategori A'}${B1.length ? `; ${B1.join(', ')} (potensial dikembangkan)` : ''}.</p>`;
  }

  update();
})(window.OCOP);
