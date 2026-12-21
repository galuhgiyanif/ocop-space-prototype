/* =========================================================
   Kerangka aplikasi: sidebar, topbar, toast.
   Setiap halaman cukup memiliki:
     <body data-page="..."><div id="app"><!-- konten --></div></body>
   ========================================================= */
(function (O) {
  const I = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    store: '<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9h18"/><path d="M9 20v-6h6v6"/>',
    box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>',
    check: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>',
    link: '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.3 11l9.4-4M7.3 13l9.4 4"/>',
    matrix: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    ai: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 10h4v4h-4z"/>',
    policy: '<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    report: '<path d="M6 2h9l5 5v15H6z"/><path d="M9 13h6M9 17h6M9 9h2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    bell: '<path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><path d="M16 4.5a3.5 3.5 0 010 7M21.5 20a6.5 6.5 0 00-4-6"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/>',
    refresh: '<path d="M21 12a9 9 0 11-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I[name] || ''}</svg>`;

  // Struktur menu mengikuti dokumen "Gambaran Umum Aplikasi OCOP" (bagian 5)
  const MENU = [
    { grup: 'Data Management', items: [
      { no: '01', id: 'dashboard', nama: 'Dashboard', icon: 'grid', href: 'index.html' },
      { no: '02', id: 'umkm', nama: 'Master Data UMKM', icon: 'store' },
      { no: '03', id: 'produk', nama: 'Product Inventory', icon: 'box' },
    ] },
    { grup: 'Spatial Intelligence', items: [
      { no: '04', id: 'gis', nama: 'GIS Spatial Mapping', icon: 'map', href: 'peta.html' },
      { no: '05', id: 'lq', nama: 'LQ Analysis', icon: 'chart' },
    ] },
    { grup: 'Produk & Rantai Nilai', items: [
      { no: '06', id: 'oraf', nama: 'ORAF Assessment', icon: 'check' },
      { no: '07', id: 'rantai', nama: 'Local Value Chain', icon: 'link' },
      { no: '08', id: 'isodf', nama: 'ISODF + IRM', icon: 'matrix' },
    ] },
    { grup: 'AI & Decision Engine', items: [
      { no: '09', id: 'prioritas', nama: 'OCOP Priorities', icon: 'star' },
      { no: '10', id: 'ai', nama: 'AI Intelligence Center', icon: 'ai' },
    ] },
    { grup: 'Kebijakan & Kinerja', items: [
      { no: '11', id: 'kebijakan', nama: 'Policy & Intervention', icon: 'policy' },
      { no: '12', id: 'monev', nama: 'Monitoring & Evaluation', icon: 'pulse' },
      { no: '13', id: 'laporan', nama: 'Report Center', icon: 'report' },
    ] },
    { grup: 'Sistem', items: [
      { no: '14', id: 'admin', nama: 'System Administration', icon: 'gear' },
    ] },
  ];

  function render() {
    const page = document.body.dataset.page;
    const root = document.getElementById('app');
    const content = root.innerHTML;
    const nav = MENU.map((g) => `
      <div class="nav-group">
        <div class="nav-title">${g.grup}</div>
        ${g.items.map((m) => `
          <a class="nav-item ${m.id === page ? 'active' : ''}" href="${m.href || 'modul.html?m=' + m.id}">
            <span class="nav-no">${m.no}</span>${icon(m.icon)}<span class="nav-label">${m.nama}</span>
          </a>`).join('')}
      </div>`).join('');

    root.className = 'app';
    root.innerHTML = `
      <aside class="sidebar" id="sidebar">
        <a class="brand" href="index.html">
          <div class="brand-logo">OS</div>
          <div><div class="brand-name">OCOP-SPACE</div><div class="brand-tag">Discover · Empower · Elevate</div></div>
        </a>
        ${nav}
        <div class="sidebar-foot">AI-Powered Spatial Decision Support System<br>Kota Banjar · Prototipe v0.1</div>
      </aside>
      <div class="main">
        <header class="topbar">
          <button class="menu-toggle" id="menuToggle" aria-label="Buka menu">${icon('menu')}</button>
          <label class="search">${icon('search')}<input type="search" placeholder="Cari UMKM, produk, atau wilayah…" id="globalSearch"></label>
          <div class="topbar-right">
            <button class="icon-btn" aria-label="Notifikasi" data-soon="Notifikasi">${icon('bell')}<span class="dot"></span></button>
            <div class="user">
              <div class="avatar">AB</div>
              <div class="user-meta"><div class="user-name">Admin Bappelitbangda</div><div class="user-role">Administrator</div></div>
            </div>
          </div>
        </header>
        <main class="content">${content}</main>
      </div>
      <div class="toast" id="toast"></div>`;

    const sb = document.getElementById('sidebar');
    document.getElementById('menuToggle').addEventListener('click', (e) => { e.stopPropagation(); sb.classList.toggle('open'); });
    document.addEventListener('click', (e) => { if (sb.classList.contains('open') && !sb.contains(e.target)) sb.classList.remove('open'); });
    document.getElementById('globalSearch').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') toast('Pencarian global belum tersedia di prototipe.');
    });
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-soon]');
      if (el) toast(`${el.dataset.soon}: fitur ini belum tersedia di prototipe.`);
    });
  }

  let tt;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove('show'), 2600);
  }

  O.ui = { icon, MENU, toast };
  render();
})(window.OCOP);
