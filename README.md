# Arief Maulana — Portfolio

Portfolio pribadi Arief Maulana, full-stack developer dari Bandung. Beranda, About, dan Contact dibangun sebagai tur scroll di dalam scene 3D (Three.js + GSAP ScrollTrigger); halaman karya dan detail proyek tampil sebagai halaman editorial biasa.

## Isi

- Tur scroll 3D bilingual (Indonesia/Inggris) dengan mode gelap, pengaturan animasi, kualitas grafis, dan audio latar.
- Galeri karya dan halaman detail tiap proyek, dengan tautan ke situs publik atau repositori GitHub.
- Formulir kontak yang menyiapkan draf email di aplikasi email pengunjung.
- Panduan portfolio berbasis kata kunci dan FAQ.
- Metadata SEO, Open Graph, Twitter Card, schema `Person`/`WebSite` (di `index.html`) dan `CollectionPage` (disuntikkan oleh `SEOHead`), sitemap, dan web manifest.

## Menjalankan secara lokal

```bash
npm ci
npm run dev
```

Untuk pemeriksaan produksi:

```bash
npm run lint
node --test src/utils/tour.test.js
npm run build
```

## Sumber konten

Daftar karya ada di [`src/data/projects.js`](src/data/projects.js), teks dua bahasa di [`src/data/translations.js`](src/data/translations.js). Saat memperbarui portofolio, utamakan tautan, deskripsi, dan teknologi yang bisa dibuktikan dari repositori atau proyek yang telah dipublikasikan.
