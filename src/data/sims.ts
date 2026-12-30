export interface SimStage {
  judul: string;
  teks: string;
  dur: number;
  part?: string;
  flex?: Record<string, number>;
  pose?: { yaw: number; pitch: number };
  swim?: number;
}

export interface SimDef {
  id: string;
  judul: string;
  ringkas: string;
  tujuan: string;
  kind: '3d' | '2d';
  view: { internal: boolean; cut: number; opacity: number; swim: number };
  stages: SimStage[];
  legenda: [string, string][];
}

export const SIMS: SimDef[] = [
  {
    id: 'napas', judul: 'Cara Ikan Bernapas', ringkas: 'Pompa mulut dan operkulum mengalirkan air melewati insang.', kind: '3d',
    tujuan: 'Mengamati urutan gerak mulut dan operkulum yang membuat air mengalir satu arah melewati insang.',
    view: { internal: true, cut: 0, opacity: 0.2, swim: 0.2 },
    legenda: [['#7df3ff', 'Air kaya oksigen'], ['#3f74c9', 'Air miskin oksigen'], ['#e0263c', 'Insang']],
    stages: [
      { judul: 'Mulut terbuka', teks: 'Operkulum menutup dan rongga mulut membesar. Tekanan di dalam mulut turun sehingga air kaya oksigen terisap masuk.', dur: 3.2, part: 'mulut', flex: { mulut: 3.2, operkulum: 0.2 } },
      { judul: 'Air didorong ke insang', teks: 'Mulut menutup dan dasar mulut terangkat. Air terdorong ke belakang menuju lengkung dan lembaran insang.', dur: 3.2, part: 'insang', flex: { mulut: 0.4, operkulum: 0.6 } },
      { judul: 'Pertukaran gas', teks: 'Di lembaran insang, oksigen berdifusi dari air ke dalam darah, sedangkan karbon dioksida berpindah dari darah ke air.', dur: 3.6, part: 'insang', flex: { insang: 3 } },
      { judul: 'Operkulum terbuka', teks: 'Tutup insang membuka. Air yang oksigennya sudah diambil keluar melalui celah insang di belakang operkulum.', dur: 3.2, part: 'operkulum', flex: { operkulum: 4, mulut: 0.3 } },
    ],
  },
  {
    id: 'arus', judul: 'Aliran Air Melewati Insang', ringkas: 'Tampilan mikroskopis: pertukaran gas lawan arus di lamela.', kind: '2d',
    tujuan: 'Memahami mengapa aliran air dan darah yang berlawanan arah membuat penyerapan oksigen sangat efisien.',
    view: { internal: true, cut: 1, opacity: 1, swim: 0.2 },
    legenda: [['#8fe9ff', 'Aliran air'], ['#ff4a5c', 'Darah kaya O₂'], ['#6a4bd0', 'Darah miskin O₂'], ['#fff27a', 'Molekul O₂']],
    stages: [
      { judul: 'Air mengalir di antara lamela', teks: 'Air dari mulut mengalir melewati celah sempit di antara lamela (lipatan tipis pada filamen insang).', dur: 4 },
      { judul: 'Darah mengalir berlawanan arah', teks: 'Di dalam lamela, darah di kapiler mengalir berlawanan arah dengan aliran air. Inilah yang disebut sistem lawan arus.', dur: 4 },
      { judul: 'Oksigen terus berdifusi', teks: 'Di setiap titik, kadar O₂ air selalu sedikit lebih tinggi daripada kadar O₂ darah, sehingga oksigen terus berpindah ke darah.', dur: 4.5 },
      { judul: 'Hasil: efisiensi tinggi', teks: 'Darah meninggalkan insang dengan kadar oksigen tinggi. Bandingkan dengan mode “Searah”: pertukaran berhenti saat kadar keduanya sama (±50%).', dur: 4.5 },
    ],
  },
  {
    id: 'sirip', judul: 'Gerak Sirip Saat Berenang', ringkas: 'Peran setiap sirip: mendorong, menstabilkan, dan mengemudi.', kind: '3d',
    tujuan: 'Mengenali peran sirip ekor, punggung, dubur, dada, dan perut ketika ikan berenang.',
    view: { internal: false, cut: 0, opacity: 1, swim: 1.2 },
    legenda: [['#bfefff', 'Aliran air melewati tubuh'], ['#ffc93c', 'Sirip yang sedang dibahas']],
    stages: [
      { judul: 'Sirip ekor — pendorong', teks: 'Otot tubuh mengibaskan ekor ke kiri dan kanan. Sirip ekor mendorong air ke belakang sehingga ikan melaju ke depan.', dur: 4.5, part: 'sirip-ekor', swim: 1.7 },
      { judul: 'Sirip punggung — penyeimbang', teks: 'Sirip punggung berdiri tegak seperti lunas perahu sehingga tubuh tidak berguling ketika ekor mengibas.', dur: 4, part: 'sirip-punggung', swim: 1.1 },
      { judul: 'Sirip dubur — penstabil belakang', teks: 'Sirip dubur bekerja bersama sirip punggung menjaga bagian belakang tubuh tetap lurus dan stabil.', dur: 4, part: 'sirip-dubur', swim: 1.1 },
      { judul: 'Sirip dada — kemudi', teks: 'Sirip dada dikembangkan satu sisi untuk berbelok, atau keduanya sekaligus untuk mengerem dan mengatur arah naik-turun.', dur: 4.5, part: 'sirip-dada', flex: { 'sirip-dada': 3.2 }, pose: { yaw: 0.55, pitch: 0 }, swim: 0.9 },
      { judul: 'Sirip perut — pengatur posisi', teks: 'Sirip perut menjaga keseimbangan saat ikan menanjak, menukik, atau berhenti di tempat.', dur: 4.5, part: 'sirip-perut', flex: { 'sirip-perut': 3.2 }, pose: { yaw: 0, pitch: 0.28 }, swim: 0.8 },
    ],
  },
  {
    id: 'cerna', judul: 'Proses Pencernaan', ringkas: 'Ikuti perjalanan makanan dari mulut sampai anus.', kind: '3d',
    tujuan: 'Mengurutkan organ pencernaan ikan dan menjelaskan apa yang terjadi pada makanan di tiap organ.',
    view: { internal: true, cut: 1, opacity: 1, swim: 0.12 },
    legenda: [['#d99a3e', 'Makanan'], ['#5e4320', 'Sisa makanan'], ['#f0b45f', 'Lambung'], ['#f39c9c', 'Usus']],
    stages: [
      { judul: 'Mulut dan faring', teks: 'Makanan ditangkap mulut dan ditelan. Tapis insang mencegah makanan lolos keluar lewat celah insang.', dur: 2.6, part: 'sistem-pencernaan' },
      { judul: 'Kerongkongan', teks: 'Kerongkongan (esofagus) yang pendek dan elastis menyalurkan makanan ke lambung.', dur: 2.6, part: 'sistem-pencernaan' },
      { judul: 'Lambung', teks: 'Makanan ditampung dan diaduk. Asam lambung dan enzim pepsin mulai memecah protein.', dur: 4.2, part: 'lambung' },
      { judul: 'Usus', teks: 'Empedu dari hati dan enzim pankreas menyelesaikan pencernaan. Sari makanan diserap dinding usus ke dalam darah.', dur: 9, part: 'usus' },
      { judul: 'Anus', teks: 'Sisa makanan yang tidak tercerna dikeluarkan melalui anus di depan sirip dubur.', dur: 1.8, part: 'sistem-pencernaan' },
    ],
  },
  {
    id: 'darah', judul: 'Peredaran Darah Ikan', ringkas: 'Peredaran tunggal: jantung → insang → tubuh → jantung.', kind: '3d',
    tujuan: 'Menjelaskan jalur peredaran darah tunggal dan perubahan kadar oksigen darah di insang.',
    view: { internal: true, cut: 0, opacity: 0.18, swim: 0.15 },
    legenda: [['#ff3348', 'Darah kaya oksigen'], ['#5a6cff', 'Darah miskin oksigen']],
    stages: [
      { judul: 'Jantung memompa', teks: 'Bilik jantung berkontraksi dan mendorong darah miskin oksigen ke aorta ventral menuju insang.', dur: 4, part: 'jantung' },
      { judul: 'Insang: darah mengikat oksigen', teks: 'Di kapiler insang, darah melepas karbon dioksida dan mengikat oksigen. Warna partikel berubah dari biru menjadi merah.', dur: 4.5, part: 'insang' },
      { judul: 'Aorta dorsal ke seluruh tubuh', teks: 'Darah kaya oksigen langsung mengalir lewat aorta dorsal ke otak, otot, dan organ dalam tanpa kembali dulu ke jantung.', dur: 5, part: 'sistem-peredaran-darah' },
      { judul: 'Vena kembali ke jantung', teks: 'Setelah oksigen diserahkan ke jaringan, darah miskin oksigen kembali ke jantung melalui vena. Satu kali edar, darah hanya sekali melewati jantung.', dur: 5, part: 'sistem-peredaran-darah' },
    ],
  },
  {
    id: 'gelembung', judul: 'Fungsi Gelembung Renang', ringkas: 'Atur volume gas dan lihat ikan naik, turun, atau melayang.', kind: '3d',
    tujuan: 'Menghubungkan volume gas di gelembung renang dengan massa jenis tubuh dan posisi ikan di dalam air.',
    view: { internal: true, cut: 0, opacity: 0.22, swim: 0.45 },
    legenda: [['#eef0fb', 'Gelembung renang'], ['#bfefff', 'Gelembung udara di air']],
    stages: [
      { judul: 'Gas ditambah → ikan naik', teks: 'Gas dari darah dilepaskan ke gelembung renang. Volume tubuh bertambah, massa jenisnya menjadi lebih kecil daripada air, dan ikan terangkat.', dur: 5, part: 'gelembung-renang' },
      { judul: 'Gas dikurangi → ikan turun', teks: 'Gas diserap kembali ke darah. Gelembung mengecil, massa jenis tubuh menjadi lebih besar daripada air, dan ikan tenggelam perlahan.', dur: 6, part: 'gelembung-renang' },
      { judul: 'Seimbang → ikan melayang', teks: 'Saat massa jenis tubuh sama dengan air, ikan melayang di kedalaman tertentu tanpa perlu banyak menggerakkan sirip.', dur: 5, part: 'gelembung-renang' },
    ],
  },
];

export const simById = (id: string | null) => SIMS.find((s) => s.id === id) ?? SIMS[0];
