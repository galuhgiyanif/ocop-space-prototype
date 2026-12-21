/* =========================================================
   Halaman placeholder untuk modul yang belum dibangun.
   Isi fitur diringkas dari dokumen rancangan.
   ========================================================= */
(function (O) {
  const INFO = {
    umkm: ['Identitas, karakteristik usaha, dan lokasi UMKM.', ['NIB / identitas usaha', 'Nama usaha & pemilik', 'Alamat, kontak, desa & kecamatan', 'Koordinat lokasi', 'Tahun mulai & status aktif', 'Kelas usaha & tenaga kerja', 'Omzet & kapasitas produksi', 'Legalitas, sertifikasi & perizinan', 'Akses pembiayaan', 'Pemanfaatan teknologi digital']],
    produk: ['Inventarisasi seluruh produk lokal Kota Banjar.', ['Katalog produk lokal', 'Klasifikasi per kategori', 'Produk per wilayah', 'Produk per bahan baku', 'Jumlah UMKM produsen', 'Persebaran produsen', 'Volume & nilai produksi', 'Potensi pasar', 'Tingkat diferensiasi produk', 'Foto, kemasan & harga']],
    lq: ['Economic Base Analysis: LQ = (eᵢⱼ/eⱼ) / (Eᵢ/E).', ['Input UMKM / tenaga kerja per produk & wilayah', 'Perhitungan Location Quotient', 'Ranking produk berdasarkan LQ', 'Identifikasi basis & nonbasis', 'Perbandingan antarwilayah', 'Peta produk basis', 'Grafik hasil analisis', 'Penjelasan hasil oleh AI']],
    oraf: ['Penilaian kesiapan produk/UMKM (Product Readiness Assessment).', ['Form penilaian kesiapan', 'Indikator & subindikator', 'Skala & bobot indikator', 'Unggah bukti pendukung', 'Penilaian oleh asesor', 'Skor otomatis & klasifikasi', 'Radar chart', 'Perbandingan antarproduk', 'AI: identifikasi bukti yang kurang', 'AI: saran peningkatan kapasitas']],
    rantai: ['Analisis rantai nilai dari bahan baku hingga konsumen.', ['Tahap input: bahan baku & pemasok', 'Tahap produksi: kapasitas & teknologi', 'Pengolahan: proses & standar mutu', 'Distribusi: transportasi & biaya', 'Pemasaran: saluran & digital', 'Konsumen: segmen & preferensi', 'Stakeholder mapping', 'AI: identifikasi bottleneck']],
    isodf: ['Integrasi eviden spasial, keunggulan, kesiapan & rantai nilai.', ['Daftar kriteria keputusan', 'Bobot kriteria (dapat dikonfigurasi)', 'Skor setiap produk', 'Integrasi hasil LQ, ORAF & rantai nilai', 'Integrasi eviden spasial', 'Matriks keputusan & ranking', 'Analisis sensitivitas bobot', 'Simulasi skenario prioritas']],
    prioritas: ['Output utama decision engine: produk & wilayah prioritas.', ['Ranking produk prioritas', 'Ranking wilayah prioritas', 'Profil produk prioritas', 'Peta lokasi prioritas', 'Kekuatan & kelemahan', 'Kebutuhan intervensi', 'OPD / stakeholder penanggung jawab', 'Target waktu', 'Klasifikasi Priority A–D']],
    ai: ['Pusat analisis AI yang terhubung ke database & hasil analisis.', ['AI Data Analyst', 'AI Spatial Analyst', 'AI Product Intelligence', 'AI Value Chain Analyst', 'AI Product Recommendation', 'AI Policy Recommendation', 'Policy brief & executive summary', 'Matriks intervensi OPD']],
    kebijakan: ['Menerjemahkan rekomendasi menjadi rencana kerja pemerintah.', ['Rekomendasi yang disetujui', 'Produk & wilayah sasaran', 'OPD penanggung jawab', 'Mitra kolaborasi', 'Rencana kegiatan', 'Anggaran indikatif', 'Jadwal pelaksanaan', 'Target indikator & status']],
    monev: ['Monitoring sembilan area indikator dan indikator outcome.', ['% UMKM terverifikasi', 'Jumlah klaster & produk basis', 'Produk dinilai ORAF', 'Produk prioritas & rantai nilai', 'Rekomendasi intervensi', 'Adopsi dashboard oleh OPD', 'Pertumbuhan omzet & kapasitas', 'Perubahan kelas UMKM']],
    laporan: ['Laporan, ekspor, dan dokumen.', ['Laporan per modul', 'Ekspor PDF / Excel', 'Ekspor peta & data spasial', 'Bahan paparan pimpinan', 'Arsip dokumen pendukung', 'Penjadwalan laporan berkala']],
    admin: ['Pengguna, hak akses, dan konfigurasi sistem.', ['Manajemen pengguna', 'Peran & hak akses (OPD, asesor, admin)', 'Konfigurasi metode & bobot', 'Master wilayah & kategori', 'Log aktivitas', 'Pengaturan integrasi AI']],
  };

  const id = window.OCOP_MODUL;
  const menu = O.ui.MENU.flatMap((g) => g.items).find((m) => m.id === id) || O.ui.MENU[0].items[1];
  const [desc, fitur] = INFO[menu.id] || ['', []];
  document.title = `${menu.nama} · OCOP-SPACE`;
  document.getElementById('mEyebrow').textContent = `Modul ${menu.no}`;
  document.getElementById('mTitle').textContent = menu.nama;
  document.getElementById('mDesc').textContent = desc;
  document.getElementById('mFitur').innerHTML = fitur.map((x) => `<li>${x}</li>`).join('');
  document.getElementById('mNote').textContent = 'Tampilan lengkap modul ini akan dibuat pada tahap berikutnya.';
})(window.OCOP);
