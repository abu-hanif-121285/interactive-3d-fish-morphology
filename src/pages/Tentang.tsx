import { Info } from 'lucide-react';
import { PageHead } from '../components/ui';

const KONTROL: [string, string, string, string][] = [
  ['Memutar model', 'Seret tombol kiri', 'Seret satu jari', '← → ↑ ↓'],
  ['Zoom', 'Roda gulir', 'Cubit dua jari', '+ dan −'],
  ['Menggeser', 'Seret tombol kanan, atau aktifkan “Geser”', 'Seret dua jari, atau aktifkan “Geser”', 'W A S D'],
  ['Putar otomatis', 'Tombol Putar 360°', 'Tombol Putar 360°', 'Spasi'],
  ['Reset tampilan', 'Tombol Reset', 'Tombol Reset', 'R atau 0'],
  ['Label', 'Tombol Label', 'Tombol Label', 'L'],
  ['Transparan / Potongan', 'Tombol di bilah alat', 'Tombol di bilah alat', 'T / C'],
  ['Menutup panel info', 'Tombol ✕', 'Tombol ✕', 'Esc'],
];

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="glass p-4 sm:p-5">
      <h3 className="mb-2 text-2xl font-extrabold text-aqua">{title}</h3>
      <div className="space-y-2 leading-relaxed text-foam">{children}</div>
    </section>
  );
}

export default function Tentang() {
  return (
    <div>
      <PageHead icon={<Info className="size-8" />} title="Tentang Aplikasi" sub="Morfologi Pisces 3D adalah media pembelajaran biologi untuk mengenal struktur tubuh, anatomi, dan fungsi organ ikan melalui eksplorasi model 3D." />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card title="Tujuan pembelajaran">
          <ul className="list-disc space-y-1 pl-5">
            <li>Mengenal 11 bagian luar tubuh ikan dan 11 organ serta sistem organ dalam.</li>
            <li>Menjelaskan fungsi setiap bagian tubuh dan kerja sama antarsistem organ.</li>
            <li>Membandingkan delapan jenis ikan dari kelompok bertulang sejati dan bertulang rawan.</li>
            <li>Menghubungkan bentuk tubuh dengan habitat dan cara hidup ikan.</li>
          </ul>
          <p>Sasaran: siswa SD, SMP, SMA, guru, dan masyarakat umum. Isi materi mengikuti pengetahuan biologi dan iktiologi dasar tingkat sekolah; guru disarankan memeriksa serta menyesuaikan kedalaman materi dengan jenjang kelas dan buku ajar yang dipakai.</p>
        </Card>

        <Card title="Tentang model 3D">
          <p>Seluruh model ikan dan organ di aplikasi ini <b>dibangun secara prosedural oleh kode</b> (Three.js): bentuk tubuh, sisik, sirip, dan organ dihitung dari parameter morfologi tiap spesies. Karena itu aplikasi tidak memerlukan berkas model eksternal dan dapat berjalan sepenuhnya secara offline.</p>
          <p>Model bersifat <b>skematis untuk pembelajaran</b>, bukan hasil pemindaian spesimen. Letak dan ukuran organ disederhanakan agar mudah dibedakan; tata letak organ ikan pari disusun melebar agar terlihat dari atas.</p>
          <p><b>Aset yang masih diperlukan</b> bila menginginkan tampilan fotorealistik: berkas GLB/GLTF hasil pemodelan atau pemindaian 3D untuk tiap spesies (ikan mas, nila, lele, gurami, tuna, hiu, ikan badut, pari) dengan organ dalam sebagai objek terpisah dan tekstur PBR. Berkas GLB dapat dicoba langsung melalui tombol <i>Muat GLB</i> di Laboratorium 3D, dan model bawaan dapat diekspor ke GLB dari halaman yang sama.</p>
        </Card>

        <section className="glass p-4 sm:p-5 xl:col-span-2">
          <h3 className="mb-2 text-2xl font-extrabold text-aqua">Cara mengendalikan model 3D</h3>
          <div className="thin-scroll overflow-x-auto rounded-2xl border border-aqua/30">
            <table className="w-full min-w-[640px] text-left">
              <thead className="bg-sea/60"><tr><th className="p-2.5">Aksi</th><th className="p-2.5">Mouse</th><th className="p-2.5">Layar sentuh</th><th className="p-2.5">Keyboard</th></tr></thead>
              <tbody>
                {KONTROL.map((r) => (
                  <tr key={r[0]} className="border-t border-aqua/20 bg-navy/50">
                    <th className="p-2.5 font-extrabold">{r[0]}</th><td className="p-2.5">{r[1]}</td><td className="p-2.5">{r[2]}</td>
                    <td className="p-2.5"><kbd className="rounded-lg border border-aqua/50 bg-abyss px-2 py-0.5 font-bold">{r[3]}</kbd></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-sm text-foam/85">Pintasan keyboard aktif setelah model 3D diklik atau difokuskan dengan tombol Tab.</p>
        </section>

        <Card title="Teknologi">
          <p>React, TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber, dan Drei. Ikon dari Lucide. Huruf Baloo 2 dan Nunito disertakan di dalam aplikasi.</p>
          <p>Ilustrasi bagian tubuh, gambar kuis, dan thumbnail galeri dirender langsung dari model 3D yang sama, sehingga selalu sesuai dengan spesies yang dipilih.</p>
          <p>Tidak ada API berbayar, pelacak, atau permintaan jaringan saat aplikasi digunakan. Nilai kuis dan kemajuan materi hanya disimpan di perangkat ini.</p>
        </Card>

        <Card title="Pemasangan & penggunaan offline">
          <p>Hasil <code className="rounded bg-abyss px-1.5">npm run build</code> adalah satu berkas <code className="rounded bg-abyss px-1.5">dist/index.html</code> yang sudah memuat seluruh kode, gambar, dan huruf.</p>
          <ul className="list-disc space-y-1 pl-5">
            <li><b>GitHub Pages:</b> unggah <code className="rounded bg-abyss px-1.5">index.html</code> ke cabang yang dipublikasikan. Navigasi memakai tanda pagar (#) sehingga tidak perlu pengaturan server.</li>
            <li><b>Offline:</b> salin berkas ke komputer atau flashdisk lalu buka dengan peramban modern (Chrome, Edge, Firefox, Safari).</li>
            <li><b>Perangkat:</b> membutuhkan dukungan WebGL. Pada ponsel, kepadatan piksel dibatasi agar tetap lancar.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
