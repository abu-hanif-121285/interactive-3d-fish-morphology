export interface MCQ {
  q: string;
  opts: string[];
  /** indeks jawaban benar pada opts */
  a: number;
  why: string;
  cat: 'eksternal' | 'internal' | 'umum';
  /** id bagian tubuh atau id materi untuk rekomendasi belajar */
  topik: string;
}

export const BANK: MCQ[] = [
  // ── eksternal
  { cat: 'eksternal', topik: 'sirip-ekor', q: 'Sirip yang berperan sebagai pendorong utama ketika ikan bergerak maju adalah …', opts: ['Sirip ekor', 'Sirip dada', 'Sirip punggung', 'Sirip perut'], a: 0, why: 'Kibasan sirip ekor ke kiri dan kanan mendorong air ke belakang sehingga tubuh ikan terdorong ke depan.' },
  { cat: 'eksternal', topik: 'gurat-sisi', q: 'Fungsi gurat sisi (linea lateralis) pada ikan adalah …', opts: ['Menyerap oksigen dari air', 'Merasakan getaran dan tekanan air', 'Mengatur daya apung', 'Mencerna makanan'], a: 1, why: 'Gurat sisi berisi sel peraba (neuromast) yang mendeteksi getaran, arus, dan perubahan tekanan air.' },
  { cat: 'eksternal', topik: 'operkulum', q: 'Lempeng tulang yang menutupi dan melindungi insang ikan bertulang sejati disebut …', opts: ['Sisik', 'Linea lateralis', 'Operkulum', 'Gelembung renang'], a: 2, why: 'Operkulum (tutup insang) melindungi insang sekaligus membantu memompa air melewatinya.' },
  { cat: 'eksternal', topik: 'sirip-dada', q: 'Sirip yang berpasangan pada ikan adalah …', opts: ['Sirip punggung dan sirip dubur', 'Sirip ekor dan sirip punggung', 'Sirip dubur dan sirip ekor', 'Sirip dada dan sirip perut'], a: 3, why: 'Sirip dada dan sirip perut berjumlah sepasang (kiri–kanan). Sirip punggung, dubur, dan ekor adalah sirip tunggal.' },
  { cat: 'eksternal', topik: 'lubang-hidung', q: 'Lubang hidung pada ikan berfungsi untuk …', opts: ['Mencium zat kimia yang terlarut dalam air', 'Menghirup udara dari permukaan', 'Mengeluarkan air dari insang', 'Mendengar suara'], a: 0, why: 'Lubang hidung ikan hanya untuk penciuman dan tidak terhubung dengan saluran pernapasan.' },
  { cat: 'eksternal', topik: 'sisik', q: 'Sisik tersusun seperti genting dengan ujung bebas mengarah ke ekor. Manfaat susunan ini adalah …', opts: ['Menambah berat tubuh', 'Mengurangi hambatan air saat berenang', 'Menyimpan cadangan makanan', 'Menghasilkan oksigen'], a: 1, why: 'Susunan searah aliran air, ditambah lapisan lendir, membuat tubuh licin sehingga gesekan dengan air kecil.' },
  { cat: 'eksternal', topik: 'sirip-punggung', q: 'Fungsi utama sirip punggung adalah …', opts: ['Menangkap makanan', 'Mendorong tubuh ke depan', 'Menjaga tubuh tetap tegak dan stabil', 'Membantu pernapasan'], a: 2, why: 'Sirip punggung bekerja seperti lunas perahu yang mencegah tubuh berguling.' },
  { cat: 'eksternal', topik: 'sisik', q: 'Ikan lele berbeda dari ikan mas dan nila karena tidak memiliki …', opts: ['Sirip dada', 'Insang', 'Sungut', 'Sisik'], a: 3, why: 'Tubuh lele hanya dilapisi kulit licin berlendir tanpa sisik.' },
  { cat: 'eksternal', topik: 'mata', q: 'Mata ikan memfokuskan bayangan dengan cara …', opts: ['Menggeser lensa maju-mundur', 'Mengubah bentuk lensa', 'Mengedipkan kelopak mata', 'Memutar bola mata'], a: 0, why: 'Lensa mata ikan bulat dan kaku, sehingga fokus diatur dengan menggeser lensa mendekati atau menjauhi retina.' },
  { cat: 'eksternal', topik: 'operkulum', q: 'Hiu tidak memiliki operkulum. Sebagai gantinya, hiu memiliki …', opts: ['Paru-paru', 'Lima pasang celah insang yang terbuka', 'Organ labirin', 'Dua gelembung renang'], a: 1, why: 'Pada hiu, setiap insang bermuara ke luar melalui celah insang tersendiri (umumnya 5 pasang).' },
  { cat: 'eksternal', topik: 'mulut', q: 'Mulut yang terletak di sisi bawah kepala (inferior) menunjukkan bahwa ikan tersebut biasanya mencari makan di …', opts: ['Permukaan air', 'Tengah perairan', 'Dasar perairan', 'Daratan'], a: 2, why: 'Mulut menghadap ke bawah memudahkan ikan mengambil makanan di dasar, seperti pada pari dan ikan sapu-sapu.' },
  // ── internal
  { cat: 'internal', topik: 'jantung', q: 'Jantung ikan memiliki ruang utama berupa …', opts: ['Dua serambi dan dua bilik', 'Dua serambi dan satu bilik', 'Satu serambi dan dua bilik', 'Satu serambi dan satu bilik'], a: 3, why: 'Jantung ikan beruang dua: satu serambi (atrium) dan satu bilik (ventrikel).' },
  { cat: 'internal', topik: 'sistem-peredaran-darah', q: 'Peredaran darah ikan disebut peredaran darah tunggal karena …', opts: ['Darah hanya sekali melewati jantung dalam satu kali edar', 'Ikan hanya memiliki satu pembuluh darah', 'Darah hanya mengalir ke insang', 'Jantungnya hanya berdenyut sekali'], a: 0, why: 'Jalurnya: jantung → insang → seluruh tubuh → jantung. Darah melewati jantung satu kali saja.' },
  { cat: 'internal', topik: 'gelembung-renang', q: 'Organ yang membuat ikan bertulang sejati dapat melayang, naik, dan turun tanpa banyak tenaga adalah …', opts: ['Ginjal', 'Gelembung renang', 'Hati', 'Gonad'], a: 1, why: 'Volume gas di gelembung renang mengubah massa jenis tubuh sehingga daya apung ikan dapat diatur.' },
  { cat: 'internal', topik: 'insang', q: 'Pertukaran oksigen dan karbon dioksida pada ikan terjadi di …', opts: ['Operkulum', 'Kerongkongan', 'Lembaran (filamen) insang', 'Gelembung renang'], a: 2, why: 'Filamen insang memiliki lamela tipis yang kaya kapiler darah sebagai tempat difusi gas.' },
  { cat: 'internal', topik: 'sistem-pencernaan', q: 'Urutan saluran pencernaan ikan yang benar adalah …', opts: ['Mulut – lambung – kerongkongan – usus – anus', 'Mulut – usus – lambung – anus', 'Mulut – kerongkongan – usus – lambung – anus', 'Mulut – faring – kerongkongan – lambung – usus – anus'], a: 3, why: 'Makanan bergerak dari mulut, faring, kerongkongan, lambung, usus, dan sisanya keluar melalui anus.' },
  { cat: 'internal', topik: 'ginjal', q: 'Fungsi ginjal pada ikan adalah …', opts: ['Menyaring zat sisa dan menjaga keseimbangan air serta garam', 'Menghasilkan empedu', 'Memompa darah', 'Menghasilkan sel telur'], a: 0, why: 'Ginjal adalah alat ekskresi dan osmoregulasi, penting bagi ikan air tawar maupun air laut.' },
  { cat: 'internal', topik: 'hati', q: 'Cairan empedu untuk mencerna lemak dihasilkan oleh …', opts: ['Lambung', 'Hati', 'Usus', 'Ginjal'], a: 1, why: 'Hati menghasilkan empedu yang kemudian dialirkan ke usus.' },
  { cat: 'internal', topik: 'gonad', q: 'Organ yang menghasilkan sel telur atau sperma pada ikan adalah …', opts: ['Ginjal', 'Hati', 'Gonad', 'Gelembung renang'], a: 2, why: 'Gonad berupa ovarium (betina) penghasil telur atau testis (jantan) penghasil sperma.' },
  { cat: 'internal', topik: 'otak', q: 'Bagian otak ikan yang mengatur keseimbangan dan koordinasi gerak adalah …', opts: ['Otak depan', 'Lobus penglihatan', 'Sumsum lanjutan', 'Otak kecil (serebelum)'], a: 3, why: 'Otak kecil mengoordinasikan gerak otot dan keseimbangan tubuh ketika berenang.' },
  { cat: 'internal', topik: 'jantung', q: 'Darah yang dipompa jantung ikan menuju insang adalah darah yang …', opts: ['Miskin oksigen', 'Kaya oksigen', 'Tidak mengandung karbon dioksida', 'Sudah disaring ginjal'], a: 0, why: 'Jantung ikan hanya dilewati darah miskin oksigen; darah baru menjadi kaya oksigen setelah melewati insang.' },
  { cat: 'internal', topik: 'hati', q: 'Hiu tidak memiliki gelembung renang. Organ yang membantu hiu tetap mengapung adalah …', opts: ['Lambung', 'Hati yang besar dan berminyak', 'Ginjal', 'Jantung'], a: 1, why: 'Minyak di hati hiu lebih ringan daripada air sehingga menambah daya apung.' },
  { cat: 'internal', topik: 'usus', q: 'Penyerapan sari makanan ke dalam darah terutama terjadi di …', opts: ['Lambung', 'Kerongkongan', 'Usus', 'Hati'], a: 2, why: 'Dinding usus menyerap sari makanan hasil pencernaan.' },
  // ── umum
  { cat: 'umum', topik: 'pengenalan', q: 'Ikan termasuk hewan poikiloterm (berdarah dingin), artinya …', opts: ['Darahnya selalu dingin', 'Tidak memiliki darah', 'Hanya hidup di air dingin', 'Suhu tubuhnya mengikuti suhu lingkungan'], a: 3, why: 'Suhu tubuh hewan poikiloterm berubah mengikuti suhu air di sekitarnya.' },
  { cat: 'umum', topik: 'klasifikasi', q: 'Kelompok ikan bertulang rawan (Chondrichthyes) adalah …', opts: ['Hiu dan pari', 'Mas dan nila', 'Lele dan gurami', 'Tuna dan ikan badut'], a: 0, why: 'Rangka hiu dan pari tersusun dari tulang rawan, bukan tulang keras.' },
  { cat: 'umum', topik: 'habitat', q: 'Bentuk tubuh torpedo (fusiform) pada tuna merupakan adaptasi untuk …', opts: ['Bersembunyi di celah karang', 'Berenang cepat di laut lepas', 'Hidup menempel di dasar', 'Bernapas di udara'], a: 1, why: 'Bentuk torpedo memperkecil hambatan air sehingga cocok untuk perenang cepat jarak jauh.' },
  { cat: 'umum', topik: 'perbedaan', q: 'Bagian berikut yang termasuk anatomi internal ikan adalah …', opts: ['Operkulum', 'Gurat sisi', 'Gelembung renang', 'Sirip dubur'], a: 2, why: 'Gelembung renang berada di dalam rongga tubuh. Operkulum, gurat sisi, dan sirip terlihat dari luar.' },
];

export const DRAG_EXT = ['mata', 'mulut', 'operkulum', 'sirip-punggung', 'sirip-dada', 'sirip-perut', 'sirip-dubur', 'sirip-ekor'];
export const DRAG_INT = ['otak', 'insang', 'jantung', 'hati', 'lambung', 'usus', 'gelembung-renang', 'gonad'];

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
