/* =========================================================
   GIS Mapping & Spatial Intelligence (Modul 04)
   ========================================================= */
(function (O) {
  const D = O.data, A = O.an, f = A.fmt, toast = O.ui.toast;
  const $ = (id) => document.getElementById(id);
  const state = { kecamatan: '', produk: '', kelas: '', tool: null, radius: 800 };

  // ---------- Filter ----------
  const opt = (v, t) => `<option value="${v}">${t}</option>`;
  $('gKec').innerHTML = opt('', 'Semua kecamatan') + D.KECAMATAN.map((k) => opt(k.id, k.nama)).join('');
  $('gProd').innerHTML = opt('', 'Semua produk') + D.PRODUK.map((p) => opt(p.id, p.nama)).join('');
  $('gKelas').innerHTML = opt('', 'Semua kelas') + ['Mikro', 'Kecil', 'Menengah'].map((k) => opt(k, k)).join('');
  [['gKec', 'kecamatan'], ['gProd', 'produk'], ['gKelas', 'kelas']].forEach(([id, key]) =>
    $(id).addEventListener('change', (e) => { state[key] = e.target.value; refresh(true); }));

  // ---------- Map ----------
  const map = L.map('map', { zoomControl: true, preferCanvas: true, maxZoom: 18, zoomSnap: 0.25 });
  const CITY = L.latLngBounds(D.KECAMATAN.flatMap((k) => k.poly));
  map.fitBounds(CITY, { padding: [20, 20] });
  const base = {
    'Peta terang': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles &copy; Esri', maxZoom: 16 }),
    'OpenStreetMap': L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap', maxZoom: 19 }),
    'Citra satelit': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles &copy; Esri', maxZoom: 19 }),
  };
  base['Peta terang'].addTo(map);
  L.control.layers(base, null, { position: 'topright' }).addTo(map);
  L.control.scale({ imperial: false, position: 'bottomright' }).addTo(map);

  // ---------- Layer definitions ----------
  const LAYERS = [
    { id: 'kec', nama: 'Batas administrasi kecamatan', on: true, sw: '#0b7a55' },
    { id: 'desa', nama: 'Desa/kelurahan (label)', on: false, sw: '#13231d' },
    { id: 'titik', nama: 'Titik lokasi UMKM', on: true, sw: '#f59e0b' },
    { id: 'heat', nama: 'Heatmap konsentrasi', on: false, sw: 'linear-gradient(90deg,#3b82f6,#facc15,#ef4444)' },
    { id: 'hex', nama: 'Konsentrasi produk (hexbin)', on: false, sw: 'linear-gradient(90deg,#1a9850,#fee08b,#d73027)' },
    { id: 'klaster', nama: 'Klaster UMKM', on: false, sw: '#13231d' },
    { id: 'fasilitas', nama: 'Infrastruktur & fasilitas ekonomi', on: true, sw: '#0f766e' },
    { id: 'pasar', nama: 'Pasar & pusat distribusi', on: true, sw: '#2563eb' },
    { id: 'jalan', nama: 'Aksesibilitas jalan', on: false, sw: '#64748b' },
    { id: 'prioritas', nama: 'Wilayah prioritas pengembangan', on: false, sw: '#f97316' },
  ];
  const G = {};
  LAYERS.forEach((l) => { G[l.id] = L.layerGroup(); });
  const toolLayer = L.layerGroup().addTo(map);

  $('layerList').innerHTML = LAYERS.map((l) => `
    <label class="layer"><input type="checkbox" data-layer="${l.id}" ${l.on ? 'checked' : ''}>
      <i class="sw" style="background:${l.sw}"></i><span>${l.nama}</span><small id="cnt-${l.id}"></small></label>`).join('');
  $('layerList').addEventListener('change', (e) => {
    const id = e.target.dataset.layer;
    if (!id) return;
    setLayer(id, e.target.checked);
  });
  function setLayer(id, on) {
    const cb = document.querySelector(`[data-layer="${id}"]`);
    cb.checked = on;
    if (on) G[id].addTo(map); else map.removeLayer(G[id]);
    renderLegend();
  }
  const isOn = (id) => document.querySelector(`[data-layer="${id}"]`).checked;
  LAYERS.forEach((l) => { if (l.on) G[l.id].addTo(map); });

  // ---------- Static layers ----------
  D.KECAMATAN.forEach((k) => {
    L.polygon(k.poly, { color: k.warna, weight: 2.5, fillColor: k.warna, fillOpacity: 0.06, dashArray: '6 5' })
      .bindTooltip(k.nama, { sticky: true }).addTo(G.kec);
    const c = k.poly.reduce((s, p) => [s[0] + p[0] / k.poly.length, s[1] + p[1] / k.poly.length], [0, 0]);
    L.marker(c, { interactive: false, icon: L.divIcon({ className: 'kec-label', html: k.nama, iconSize: [120, 18], iconAnchor: [60, 9] }) }).addTo(G.kec);
    k.desa.forEach((d) => {
      L.circleMarker([d.lat, d.lng], { radius: 3, color: '#13231d', weight: 1, fillOpacity: 1 }).addTo(G.desa);
      L.marker([d.lat, d.lng], { interactive: false, icon: L.divIcon({ className: 'desa-label', html: d.nama, iconSize: [110, 14], iconAnchor: [-6, 7] }) }).addTo(G.desa);
    });
  });

  const FAC_STYLE = { pasar: ['P', '#2563eb', 'Pasar'], distribusi: ['D', '#7c3aed', 'Pusat distribusi'], fasilitas: ['F', '#0f766e', 'Fasilitas ekonomi'] };
  D.FASILITAS.forEach((fc) => {
    const [ch, col, lbl] = FAC_STYLE[fc.jenis];
    L.marker([fc.lat, fc.lng], {
      icon: L.divIcon({ className: '', html: `<div class="fac-icon" style="background:${col}">${ch}</div>`, iconSize: [26, 26], iconAnchor: [13, 13] }),
    }).bindPopup(`<div class="pop"><h4>${fc.nama}</h4><span class="muted">${lbl} · lokasi ilustratif</span></div>`)
      .addTo(fc.jenis === 'fasilitas' ? G.fasilitas : G.pasar);
  });

  const ROAD = { arteri: ['#475569', 5], kolektor: ['#64748b', 3.5], lokal: ['#94a3b8', 2.5] };
  D.JALAN.forEach((j) => {
    L.polyline(j.coords, { color: ROAD[j.kelas][0], weight: ROAD[j.kelas][1], opacity: .85, lineCap: 'round' })
      .bindTooltip(j.nama, { sticky: true }).addTo(G.jalan);
  });

  // ---------- Donut ----------
  Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
  const donut = new Chart($('donut'), {
    type: 'doughnut',
    data: { labels: [], datasets: [{ data: [], backgroundColor: [], borderWidth: 2, borderColor: '#fff' }] },
    options: { maintainAspectRatio: false, cutout: '64%', plugins: { legend: { display: false } } },
  });

  // ---------- Dynamic layers ----------
  let current = [], clusters = [], bins = [];

  function refresh(fit) {
    current = A.filter(D.UMKM, state);
    const scopeAll = A.filter(D.UMKM, { kelas: state.kelas });

    // Titik UMKM
    G.titik.clearLayers();
    current.forEach((u) => {
      const p = A.PROD[u.produk];
      L.circleMarker([u.lat, u.lng], { radius: 5, weight: 1.2, color: '#fff', fillColor: p.warna, fillOpacity: .9 })
        .bindPopup(popupUMKM(u)).addTo(G.titik);
    });

    // Heatmap
    G.heat.clearLayers();
    if (L.heatLayer) {
      L.heatLayer(current.map((u) => [u.lat, u.lng, 0.7]), { radius: 26, blur: 22, maxZoom: 15, gradient: { 0.3: '#3b82f6', 0.55: '#22c55e', 0.75: '#facc15', 1: '#ef4444' } }).addTo(G.heat);
    }

    // Hexbin
    G.hex.clearLayers();
    bins = A.hexbin(current, 550);
    const max = Math.max(1, ...bins.map((b) => b.count));
    bins.forEach((b) => {
      const dom = A.countBy(b.members, 'produk')[0];
      L.polygon(b.poly, { color: '#fff', weight: 1, fillColor: A.rampColor(b.count / (max + 0.001)), fillOpacity: .78 })
        .bindTooltip(`<b>${b.count} UMKM</b><br>Dominan: ${A.PROD[dom[0]].nama} (${dom[1]})`, { sticky: true })
        .addTo(G.hex);
      if (b.count >= 3) {
        L.marker(b.center, { interactive: false, icon: L.divIcon({ className: '', html: `<div style="font:700 11px/1 inherit;color:#13231d;text-align:center;text-shadow:0 0 3px #fff">${b.count}</div>`, iconSize: [24, 12], iconAnchor: [12, 6] }) }).addTo(G.hex);
      }
    });

    // Klaster
    G.klaster.clearLayers();
    clusters = A.dbscan(current, 450, 6);
    clusters.forEach((c) => {
      const col = A.PROD[c.produkDominan].warna;
      const shape = c.hull.length >= 3
        ? L.polygon(c.hull, { color: col, weight: 2.5, fillColor: col, fillOpacity: .18 })
        : L.circle([c.center.lat, c.center.lng], { radius: 200, color: col, weight: 2.5, fillOpacity: .18 });
      shape.on('click', (e) => { L.DomEvent.stopPropagation(e); showCluster(c); });
      shape.bindTooltip(`${c.kode} · ${c.members.length} UMKM · ${A.PROD[c.produkDominan].nama}`, { sticky: true }).addTo(G.klaster);
      L.marker([c.center.lat, c.center.lng], {
        icon: L.divIcon({ className: '', html: `<span class="cluster-label">${c.kode} · ${c.members.length}</span>`, iconSize: [60, 20], iconAnchor: [30, 10] }),
      }).on('click', () => showCluster(c)).addTo(G.klaster);
    });

    // Wilayah prioritas (kecamatan basis untuk produk kategori A/B)
    G.prioritas.clearLayers();
    const prio = A.priorities(scopeAll).filter((p) => p.kategori === 'A' || p.kategori === 'B');
    D.KECAMATAN.forEach((k) => {
      const items = prio.filter((p) => p.kecBasis.includes(k.id));
      if (!items.length) return;
      L.polygon(k.poly, { color: '#f97316', weight: 3, fillColor: '#f97316', fillOpacity: 0.12 + 0.08 * items.length })
        .bindPopup(`<div class="pop"><h4>Wilayah prioritas: ${k.nama}</h4>${items.map((p) =>
          `<div style="margin:3px 0"><span class="badge b-${p.kategori}">${p.kategori}</span> ${p.produk.nama} <span class="muted">(LQ ${f.dec(p.lqMax)})</span></div>`).join('')}
          <div class="muted" style="margin-top:6px">Produk kategori A/B yang menjadi basis (LQ &gt; 1) di kecamatan ini.</div></div>`)
        .addTo(G.prioritas);
    });

    // Hitungan layer
    $('cnt-titik').textContent = current.length;
    $('cnt-hex').textContent = bins.length + ' sel';
    $('cnt-klaster').textContent = clusters.length;
    $('cnt-prioritas').textContent = G.prioritas.getLayers().length + ' kec';
    $('cnt-pasar').textContent = D.FASILITAS.filter((x) => x.jenis !== 'fasilitas').length;
    $('cnt-fasilitas').textContent = D.FASILITAS.filter((x) => x.jenis === 'fasilitas').length;

    renderStats();
    renderDonut();
    renderInsights();
    renderLegend();
    if (state.tool === 'buffer') runBuffer();
    else clearResult();

    if (fit) {
      if (state.kecamatan) map.fitBounds(A.KEC[state.kecamatan].poly, { padding: [20, 20] });
      else if (current.length) map.fitBounds(L.latLngBounds(current.map((u) => [u.lat, u.lng])), { padding: [30, 30], maxZoom: 14 });
    }
  }

  function popupUMKM(u) {
    const p = A.PROD[u.produk];
    const yn = (b) => b ? '✔' : '–';
    return `<div class="pop"><h4>${u.nama}</h4>
      <span class="badge b-gray" style="margin-bottom:6px"><i class="sw" style="background:${p.warna}"></i>${p.nama}</span>
      <dl class="kv">
        <dt>Pemilik</dt><dd>${u.pemilik}</dd>
        <dt>Wilayah</dt><dd>${u.desa}, ${A.KEC[u.kecamatan].nama}</dd>
        <dt>Kelas</dt><dd>${u.kelas} · ${u.tenagaKerja} TK</dd>
        <dt>Omzet</dt><dd>${f.juta(u.omzet)}/bln</dd>
        <dt>NIB · PIRT · Halal</dt><dd>${yn(u.nib)} · ${yn(u.pirt)} · ${yn(u.halal)}</dd>
        <dt>Digital</dt><dd>${u.digital ? 'Ya' : 'Belum'}</dd>
        <dt>Koordinat</dt><dd class="num">${u.lat.toFixed(4)}, ${u.lng.toFixed(4)}</dd>
      </dl>
      <div style="margin-top:8px"><a class="btn btn-sm" href="modul.html?m=umkm">Lihat profil →</a></div></div>`;
  }

  function renderStats() {
    const sentra = clusters.filter((c) => c.potensiSentra).length;
    const s = (v, l) => `<div class="stat"><div class="v">${v}</div><div class="l">${l}</div></div>`;
    $('stats').innerHTML = s(f.int(current.length), 'UMKM ditampilkan')
      + s(new Set(current.map((u) => u.produk)).size, 'Jenis produk')
      + s(clusters.length, 'Klaster spasial')
      + s(sentra, 'Potensi sentra');
  }

  function renderDonut() {
    const c = A.countBy(current, 'produk');
    donut.data.labels = c.map(([id]) => A.PROD[id].nama);
    donut.data.datasets[0].data = c.map((x) => x[1]);
    donut.data.datasets[0].backgroundColor = c.map(([id]) => A.PROD[id].warna);
    donut.update();
    $('donutLegend').innerHTML = c.map(([id, n]) => `<div><span><i class="sw" style="background:${A.PROD[id].warna}"></i> ${A.PROD[id].nama}</span><b class="num">${n}</b></div>`).join('');
  }

  function nearestPasarDist(u) {
    return Math.min(...D.FASILITAS.filter((x) => x.jenis !== 'fasilitas').map((x) => A.distM(u, x)));
  }

  function renderInsights() {
    const out = [];
    if (bins.length) {
      const top = bins.slice().sort((a, b) => b.count - a.count)[0];
      const dom = A.countBy(top.members, 'produk')[0];
      const desa = A.countBy(top.members, 'desa')[0][0];
      out.push(['Konsentrasi tertinggi', `Sekitar <b>${desa}</b>: ${top.count} UMKM dalam satu sel ±0,5 km², didominasi ${A.PROD[dom[0]].nama}.`]);
    }
    const spread = D.PRODUK.map((p) => ({ p, k: new Set(current.filter((u) => u.produk === p.id).map((u) => u.kecamatan)).size }))
      .filter((x) => x.k >= 3).map((x) => x.p.nama);
    if (spread.length && !state.kecamatan) out.push(['Tersebar lintas kecamatan', `${spread.slice(0, 4).join(', ')}${spread.length > 4 ? ` dan ${spread.length - 4} lainnya` : ''} ada di ≥ 3 kecamatan.`]);
    const sentra = clusters.filter((c) => c.potensiSentra);
    if (sentra.length) out.push(['Peluang pembentukan sentra', sentra.slice(0, 3).map((c) =>
      `<b>${c.kode}</b> ${A.PROD[c.produkDominan].nama} (${f.pct(c.shareDominan)}) di ${A.KEC[c.kecamatan].nama}`).join('; ') + '.']);
    const perKec = D.KECAMATAN.map((k) => {
      const d = current.filter((u) => u.kecamatan === k.id);
      return { k, n: d.length, avg: d.length ? d.reduce((s, u) => s + nearestPasarDist(u), 0) / d.length : 0 };
    }).filter((x) => x.n).sort((a, b) => b.avg - a.avg);
    if (perKec.length) out.push(['Butuh dukungan akses pasar', `UMKM di <b>${perKec[0].k.nama}</b> rata-rata berjarak ${f.dec(perKec[0].avg / 1000, 1)} km dari pasar/pusat distribusi terdekat.`]);
    $('insights').innerHTML = out.map(([t, m]) => `<div class="insight"><span class="t">${t}</span>${m}</div>`).join('') || '<span class="muted">Tidak ada data.</span>';
  }

  function renderLegend() {
    const parts = [];
    if (isOn('titik')) {
      const ids = [...new Set(current.map((u) => u.produk))];
      parts.push(`<b>Produk</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:3px 10px">${ids.map((id) =>
        `<span><i class="sw" style="background:${A.PROD[id].warna};border-radius:50%"></i> ${A.PROD[id].nama}</span>`).join('')}</div>`);
    }
    if (isOn('hex')) parts.push(`<b style="margin-top:8px">Jumlah UMKM per sel</b><div class="grad"></div><div class="grad-lbl"><span>Rendah</span><span>Tinggi</span></div>`);
    if (isOn('pasar') || isOn('fasilitas')) parts.push(`<b style="margin-top:8px">Fasilitas</b>${Object.values(FAC_STYLE).map(([c, col, l]) =>
      `<span style="display:inline-flex;align-items:center;gap:5px;margin-right:8px"><i class="sw" style="background:${col}"></i>${l}</span>`).join('')}`);
    if (isOn('prioritas')) parts.push(`<b style="margin-top:8px">Wilayah prioritas</b><span><i class="sw" style="background:#f97316"></i> Basis produk kategori A/B</span>`);
    $('mapLegend').innerHTML = parts.join('');
    $('mapLegend').style.display = parts.length ? '' : 'none';
  }

  // ---------- Tools ----------
  $('radius').addEventListener('input', (e) => {
    state.radius = +e.target.value;
    $('radiusVal').textContent = state.radius >= 1000 ? f.dec(state.radius / 1000, 1) + ' km' : state.radius + ' m';
    if (state.tool === 'buffer') runBuffer();
    if (state.tool === 'query' && lastQuery) runQuery(lastQuery);
  });

  document.getElementById('tools').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tool]');
    if (!b) return;
    const t = b.dataset.tool;
    state.tool = state.tool === t ? null : t;
    document.querySelectorAll('.tool').forEach((x) => x.classList.toggle('active', x.dataset.tool === state.tool));
    toolLayer.clearLayers(); lastQuery = null; clearResult();
    hint('');
    map.getContainer().style.cursor = '';
    if (state.tool === 'buffer') runBuffer();
    if (state.tool === 'query') { hint('Klik di peta untuk mencari UMKM dalam radius'); map.getContainer().style.cursor = 'crosshair'; }
    if (state.tool === 'cluster') {
      setLayer('klaster', true);
      hint('Klik salah satu klaster untuk melihat profilnya');
      if (clusters[0]) showCluster(clusters[0]);
    }
    if (state.tool === 'overlay') {
      ['hex', 'pasar', 'fasilitas', 'prioritas', 'kec'].forEach((id) => setLayer(id, true));
      setLayer('titik', false);
      toast('Overlay: konsentrasi + fasilitas + wilayah prioritas diaktifkan');
    }
  });

  function hint(msg) { $('mapHint').textContent = msg; $('mapHint').classList.toggle('show', !!msg); }

  function showResult(html) { $('result').innerHTML = html; $('resultSec').hidden = false; }
  function clearResult() { $('resultSec').hidden = true; }

  function runBuffer() {
    toolLayer.clearLayers();
    setLayer('pasar', true);
    const hubs = D.FASILITAS.filter((x) => x.jenis !== 'fasilitas');
    hubs.forEach((h) => L.circle([h.lat, h.lng], { radius: state.radius, color: '#2563eb', weight: 1.5, fillColor: '#2563eb', fillOpacity: .1, dashArray: '4 4', interactive: false }).addTo(toolLayer));
    const inside = current.filter((u) => hubs.some((h) => A.distM(u, h) <= state.radius));
    const outside = current.filter((u) => !inside.includes(u));
    outside.forEach((u) => L.circleMarker([u.lat, u.lng], { radius: 7, color: '#dc2626', weight: 2, fill: false, interactive: false }).addTo(toolLayer));
    const kecOut = A.countBy(outside, 'kecamatan');
    showResult(`<h4>Buffer ${state.radius >= 1000 ? f.dec(state.radius / 1000, 1) + ' km' : state.radius + ' m'} dari pasar &amp; distribusi</h4>
      <dl class="kv">
        <dt>Titik layanan</dt><dd>${hubs.length}</dd>
        <dt>UMKM dalam jangkauan</dt><dd>${inside.length} (${current.length ? f.pct(inside.length / current.length) : '0%'})</dd>
        <dt>UMKM di luar jangkauan</dt><dd style="color:#dc2626">${outside.length}</dd>
      </dl>
      <div class="mini-list">${kecOut.map(([k, n]) => `<div><span>${A.KEC[k].nama}</span><b>${n} di luar jangkauan</b></div>`).join('') || '<div>Semua UMKM terjangkau.</div>'}</div>
      <p class="muted" style="font-size:11.5px;margin:8px 0 0">Lingkaran merah = UMKM di luar radius, kandidat intervensi akses pasar.</p>`);
  }

  let lastQuery = null;
  map.on('click', (e) => { if (state.tool === 'query') runQuery(e.latlng); });
  function runQuery(ll) {
    lastQuery = ll;
    toolLayer.clearLayers();
    L.circle(ll, { radius: state.radius, color: '#0b7a55', weight: 2, fillOpacity: .08 }).addTo(toolLayer);
    L.circleMarker(ll, { radius: 4, color: '#0b7a55', fillOpacity: 1 }).addTo(toolLayer);
    const pt = { lat: ll.lat, lng: ll.lng };
    const hits = current.map((u) => ({ u, d: A.distM(pt, u) })).filter((x) => x.d <= state.radius).sort((a, b) => a.d - b.d);
    const prod = A.countBy(hits.map((x) => x.u), 'produk');
    showResult(`<h4>Spatial query · radius ${state.radius} m</h4>
      <dl class="kv">
        <dt>Titik pusat</dt><dd class="num">${ll.lat.toFixed(4)}, ${ll.lng.toFixed(4)}</dd>
        <dt>UMKM ditemukan</dt><dd>${hits.length}</dd>
        <dt>Produk</dt><dd>${prod.map(([id, n]) => `${A.PROD[id].nama} (${n})`).join(', ') || '–'}</dd>
      </dl>
      <div class="mini-list">${hits.slice(0, 40).map((x) => `<div><span>${x.u.nama}<br><span class="muted">${A.PROD[x.u.produk].nama} · ${x.u.desa}</span></span><b class="num">${Math.round(x.d)} m</b></div>`).join('')}</div>`);
  }

  function showCluster(c) {
    toolLayer.clearLayers();
    const col = A.PROD[c.produkDominan].warna;
    if (c.hull.length >= 3) L.polygon(c.hull, { color: '#13231d', weight: 3, fill: false, dashArray: '6 4', interactive: false }).addTo(toolLayer);
    showResult(`<h4>Profil klaster ${c.kode} ${c.potensiSentra ? '<span class="badge b-green">Potensi sentra</span>' : ''}</h4>
      <dl class="kv">
        <dt>Jumlah UMKM</dt><dd>${c.members.length}</dd>
        <dt>Produk dominan</dt><dd><i class="sw" style="background:${col}"></i> ${A.PROD[c.produkDominan].nama} (${f.pct(c.shareDominan)})</dd>
        <dt>Kecamatan</dt><dd>${A.KEC[c.kecamatan].nama}</dd>
        <dt>Desa/kel</dt><dd>${c.desa.slice(0, 3).join(', ')}</dd>
        <dt>Tenaga kerja</dt><dd>${f.int(c.tenagaKerja)} orang</dd>
        <dt>Omzet rata-rata</dt><dd>${f.juta(c.omzetRata)}/bln</dd>
        <dt>Pemasaran digital</dt><dd>${f.pct(c.digital)}</dd>
        <dt>Pasar terdekat</dt><dd>${c.pasarTerdekat.f.nama} · ${f.dec(c.pasarTerdekat.d / 1000, 1)} km</dd>
      </dl>
      <div class="mini-list">${c.produkMix.map(([id, n]) => `<div><span><i class="sw" style="background:${A.PROD[id].warna}"></i> ${A.PROD[id].nama}</span><b>${n}</b></div>`).join('')}</div>
      <p class="muted" style="font-size:11.5px;margin:8px 0 0">Klaster = kelompok kedekatan spasial (DBSCAN, 450 m, min. 6 UMKM). Perlu validasi hubungan produksi &amp; pasar.</p>`);
    map.fitBounds(L.latLngBounds(c.members.map((u) => [u.lat, u.lng])), { padding: [60, 60], maxZoom: 15 });
  }

  refresh(false);
  setTimeout(() => { map.invalidateSize(); map.fitBounds(CITY, { padding: [20, 20] }); }, 80);
})(window.OCOP);
