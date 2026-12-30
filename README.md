# Morfologi Pisces 3D

Media pembelajaran biologi interaktif untuk mempelajari morfologi dan anatomi ikan melalui model 3D.

Created by **Wiyanto Abu Hanif**

## Menjalankan

```bash
npm install
npm run dev      # pengembangan
npm run build    # menghasilkan dist/index.html (satu berkas, bisa dibuka offline)
```

Hasil build adalah satu berkas `dist/index.html` yang memuat seluruh kode, gambar, dan huruf.
Untuk GitHub Pages cukup unggah berkas tersebut; navigasi memakai hash (`#/materi`, `#/kuis`, …).

## Struktur kode

```
src/
  App.tsx                 kerangka aplikasi: latar, menu, perutean hash
  lib/app.tsx             konteks aplikasi, daftar menu, penyimpanan nilai
  data/
    species.ts            8 spesies: informasi biologi + parameter morfologi model 3D
    parts.ts              22 bagian tubuh (11 eksternal, 11 internal)
    lessons.ts            6 materi pembelajaran
    sims.ts               6 simulasi dan tahap-tahapnya
    quiz.ts               bank soal
  three/
    fish.ts               pembangun model ikan prosedural (tubuh, sirip, mata, operkulum, …)
    organs.ts             organ dalam + jalur partikel simulasi
    geo.ts                utilitas geometri dan penyisipan shader (renang, lentur sirip, potongan)
    textures.ts           tekstur kanvas: sisik, sirip, otot
    env.ts                pencahayaan dan lingkungan pantulan bawah laut
    snapshot.ts           perender luar layar: thumbnail, ilustrasi bagian tubuh, tampak samping
  components/
    FishStage.tsx         panggung 3D (React Three Fiber): kontrol, hotspot, partikel, ukur
    Explorer.tsx          penjelajah anatomi: tab, bilah alat, panel informasi
    GillExchange.tsx      simulasi 2D pertukaran gas lawan arus
    ui.tsx                komponen kecil bersama
  pages/                  Beranda, Materi, Simulasi, Kuis, Galeri, Lab, Tentang
```

## Menambah spesies

Tambahkan satu entri pada `src/data/species.ts`. Bentuk tubuh ditentukan oleh profil `top`, `bot`,
dan `wid`; sirip oleh `dorsal`, `anal`, `caudal`, `pectoral`, dan `pelvic`; warna oleh `skin` dan `fin`.
Organ dalam, hotspot, simulasi, thumbnail, dan ilustrasi kuis dibuat otomatis dari parameter tersebut.

## Catatan aset 3D

Model dibangun secara prosedural (tanpa berkas GLB eksternal) dan bersifat skematis untuk pembelajaran.
Model bawaan dapat diekspor ke GLB, dan berkas GLB/GLTF sendiri dapat dimuat, melalui halaman
Laboratorium 3D. Untuk tampilan fotorealistik masih diperlukan model GLB hasil pemodelan atau
pemindaian tiap spesies dengan organ dalam sebagai objek terpisah.
