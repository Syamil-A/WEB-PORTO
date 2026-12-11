# Ahsan Syamil | Portfolio

Portofolio pribadi dengan tema **Ivory Burgundy** (Light) dan **Espresso Burgundy** (Dark) dalam 3 bahasa (**ID / EN / FR**).

## Jalankan di Komputer

```bash
npm install
npm run dev
```

Buka alamat lokal yang muncul di terminal (biasanya `http://localhost:5173`).

Untuk build produksi ke folder `dist/`:

```bash
npm run build
```

## Paling Sering Diedit (Cukup 3 Lokasi Ini)

1. **Ganti profil, bio, skill, daftar proyek, link sosial, atau nama maskot**: buka `src/01-data/edit-konten.ts`.
2. **Ganti foto / gambar preview proyek**: taruh file di `public/images/` (foto Easter Egg: `public/images/syamil-photo.jpg`, preview proyek: `public/images/moneta-preview.webp`).
3. **Ganti warna tema Light / Dark**: buka `src/03-styles/index.css` baris `8-19` (Light) dan `105-116` (Dark).

## Cara Rilis Proyek 02 / Tambah Proyek Baru

1. Simpan screenshot proyek di `public/images/nama-proyek.webp`.
2. Buka `src/01-data/edit-konten.ts`, cari `PROYEK`, lalu ubah blok `project-02` jadi seperti ini:

```ts
{
  id: 'project-02',
  index: '02',
  status: 'published',
  year: '2026',
  title: { id: 'Nama Proyek', en: 'Project Name', fr: 'Nom du projet' },
  summary: { id: 'Ringkasan ID', en: 'EN summary', fr: 'Résumé FR' },
  tags: {
    id: ['HTML5', 'CSS3', 'JavaScript'],
    en: ['HTML5', 'CSS3', 'JavaScript'],
    fr: ['HTML5', 'CSS3', 'JavaScript'],
  },
  previewImage: './images/nama-proyek.webp',
  previewAlt: { id: 'Preview proyek', en: 'Project preview', fr: 'Aperçu' },
  liveUrl: 'https://syamil-a.github.io/nama-proyek/',
  repoUrl: 'https://github.com/Syamil-A/nama-proyek',
}
```

## Peta Folder `src/`

| File | Tugasnya |
| :--- | :--- |
| `src/01-data/edit-konten.ts` | **File utama buat kamu edit**: profil, skill, proyek, sosial, foto rahasia |
| `src/01-data/portfolio.ts` | Teks tombol UI, label aksesibilitas, dan dialog/sprite maskot |
| `src/02-components/FloatingHeader.tsx` | Navbar pill atas, menu bahasa (`ID/EN/FR`), dan tombol tema |
| `src/02-components/PendulumText.tsx` | Judul gantung `Ahsan Syamil` yang bergoyang saat disentuh/diklik |
| `src/02-components/AboutSection.tsx` | Bagian Tentang Syamil + daftar skill |
| `src/02-components/ProjectsShowcase.tsx` | Kartu proyek 3D bertumpuk (`CardSwap`) + navigasi slide |
| `src/02-components/SocialsSection.tsx` | Daftar tautan GitHub, Instagram, dan tombol salin Discord |
| `src/02-components/EasterEggModal.tsx` | Popup foto rahasia saat tombol kamera kanan bawah diklik |
| `src/02-components/MascotCompanion.tsx` | Maskot pixel kiri bawah (bisa diklik & ditahan untuk digeser) |
| `src/02-components/ScrollMorphIndicator.tsx` | Panah scroll bawah yang melompat ke navbar saat pindah halaman |
| `src/02-components/Magnetic.tsx`, `TiltFrame.tsx`, `RollingText.tsx`, `SlidingNumber.tsx` | Efek gerak kecil (magnet tombol, tilt kartu, teks gulung, angka odometer) |
| `src/03-styles/index.css` | Warna tema Light/Dark dan seluruh animasi CSS |
| `src/04-core/App.tsx` | Penggabung 4 bagian utama + pengatur scroll antar-halaman |
| `src/04-core/storage.ts` | Penyimpan pilihan tema & bahasa di `localStorage` |
