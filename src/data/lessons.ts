export interface Lesson {
  id: string;
  huruf: string;
  judul: string;
  ringkas: string;
  isi: { h: string; p: string[] }[];
  poin: string[];
  cek: { q: string; opts: string[]; a: number; why: string };
}

export const LESSONS: Lesson[] = [
  {
    id: 'pengenalan', huruf: 'A', judul: 'Pengenalan Pisces', ringkas: 'Apa itu ikan dan apa saja ciri umumnya?',
    isi: [
      { h: 'Apa itu Pisces?', p: [
        'Pisces (ikan) adalah kelompok hewan bertulang belakang (vertebrata) yang seluruh hidupnya berada di air, bernapas dengan insang, dan bergerak menggunakan sirip.',
        'Ikan merupakan vertebrata dengan jumlah jenis terbanyak di dunia, yaitu lebih dari 35.000 spesies. Ikan menempati hampir semua perairan: sungai, danau, rawa, muara, terumbu karang, laut lepas, hingga laut dalam yang gelap.',
      ] },
      { h: 'Mengapa ikan penting?', p: [
        'Ikan adalah sumber protein utama bagi manusia, mata rantai penting dalam jaring-jaring makanan perairan, dan penanda kesehatan lingkungan. Perairan yang ikannya beragam umumnya memiliki kualitas air yang baik.',
        'Indonesia termasuk negara dengan keanekaragaman ikan tertinggi di dunia, dengan ribuan jenis ikan air tawar dan laut.',
      ] },
    ],
    poin: ['Ikan adalah vertebrata akuatik berinsang dan bersirip.', 'Suhu tubuh ikan mengikuti suhu lingkungan (poikiloterm).', 'Jantung ikan beruang dua dengan peredaran darah tunggal.', 'Sebagian besar ikan berkembang biak dengan bertelur (ovipar).'],
    cek: { q: 'Manakah yang BUKAN ciri umum ikan?', opts: ['Bernapas dengan insang', 'Bergerak dengan sirip', 'Suhu tubuh tetap walau suhu air berubah', 'Memiliki tulang belakang'], a: 2, why: 'Ikan adalah hewan poikiloterm: suhu tubuhnya berubah mengikuti suhu air.' },
  },
  {
    id: 'struktur', huruf: 'B', judul: 'Struktur Tubuh Ikan', ringkas: 'Kepala, badan, ekor, dan jenis-jenis sirip.',
    isi: [
      { h: 'Tiga bagian tubuh', p: [
        'Tubuh ikan tidak memiliki leher, sehingga kepala langsung menyatu dengan badan. Secara morfologi, tubuh ikan dibagi menjadi tiga bagian: kepala (caput), badan (truncus), dan ekor (cauda).',
        'Kepala dimulai dari ujung moncong sampai tepi belakang operkulum. Badan dimulai dari belakang operkulum sampai anus. Ekor dimulai dari anus sampai ujung sirip ekor.',
      ] },
      { h: 'Sirip tunggal dan sirip berpasangan', p: [
        'Sirip tunggal terletak di garis tengah tubuh: sirip punggung, sirip dubur, dan sirip ekor. Sirip berpasangan terdapat di sisi kiri dan kanan: sirip dada dan sirip perut.',
        'Sirip disokong oleh jari-jari sirip. Jari-jari keras berbentuk duri yang kaku, sedangkan jari-jari lunak lentur dan beruas-ruas.',
      ] },
    ],
    poin: ['Kepala: mulut, lubang hidung, mata, operkulum.', 'Badan: sisik, gurat sisi, sirip punggung, sirip dada, sirip perut.', 'Ekor: sirip dubur dan sirip ekor.', 'Lima macam sirip: punggung, dada, perut, dubur, ekor.'],
    cek: { q: 'Operkulum (tutup insang) termasuk bagian tubuh ikan yang mana?', opts: ['Kepala', 'Badan', 'Ekor', 'Sirip'], a: 0, why: 'Batas belakang kepala ikan adalah tepi belakang operkulum.' },
  },
  {
    id: 'organ', huruf: 'C', judul: 'Fungsi Organ Tubuh', ringkas: 'Organ-organ bekerja sama dalam sistem organ.',
    isi: [
      { h: 'Dari organ menjadi sistem organ', p: [
        'Setiap organ ikan memiliki tugas khusus. Beberapa organ yang bekerja sama untuk satu tugas besar membentuk sistem organ, misalnya mulut, lambung, usus, dan hati membentuk sistem pencernaan.',
        'Gunakan penyaring sistem organ di samping untuk melihat organ beserta fungsinya. Ketuk kartu organ untuk langsung mengamatinya pada model 3D.',
      ] },
      { h: 'Kerja sama antarsistem', p: [
        'Oksigen yang diserap insang (sistem pernapasan) diedarkan oleh darah (sistem peredaran darah) ke seluruh tubuh. Sari makanan dari usus juga diangkut darah, sedangkan zat sisa disaring oleh ginjal (sistem ekskresi).',
      ] },
    ],
    poin: ['Insang: menyerap oksigen terlarut.', 'Jantung: memompa darah ke insang lalu ke seluruh tubuh.', 'Lambung dan usus: mencerna dan menyerap makanan.', 'Ginjal: menyaring zat sisa dan mengatur kadar air-garam.', 'Gelembung renang: mengatur daya apung.'],
    cek: { q: 'Organ yang menjaga keseimbangan air dan garam di tubuh ikan adalah …', opts: ['Hati', 'Ginjal', 'Gonad', 'Gelembung renang'], a: 1, why: 'Ginjal berperan dalam ekskresi dan osmoregulasi.' },
  },
  {
    id: 'perbedaan', huruf: 'D', judul: 'Anatomi Eksternal dan Internal', ringkas: 'Apa beda bagian luar dan organ dalam?',
    isi: [
      { h: 'Anatomi eksternal (morfologi)', p: [
        'Anatomi eksternal mempelajari bentuk dan bagian luar tubuh yang dapat diamati langsung tanpa pembedahan: bentuk tubuh, mulut, mata, lubang hidung, operkulum, sisik, sirip, dan gurat sisi.',
        'Ciri-ciri luar inilah yang dipakai untuk mengenali dan mengelompokkan jenis ikan, misalnya jumlah jari-jari sirip dan jumlah sisik pada gurat sisi.',
      ] },
      { h: 'Anatomi internal', p: [
        'Anatomi internal mempelajari organ di dalam tubuh: insang, jantung, hati, lambung, usus, ginjal, gelembung renang, gonad, dan otak. Pada ikan asli, organ-organ ini baru terlihat setelah pembedahan.',
        'Pada aplikasi ini, pembedahan digantikan oleh mode potongan dan mode transparan. Geser pembanding di samping untuk melihat perbedaannya.',
      ] },
    ],
    poin: ['Eksternal: terlihat dari luar, diamati tanpa membedah.', 'Internal: berada di rongga tubuh, diamati dengan pembedahan atau potongan 3D.', 'Bagian luar berhubungan dengan gerak, perlindungan, dan indra.', 'Organ dalam menjalankan pernapasan, peredaran, pencernaan, ekskresi, dan reproduksi.'],
    cek: { q: 'Bagian manakah yang hanya dapat diamati setelah ikan dibedah?', opts: ['Gurat sisi', 'Sirip dubur', 'Gelembung renang', 'Operkulum'], a: 2, why: 'Gelembung renang terletak di dalam rongga tubuh, di bawah tulang belakang.' },
  },
  {
    id: 'habitat', huruf: 'E', judul: 'Habitat dan Adaptasi Ikan', ringkas: 'Bentuk tubuh mengikuti tempat hidup dan cara hidup.',
    isi: [
      { h: 'Adaptasi', p: [
        'Adaptasi adalah penyesuaian bentuk tubuh, fungsi organ, atau perilaku agar makhluk hidup dapat bertahan di habitatnya. Pada ikan, adaptasi terlihat jelas dari bentuk tubuh, letak mulut, bentuk sirip ekor, dan cara bernapas.',
      ] },
      { h: 'Air tawar dan air laut', p: [
        'Cairan tubuh ikan air tawar lebih pekat daripada air di sekitarnya, sehingga air terus masuk ke tubuh. Ikan air tawar hampir tidak minum dan mengeluarkan banyak urine encer.',
        'Sebaliknya, ikan laut bertulang sejati terus kehilangan air. Mereka banyak minum air laut, membuang kelebihan garam melalui insang, dan mengeluarkan sedikit urine pekat.',
      ] },
    ],
    poin: ['Tubuh torpedo → perenang cepat di laut lepas.', 'Tubuh pipih tegak → lincah bermanuver di antara tumbuhan atau karang.', 'Tubuh pipih datar → hidup di dasar perairan.', 'Labirin dan organ arboresen → bertahan di air miskin oksigen.'],
    cek: { q: 'Bagaimana ikan air tawar mengatasi air yang terus masuk ke tubuhnya?', opts: ['Banyak minum air', 'Mengeluarkan banyak urine encer', 'Menutup insang rapat-rapat', 'Menyimpan air di gelembung renang'], a: 1, why: 'Ginjal ikan air tawar membuang kelebihan air sebagai urine encer dalam jumlah banyak.' },
  },
  {
    id: 'klasifikasi', huruf: 'F', judul: 'Klasifikasi Ikan', ringkas: 'Tak berahang, bertulang rawan, dan bertulang sejati.',
    isi: [
      { h: 'Tiga kelompok besar', p: [
        'Berdasarkan ada tidaknya rahang dan jenis rangkanya, ikan dikelompokkan menjadi tiga: ikan tak berahang (Agnatha), ikan bertulang rawan (Chondrichthyes), dan ikan bertulang sejati (Osteichthyes).',
        'Sebagian besar ikan yang kita kenal — mas, nila, lele, gurami, tuna, dan ikan badut — termasuk ikan bertulang sejati bersirip jari-jari (Actinopterygii). Hiu dan pari termasuk ikan bertulang rawan.',
      ] },
      { h: 'Tata nama ilmiah', p: [
        'Setiap jenis ikan memiliki nama ilmiah yang terdiri atas dua kata (binomial): nama genus dan penunjuk spesies, ditulis miring. Contohnya Cyprinus carpio untuk ikan mas.',
      ] },
    ],
    poin: ['Agnatha: tidak berahang, mulut pengisap (lamprey, belut lendir).', 'Chondrichthyes: rangka tulang rawan, celah insang terbuka, sisik plakoid.', 'Osteichthyes: rangka tulang sejati, beroperkulum, umumnya bergelembung renang.', 'Nama ilmiah: Genus + spesies, ditulis miring.'],
    cek: { q: 'Ciri yang membedakan ikan bertulang rawan dari ikan bertulang sejati adalah …', opts: ['Bernapas dengan insang', 'Memiliki sirip ekor', 'Hidup di air', 'Tidak memiliki operkulum dan gelembung renang'], a: 3, why: 'Hiu dan pari memiliki celah insang terbuka tanpa operkulum serta tidak bergelembung renang.' },
  },
];

export const lessonById = (id: string | null) => LESSONS.find((l) => l.id === id) ?? null;
