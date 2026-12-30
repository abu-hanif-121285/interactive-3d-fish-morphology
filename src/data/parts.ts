export type PartGroup = 'eksternal' | 'internal';

export interface Part {
  id: string;
  nama: string;
  istilah: string;
  group: PartGroup;
  sistem: string;
  fungsi: string;
  penjelasan: string;
  fakta: string;
  /** simulasi terkait */
  sim?: string;
  /** materi terkait */
  materi: string;
  /** posisi label relatif terhadap titik hotspot (px) */
  off: [number, number];
  /** jarak kamera ilustrasi (relatif panjang tubuh) */
  zoom: number;
}

export const PARTS: Part[] = [
  // ───────── ANATOMI EKSTERNAL
  { id: 'mata', nama: 'Mata', istilah: 'Oculus', group: 'eksternal', sistem: 'Alat indra', off: [-14, -74], zoom: 0.28, materi: 'struktur',
    fungsi: 'Alat penglihatan untuk mengenali makanan, pemangsa, dan lingkungan sekitar.',
    penjelasan: 'Mata ikan tidak memiliki kelopak dan selalu terbuka. Lensanya berbentuk bulat seperti kelereng; untuk memfokuskan bayangan, lensa digeser maju-mundur, bukan diubah bentuknya seperti pada manusia.',
    fakta: 'Karena letaknya di sisi kepala, banyak ikan dapat melihat hampir ke segala arah tanpa menoleh.' },
  { id: 'mulut', nama: 'Mulut', istilah: 'Rima oris', group: 'eksternal', sistem: 'Sistem pencernaan', off: [-38, 54], zoom: 0.3, sim: 'napas', materi: 'struktur',
    fungsi: 'Mengambil makanan sekaligus menjadi pintu masuk air untuk pernapasan.',
    penjelasan: 'Letak dan bentuk mulut menunjukkan cara makan ikan: mulut di ujung (terminal) untuk menyambar makanan di depan, menghadap ke atas (superior) untuk makanan di permukaan, dan di bawah (inferior) untuk makanan di dasar.',
    fakta: 'Setiap kali ikan membuka mulut, air ikut masuk dan didorong melewati insang.' },
  { id: 'lubang-hidung', nama: 'Lubang Hidung', istilah: 'Nares', group: 'eksternal', sistem: 'Alat indra', off: [-16, -118], zoom: 0.26, materi: 'struktur',
    fungsi: 'Alat penciuman untuk mendeteksi zat kimia yang terlarut di dalam air.',
    penjelasan: 'Lubang hidung ikan berupa kantong kecil berisi sel pembau. Berbeda dengan manusia, lubang hidung ikan tidak terhubung ke rongga mulut dan tidak digunakan untuk bernapas.',
    fakta: 'Ikan salmon dapat menemukan kembali sungai tempat ia menetas hanya dengan mengenali baunya.' },
  { id: 'operkulum', nama: 'Operkulum', istilah: 'Operculum (tutup insang)', group: 'eksternal', sistem: 'Sistem pernapasan', off: [-96, 78], zoom: 0.42, sim: 'napas', materi: 'struktur',
    fungsi: 'Melindungi insang dan membantu memompa air agar terus mengalir melewati insang.',
    penjelasan: 'Operkulum adalah lempeng tulang pipih di sisi kepala. Saat mulut menutup, operkulum membuka sehingga air yang telah melewati insang keluar. Gerak bergantian ini membuat air selalu mengalir satu arah.',
    fakta: 'Kecepatan buka-tutup operkulum dapat dipakai untuk mengukur laju pernapasan ikan.' },
  { id: 'sisik', nama: 'Sisik', istilah: 'Squama', group: 'eksternal', sistem: 'Penutup tubuh', off: [-52, 58], zoom: 0.4, materi: 'struktur',
    fungsi: 'Melindungi tubuh dari luka, parasit, dan infeksi serta mengurangi gesekan dengan air.',
    penjelasan: 'Sisik tersusun bertumpuk seperti genting dengan ujung bebas mengarah ke ekor, dan dilapisi lendir. Tipe sisik antara lain sikloid (tepi halus), ktenoid (tepi bergerigi), ganoid, dan plakoid pada hiu dan pari.',
    fakta: 'Sisik memiliki lingkaran pertumbuhan seperti cincin pohon yang dapat dipakai untuk memperkirakan umur ikan.' },
  { id: 'sirip-punggung', nama: 'Sirip Punggung', istilah: 'Pinna dorsalis', group: 'eksternal', sistem: 'Alat gerak', off: [20, -54], zoom: 0.62, sim: 'sirip', materi: 'struktur',
    fungsi: 'Menjaga tubuh tetap tegak dan stabil sehingga ikan tidak berguling saat berenang.',
    penjelasan: 'Sirip punggung termasuk sirip tunggal. Sirip ini disokong jari-jari keras (duri) dan jari-jari lunak. Pada sebagian ikan, jari-jari keras dapat ditegakkan sebagai alat pertahanan.',
    fakta: 'Fungsinya mirip lunas pada perahu: mencegah tubuh oleng ke kiri dan kanan.' },
  { id: 'sirip-dada', nama: 'Sirip Dada', istilah: 'Pinna pectoralis', group: 'eksternal', sistem: 'Alat gerak', off: [-76, 112], zoom: 0.5, sim: 'sirip', materi: 'struktur',
    fungsi: 'Mengemudi, berbelok, mengerem, serta mengatur gerak naik dan turun.',
    penjelasan: 'Sirip dada adalah sirip berpasangan yang terletak di belakang operkulum. Secara evolusi, sirip ini sepadan (homolog) dengan kaki depan hewan darat.',
    fakta: 'Ikan terbang memakai sirip dadanya yang sangat lebar untuk meluncur di atas permukaan laut.' },
  { id: 'sirip-perut', nama: 'Sirip Perut', istilah: 'Pinna ventralis (pelvic)', group: 'eksternal', sistem: 'Alat gerak', off: [36, 84], zoom: 0.5, sim: 'sirip', materi: 'struktur',
    fungsi: 'Menjaga keseimbangan, membantu berhenti, dan mengatur posisi tubuh.',
    penjelasan: 'Sirip perut adalah sirip berpasangan di sisi bawah tubuh dan sepadan dengan kaki belakang hewan darat. Letaknya berbeda-beda pada tiap kelompok ikan.',
    fakta: 'Pada ikan gurami, sirip perut berubah menjadi benang panjang yang berfungsi sebagai peraba.' },
  { id: 'sirip-dubur', nama: 'Sirip Dubur', istilah: 'Pinna analis', group: 'eksternal', sistem: 'Alat gerak', off: [26, 60], zoom: 0.5, sim: 'sirip', materi: 'struktur',
    fungsi: 'Menstabilkan tubuh bagian belakang saat berenang, bekerja sama dengan sirip punggung.',
    penjelasan: 'Sirip dubur adalah sirip tunggal yang terletak di belakang anus pada sisi bawah tubuh. Bersama sirip punggung, sirip ini mencegah tubuh berputar pada sumbunya.',
    fakta: 'Pada ikan gupi jantan, sirip dubur berubah menjadi gonopodium untuk pembuahan internal.' },
  { id: 'sirip-ekor', nama: 'Sirip Ekor', istilah: 'Pinna caudalis', group: 'eksternal', sistem: 'Alat gerak', off: [20, -78], zoom: 0.62, sim: 'sirip', materi: 'struktur',
    fungsi: 'Pendorong utama untuk bergerak maju sekaligus kemudi.',
    penjelasan: 'Kibasan sirip ekor ke kiri dan kanan mendorong air ke belakang sehingga tubuh ikan terdorong maju. Bentuknya menunjukkan gaya renang: bercagak atau bulan sabit untuk perenang cepat, membulat untuk manuver lincah.',
    fakta: 'Sirip ekor bulan sabit pada tuna membuatnya mampu berenang cepat tanpa cepat lelah.' },
  { id: 'gurat-sisi', nama: 'Gurat Sisi', istilah: 'Linea lateralis', group: 'eksternal', sistem: 'Alat indra', off: [76, -62], zoom: 0.45, materi: 'struktur',
    fungsi: 'Merasakan getaran, arus, dan perubahan tekanan air di sekitar tubuh.',
    penjelasan: 'Gurat sisi adalah deretan pori kecil di sisi tubuh yang terhubung dengan sel-sel peraba (neuromast). Dengan indra ini ikan dapat mengetahui benda atau hewan lain di dekatnya walau air keruh atau gelap.',
    fakta: 'Berkat gurat sisi, ribuan ikan dapat berenang bergerombol dengan rapi tanpa saling bertabrakan.' },

  // ───────── ANATOMI INTERNAL
  { id: 'otak', nama: 'Otak', istilah: 'Encephalon', group: 'internal', sistem: 'Sistem saraf', off: [-34, -78], zoom: 1, materi: 'organ',
    fungsi: 'Pusat pengatur seluruh kegiatan tubuh, gerak, keseimbangan, dan pengolahan informasi dari alat indra.',
    penjelasan: 'Otak ikan terdiri atas lima bagian: otak depan (penciuman), otak tengah (penglihatan), otak kecil (keseimbangan dan koordinasi gerak), otak antara, dan sumsum lanjutan yang bersambung dengan sumsum tulang belakang.',
    fakta: 'Lobus penglihatan pada otak tengah biasanya merupakan bagian otak ikan yang paling besar.' },
  { id: 'insang', nama: 'Insang', istilah: 'Branchia', group: 'internal', sistem: 'Sistem pernapasan', off: [-108, -8], zoom: 1, sim: 'napas', materi: 'organ',
    fungsi: 'Alat pernapasan untuk menyerap oksigen yang terlarut dalam air dan membuang karbon dioksida.',
    penjelasan: 'Insang terdiri atas lengkung insang, tapis insang, dan lembaran (filamen) insang yang kaya pembuluh darah. Ketika air masuk melalui mulut dan melewati insang, oksigen berdifusi ke dalam darah, sedangkan karbon dioksida dilepaskan ke air.',
    fakta: 'Aliran darah di insang berlawanan arah dengan aliran air sehingga hingga 80% oksigen dapat diserap.' },
  { id: 'jantung', nama: 'Jantung', istilah: 'Cor', group: 'internal', sistem: 'Sistem peredaran darah', off: [-86, 62], zoom: 1, sim: 'darah', materi: 'organ',
    fungsi: 'Memompa darah ke insang lalu ke seluruh tubuh.',
    penjelasan: 'Jantung ikan memiliki dua ruang utama, yaitu satu serambi (atrium) dan satu bilik (ventrikel), didahului sinus venosus dan diikuti bulbus/konus arteriosus. Darah yang melewati jantung adalah darah miskin oksigen.',
    fakta: 'Peredaran darah ikan disebut tunggal karena darah hanya satu kali melewati jantung dalam satu kali edar.' },
  { id: 'hati', nama: 'Hati', istilah: 'Hepar', group: 'internal', sistem: 'Sistem pencernaan', off: [-44, 112], zoom: 1, sim: 'cerna', materi: 'organ',
    fungsi: 'Menghasilkan empedu untuk mencerna lemak, menyimpan cadangan makanan, dan menetralkan racun.',
    penjelasan: 'Hati adalah kelenjar pencernaan terbesar, berwarna merah kecokelatan, dan terletak di bagian depan rongga perut. Empedu yang dihasilkan disimpan di kantong empedu lalu dialirkan ke usus.',
    fakta: 'Minyak ikan yang kaya vitamin A dan D berasal dari hati ikan, misalnya hati ikan kod.' },
  { id: 'lambung', nama: 'Lambung', istilah: 'Ventriculus', group: 'internal', sistem: 'Sistem pencernaan', off: [44, 132], zoom: 1, sim: 'cerna', materi: 'organ',
    fungsi: 'Menampung makanan dan mencernanya secara kimiawi dengan asam dan enzim.',
    penjelasan: 'Makanan dari kerongkongan masuk ke lambung yang berbentuk kantong. Dinding lambung menghasilkan asam lambung dan enzim pepsin untuk memecah protein sebelum makanan diteruskan ke usus.',
    fakta: 'Tidak semua ikan berlambung. Ikan mas dan kerabatnya mencerna makanan langsung di usus.' },
  { id: 'usus', nama: 'Usus', istilah: 'Intestinum', group: 'internal', sistem: 'Sistem pencernaan', off: [96, 88], zoom: 1, sim: 'cerna', materi: 'organ',
    fungsi: 'Menyelesaikan pencernaan dan menyerap sari makanan ke dalam darah.',
    penjelasan: 'Usus berupa saluran panjang yang berkelok-kelok. Di sini makanan dicerna oleh enzim dari pankreas dan empedu dari hati, kemudian sari makanan diserap. Sisa makanan dikeluarkan melalui anus.',
    fakta: 'Ikan pemakan tumbuhan memiliki usus jauh lebih panjang daripada ikan pemakan daging.' },
  { id: 'ginjal', nama: 'Ginjal', istilah: 'Ren', group: 'internal', sistem: 'Sistem ekskresi', off: [64, -96], zoom: 1, materi: 'organ',
    fungsi: 'Menyaring zat sisa dari darah dan menjaga keseimbangan air serta garam tubuh (osmoregulasi).',
    penjelasan: 'Ginjal ikan berbentuk memanjang, berwarna merah tua, dan menempel di bawah tulang belakang. Ikan air tawar mengeluarkan banyak urine encer, sedangkan ikan laut mengeluarkan sedikit urine pekat.',
    fakta: 'Ikan air tawar hampir tidak pernah minum, sedangkan ikan laut terus-menerus minum air laut.' },
  { id: 'gelembung-renang', nama: 'Gelembung Renang', istilah: 'Vesica natatoria', group: 'internal', sistem: 'Alat hidrostatik', off: [132, -64], zoom: 1, sim: 'gelembung', materi: 'organ',
    fungsi: 'Mengatur daya apung sehingga ikan dapat naik, turun, atau melayang tanpa banyak tenaga.',
    penjelasan: 'Gelembung renang adalah kantong berisi gas di bawah tulang belakang. Jika gas ditambah, tubuh ikan menjadi lebih ringan dari air dan naik. Jika gas dikurangi, ikan turun. Hanya ikan bertulang sejati yang memilikinya.',
    fakta: 'Pada beberapa ikan, gelembung renang juga dipakai untuk menghasilkan dan memperkuat suara.' },
  { id: 'gonad', nama: 'Gonad', istilah: 'Ovarium / Testis', group: 'internal', sistem: 'Sistem reproduksi', off: [150, 14], zoom: 1, materi: 'organ',
    fungsi: 'Menghasilkan sel kelamin: telur pada betina (ovarium) dan sperma pada jantan (testis).',
    penjelasan: 'Gonad terletak di rongga perut bagian atas-belakang. Ovarium ikan betina yang matang berwarna kuning-jingga dan berbutir (telur), sedangkan testis ikan jantan berwarna putih susu dan halus.',
    fakta: 'Seekor ikan tuna betina dapat menghasilkan jutaan telur dalam sekali pemijahan.' },
  { id: 'sistem-pencernaan', nama: 'Sistem Pencernaan', istilah: 'Systema digestorium', group: 'internal', sistem: 'Sistem pencernaan', off: [130, 50], zoom: 1, sim: 'cerna', materi: 'organ',
    fungsi: 'Mengolah makanan menjadi sari makanan yang dapat diserap tubuh dan membuang sisanya.',
    penjelasan: 'Saluran pencernaan ikan berurutan: mulut → faring → kerongkongan → lambung → usus → anus. Kelenjar pencernaannya adalah hati (penghasil empedu) dan pankreas (penghasil enzim).',
    fakta: 'Sebagian besar ikan menelan makanannya bulat-bulat; gigi hanya dipakai untuk menangkap dan menahan mangsa.' },
  { id: 'sistem-peredaran-darah', nama: 'Sistem Peredaran Darah', istilah: 'Systema circulatorium', group: 'internal', sistem: 'Sistem peredaran darah', off: [-56, -108], zoom: 1, sim: 'darah', materi: 'organ',
    fungsi: 'Mengangkut oksigen, sari makanan, dan zat sisa ke seluruh tubuh.',
    penjelasan: 'Ikan memiliki peredaran darah tertutup dan tunggal: jantung → aorta ventral → insang (pertukaran gas) → aorta dorsal → seluruh tubuh → vena → kembali ke jantung. Pembuluh merah membawa darah kaya oksigen, pembuluh biru membawa darah miskin oksigen.',
    fakta: 'Darah keluar dari insang dengan tekanan rendah, sehingga aliran darah ikan lebih lambat daripada mamalia.' },
];

export const partById = (id: string | null) => PARTS.find((p) => p.id === id) ?? null;
export const partsOf = (g: PartGroup) => PARTS.filter((p) => p.group === g);
export const PART_IDS = new Set(PARTS.map((p) => p.id));
