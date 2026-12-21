# OCOP-SPACE: Prototipe Tampilan

Prototipe antarmuka (*front-end only*) untuk **OCOP-SPACE**, sebuah AI-Powered Spatial Decision Support System untuk pengembangan produk UMKM Kota Banjar.

> ⚠️ Prototipe ini hanya berisi tampilan (HTML, CSS, dan JavaScript). Seluruh data adalah **data contoh (dummy)** yang dibangkitkan di browser. Batas wilayah, lokasi fasilitas, nama usaha, dan angka-angkanya **bukan data aktual**.

## Halaman

| File | Isi |
|---|---|
| `index.html` | **Modul 01 Dashboard**: KPI, filter wilayah/produk/kelas, grafik sebaran & tren, peta mini, ringkasan AI (simulasi), peringatan data, tabel LQ, radar ORAF, ranking prioritas A–D, progres intervensi, perbandingan antarwilayah |
| `peta.html` | **Modul 04 GIS Mapping**: 10 layer yang bisa diaktifkan/dinonaktifkan (batas kecamatan, desa, titik UMKM, heatmap, hexbin, klaster DBSCAN, fasilitas, pasar, jalan, wilayah prioritas), Buffer Analysis, Spatial Query, Cluster Profile, Overlay, dan insight spasial |
| `modul.html?m=…` | Halaman kerangka untuk modul lain (02–14) berisi daftar fitur yang direncanakan |

## Struktur

```
css/style.css      gaya tampilan
js/data.js         data contoh (dummy, seeded)
js/analysis.js     LQ, DBSCAN, hexbin, skor prioritas (ilustratif)
js/app.js          sidebar, topbar, menu
js/dashboard.js    logika dashboard
js/map.js          logika peta GIS
js/modul.js        halaman placeholder modul
```

## Menjalankan

Tidak perlu proses build. Buka `index.html` di browser, atau jalankan server statis:

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

Library dimuat dari CDN: Leaflet 1.9.4, Leaflet.heat, dan Chart.js 4. Basemap menggunakan Esri, OpenStreetMap, dan citra satelit Esri.

## Catatan

- Rumus LQ: `LQ_ij = (e_ij / e_j) / (E_i / E)`, dengan indikator jumlah UMKM.
- Bobot skor prioritas (ISODF + IRM) **masih ilustratif** karena definisi operasionalnya belum ditetapkan.
- Kedekatan spasial (klaster) tidak otomatis membuktikan adanya klaster ekonomi.
