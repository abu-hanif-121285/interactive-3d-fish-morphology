import type { SkinSpec, FinColors } from '../three/textures';

/** Profil garis luar tubuh: naik sampai sm lalu meruncing ke pangkal ekor. */
export interface Prof { sm: number; R: number; rp: number; n: number; m: number; p: number; end?: number }
export interface FinSpec {
  s0: number; s1: number; h: number; rise: number; fall: number; sweep: number;
  h0?: number; h1?: number; spiny?: number; rays?: number; stiff?: boolean; colors?: FinColors;
}
export interface PairedSpec {
  s: number; v: number; len: number; width: number; spread: number;
  dir: [number, number, number]; span: [number, number, number];
  round?: number; lead?: number; stiff?: boolean; thread?: boolean;
}
export interface Morph {
  L: number; top: Prof; bot: Prof; wid: Prof; snoutY: number; blunt: number; ey: number; ez: number;
  flat?: boolean; cartilage?: boolean; headS: number; operculum: boolean; gillSlits?: number;
  mouth: { ventral?: boolean; s?: number; size?: number; lip: string };
  eye: { s: number; v: number; r: number; iris: string };
  nostril: { s: number; v: number };
  dorsal: FinSpec[]; anal: FinSpec[];
  caudal: { len: number; spread: number; fork: number; asym: number } | null;
  pectoral: PairedSpec | null; pelvic: PairedSpec | null;
  barbels?: number[]; sting?: boolean; wing?: number;
  fin: FinColors; skin: SkinSpec;
  swim: { amp: number; freq: number; k: number };
  winA: [number, number, number, number]; winB: [number, number, number, number];
  cam: [number, number, number];
}

export interface Species {
  id: string; nama: string; ilmiah: string; inggris: string; emoji: string;
  kelas: string; ordo: string; famili: string; kelompok: 'Ikan bertulang sejati' | 'Ikan bertulang rawan';
  perairan: 'Air tawar' | 'Air laut'; habitat: string; panjangCm: number; bentuk: string;
  karakter: string[]; makanan: string; napas: string; biak: string; fakta: string;
  /** bagian yang tidak dimiliki spesies ini + penjelasannya */
  absent: Record<string, string>;
  /** catatan khusus per bagian */
  notes: Record<string, string>;
  morph: Morph;
}

const WIN_A: [number, number, number, number] = [0.425, 0.2, 0.245, 0.135];
const WIN_B: [number, number, number, number] = [0.172, 0.37, 0.055, 0.056];
const CAM: [number, number, number] = [-1.3, 0.7, 8.6];
const PEC = { dir: [0.92, -0.2, 0.36] as [number, number, number], span: [0.1, 1, 0.25] as [number, number, number] };
const PEL = { dir: [0.72, -0.65, 0.22] as [number, number, number], span: [0.2, 0.25, 1] as [number, number, number] };

export const SPECIES: Species[] = [
  {
    id: 'nila', nama: 'Ikan Nila', ilmiah: 'Oreochromis niloticus', inggris: 'Nile tilapia', emoji: '🐟',
    kelas: 'Actinopterygii', ordo: 'Cichliformes', famili: 'Cichlidae', kelompok: 'Ikan bertulang sejati',
    perairan: 'Air tawar', habitat: 'Sungai, danau, waduk, dan tambak; tahan air payau serta kadar oksigen rendah.',
    panjangCm: 30, bentuk: 'Pipih tegak (compressed)',
    karakter: ['Tubuh pipih tegak dan tinggi', 'Sisik ktenoid (bertepi kasar)', 'Sirip punggung panjang dengan jari-jari keras di depan', 'Garis-garis vertikal gelap di tubuh dan ekor', 'Gurat sisi terputus menjadi dua bagian'],
    makanan: 'Omnivora — fitoplankton, alga, tumbuhan air, detritus, dan hewan kecil.',
    napas: 'Insang yang dilindungi operkulum; air dipompa lewat gerakan mulut dan tutup insang.',
    biak: 'Ovipar dengan pembuahan eksternal. Induk betina mengerami telur dan menjaga anak di dalam mulut (mouthbrooder).',
    fakta: 'Induk nila betina tidak makan selama mengerami telur di mulutnya, bisa sampai dua minggu.',
    absent: {}, notes: { 'gurat-sisi': 'Pada ikan nila, gurat sisi terputus menjadi dua: bagian atas di depan dan bagian bawah di dekat ekor.', sisik: 'Sisik ikan nila bertipe ktenoid: tepi belakangnya bergerigi halus.' },
    morph: {
      L: 4, top: { sm: 0.38, R: 0.21, rp: 0.06, n: 1.6, m: 1.45, p: 1.2 }, bot: { sm: 0.38, R: 0.185, rp: 0.058, n: 1.7, m: 1.5, p: 1.15 },
      wid: { sm: 0.3, R: 0.078, rp: 0.014, n: 1.8, m: 1.7, p: 1.0 }, snoutY: 0, blunt: 0.012, ey: 1, ez: 1, headS: 0.25, operculum: true,
      mouth: { lip: '#d9b9b0' }, eye: { s: 0.1, v: 0.325, r: 0.027, iris: '#d9a43a' }, nostril: { s: 0.045, v: 0.36 },
      dorsal: [{ s0: 0.27, s1: 0.83, h: 0.135, rise: 0.06, fall: 0.1, sweep: 0.45, h0: 0.8, h1: 1.3, spiny: 0.62, rays: 26 }],
      anal: [{ s0: 0.62, s1: 0.84, h: 0.125, rise: 0.12, fall: 0.18, sweep: 0.55, h0: 0.8, h1: 1.25, spiny: 0.25, rays: 12 }],
      caudal: { len: 0.24, spread: 0.62, fork: 0.1, asym: 0 },
      pectoral: { s: 0.268, v: 0.19, len: 0.2, width: 0.05, spread: 0.9, ...PEC }, pelvic: { s: 0.36, v: 0.03, len: 0.15, width: 0.035, spread: 0.8, ...PEL },
      fin: { base: '#7d828c', tip: '#a9a3aa', ray: '#474a52', edge: '#d0605f', alpha: 0.85 },
      skin: { stops: [[0, '#efeae0'], [0.28, '#c9cdcb'], [0.52, '#93a0a4'], [0.78, '#5f6d73'], [1, '#374348']], scale: 26, scaleDark: 0.36, head: '#7f8c8f', pattern: 'bars', patternColor: '#20282c', rough: 0.36, metal: 0.35, bump: 2.2 },
      swim: { amp: 1, freq: 5, k: 5.5 }, winA: WIN_A, winB: WIN_B, cam: CAM,
    },
  },
  {
    id: 'mas', nama: 'Ikan Mas', ilmiah: 'Cyprinus carpio', inggris: 'Common carp', emoji: '🐠',
    kelas: 'Actinopterygii', ordo: 'Cypriniformes', famili: 'Cyprinidae', kelompok: 'Ikan bertulang sejati',
    perairan: 'Air tawar', habitat: 'Sungai berarus tenang, danau, dan kolam dengan dasar berlumpur.',
    panjangCm: 40, bentuk: 'Agak pipih memanjang (fusiform-compressed)',
    karakter: ['Sisik sikloid besar dan mengilap', 'Dua pasang sungut di sudut mulut', 'Mulut dapat disembulkan untuk mengaduk dasar', 'Sirip punggung memanjang', 'Sirip ekor bercagak'],
    makanan: 'Omnivora — cacing, larva serangga, plankton, tumbuhan air, dan sisa organik di dasar.',
    napas: 'Insang yang dilindungi operkulum.',
    biak: 'Ovipar, pembuahan eksternal. Telur lengket ditempelkan pada tanaman air dan menetas dalam 2–3 hari.',
    fakta: 'Ikan mas tidak memiliki lambung sejati dan giginya ada di tenggorokan (gigi faring), bukan di rahang.',
    absent: {}, notes: { lambung: 'Ikan mas tidak memiliki lambung sejati. Bagian yang ditampilkan adalah usus depan yang melebar (bulbus intestinal) dan berperan sebagai penampung makanan.', 'gelembung-renang': 'Gelembung renang ikan mas terdiri atas dua ruang dan masih terhubung ke kerongkongan (fisostom).', mulut: 'Dua pasang sungut di sekitar mulut berisi kuncup pengecap untuk mencari makanan di dasar.' },
    morph: {
      L: 4, top: { sm: 0.36, R: 0.175, rp: 0.048, n: 1.7, m: 1.5, p: 1.15 }, bot: { sm: 0.34, R: 0.15, rp: 0.046, n: 1.8, m: 1.6, p: 1.1 },
      wid: { sm: 0.3, R: 0.09, rp: 0.014, n: 1.8, m: 1.7, p: 1.0 }, snoutY: -0.012, blunt: 0.012, ey: 1, ez: 1, headS: 0.23, operculum: true,
      mouth: { lip: '#e0b48a' }, eye: { s: 0.085, v: 0.315, r: 0.023, iris: '#e0b040' }, nostril: { s: 0.04, v: 0.36 },
      dorsal: [{ s0: 0.36, s1: 0.74, h: 0.13, rise: 0.08, fall: 0.25, sweep: 0.55, h0: 1, h1: 0.6, rays: 20 }],
      anal: [{ s0: 0.7, s1: 0.8, h: 0.1, rise: 0.25, fall: 0.5, sweep: 0.6, rays: 7 }],
      caudal: { len: 0.27, spread: 0.72, fork: 0.5, asym: 0 },
      pectoral: { s: 0.25, v: 0.185, len: 0.17, width: 0.05, spread: 0.95, ...PEC }, pelvic: { s: 0.46, v: 0.03, len: 0.13, width: 0.04, spread: 0.85, ...PEL },
      barbels: [0.035, 0.05],
      fin: { base: '#b9722c', tip: '#e79b4c', ray: '#7c4416', alpha: 0.82 },
      skin: { stops: [[0, '#f8eed4'], [0.3, '#efcd7e'], [0.55, '#cf9d42'], [0.8, '#8f6f2c'], [1, '#5c4b1f']], scale: 31, scaleDark: 0.42, head: '#c39a46', rough: 0.3, metal: 0.45, bump: 2.6 },
      swim: { amp: 1, freq: 5, k: 5.5 }, winA: WIN_A, winB: WIN_B, cam: CAM,
    },
  },
  {
    id: 'lele', nama: 'Ikan Lele', ilmiah: 'Clarias batrachus', inggris: 'Walking catfish', emoji: '🐡',
    kelas: 'Actinopterygii', ordo: 'Siluriformes', famili: 'Clariidae', kelompok: 'Ikan bertulang sejati',
    perairan: 'Air tawar', habitat: 'Rawa, sawah, parit, dan sungai berlumpur dengan kadar oksigen rendah.',
    panjangCm: 35, bentuk: 'Memanjang dengan kepala pipih datar',
    karakter: ['Kulit licin berlendir tanpa sisik', 'Empat pasang sungut peraba', 'Kepala pipih datar dan keras', 'Sirip punggung dan sirip dubur sangat panjang', 'Sirip dada berpatil (jari-jari keras tajam)'],
    makanan: 'Omnivora cenderung karnivora — cacing, serangga, udang, ikan kecil, dan bangkai; aktif pada malam hari.',
    napas: 'Insang ditambah organ arboresen di rongga insang untuk mengambil oksigen langsung dari udara.',
    biak: 'Ovipar, pembuahan eksternal. Memijah pada musim hujan di sarang dangkal; induk menjaga telur.',
    fakta: 'Lele dapat “berjalan” di darat dengan menggeliat dan bertumpu pada patil sirip dadanya untuk berpindah kolam.',
    absent: { sisik: 'Ikan lele tidak memiliki sisik. Tubuhnya dilindungi kulit tebal yang licin dan berlendir.' },
    notes: { mulut: 'Empat pasang sungut di sekitar mulut berfungsi sebagai alat peraba dan pengecap di air keruh.', insang: 'Selain insang, lele memiliki organ arboresen (berbentuk seperti pohon) untuk menghirup udara.', 'sirip-dada': 'Sirip dada lele memiliki patil, yaitu jari-jari keras tajam untuk pertahanan diri.' },
    morph: {
      L: 4.2, top: { sm: 0.22, R: 0.082, rp: 0.04, n: 1.5, m: 1.6, p: 1.3 }, bot: { sm: 0.25, R: 0.085, rp: 0.04, n: 1.5, m: 1.6, p: 1.3 },
      wid: { sm: 0.14, R: 0.088, rp: 0.012, n: 1.6, m: 2.2, p: 1.0 }, snoutY: 0, blunt: 0.028, ey: 1, ez: 1, headS: 0.2, operculum: true,
      mouth: { lip: '#6f675a' }, eye: { s: 0.06, v: 0.385, r: 0.011, iris: '#8a7a40' }, nostril: { s: 0.025, v: 0.4 },
      dorsal: [{ s0: 0.3, s1: 0.975, h: 0.068, rise: 0.05, fall: 0.04, sweep: 0.35, rays: 40 }],
      anal: [{ s0: 0.52, s1: 0.975, h: 0.058, rise: 0.05, fall: 0.04, sweep: 0.35, rays: 30 }],
      caudal: { len: 0.15, spread: 0.6, fork: -0.3, asym: 0 },
      pectoral: { s: 0.215, v: 0.1, len: 0.11, width: 0.035, spread: 0.9, dir: [0.7, -0.3, 0.65], span: [-0.6, 0.3, 0.7] }, pelvic: { s: 0.47, v: 0.035, len: 0.07, width: 0.025, spread: 0.8, ...PEL },
      barbels: [0.1, 0.13, 0.19, 0.12],
      fin: { base: '#3b382f', tip: '#5f594a', ray: '#1f1d18', alpha: 0.9 },
      skin: { stops: [[0, '#cfc6b3'], [0.28, '#7d7566'], [0.5, '#45413a'], [1, '#26241f']], scale: 0, scaleDark: 0, head: '#3f3c34', pattern: 'mottle', patternColor: '#15130f', rough: 0.36, metal: 0.15, bump: 0.6 },
      swim: { amp: 1.25, freq: 4.2, k: 7.5 }, winA: [0.41, 0.2, 0.24, 0.135], winB: [0.135, 0.38, 0.045, 0.05], cam: CAM,
    },
  },
  {
    id: 'gurami', nama: 'Ikan Gurami', ilmiah: 'Osphronemus goramy', inggris: 'Giant gourami', emoji: '🐟',
    kelas: 'Actinopterygii', ordo: 'Anabantiformes', famili: 'Osphronemidae', kelompok: 'Ikan bertulang sejati',
    perairan: 'Air tawar', habitat: 'Rawa, danau, dan sungai tenang yang banyak ditumbuhi tanaman air.',
    panjangCm: 45, bentuk: 'Pipih tegak, sangat tinggi (compressed)',
    karakter: ['Tubuh lebar dan pipih tegak', 'Sirip perut berubah menjadi sepasang benang peraba panjang', 'Sirip dubur sangat panjang', 'Mulut kecil menghadap agak ke atas', 'Dahi menonjol pada ikan dewasa'],
    makanan: 'Omnivora cenderung herbivora saat dewasa — daun talas, tumbuhan air, serangga, dan cacing.',
    napas: 'Insang ditambah organ labirin, yaitu lipatan di atas insang untuk mengambil oksigen dari udara.',
    biak: 'Ovipar. Induk jantan membuat sarang dari serat tumbuhan lalu menjaga telur hingga menetas.',
    fakta: 'Gurami muncul ke permukaan untuk “meneguk” udara, sehingga mampu hidup di air yang miskin oksigen.',
    absent: {}, notes: { 'sirip-perut': 'Pada gurami, sirip perut termodifikasi menjadi benang panjang yang berfungsi sebagai alat peraba.', insang: 'Di atas insang gurami terdapat organ labirin untuk bernapas dengan udara dari permukaan.' },
    morph: {
      L: 4, top: { sm: 0.42, R: 0.235, rp: 0.07, n: 1.5, m: 1.5, p: 1.3 }, bot: { sm: 0.45, R: 0.235, rp: 0.07, n: 1.6, m: 1.5, p: 1.4 },
      wid: { sm: 0.3, R: 0.072, rp: 0.014, n: 1.8, m: 1.7, p: 1.0 }, snoutY: 0.02, blunt: 0.011, ey: 1, ez: 1, headS: 0.23, operculum: true,
      mouth: { lip: '#c9b29a' }, eye: { s: 0.09, v: 0.31, r: 0.021, iris: '#c9a040' }, nostril: { s: 0.04, v: 0.35 },
      dorsal: [{ s0: 0.42, s1: 0.89, h: 0.115, rise: 0.15, fall: 0.1, sweep: 0.5, h0: 0.6, h1: 1.2, spiny: 0.5, rays: 22 }],
      anal: [{ s0: 0.4, s1: 0.9, h: 0.115, rise: 0.12, fall: 0.08, sweep: 0.45, h0: 0.7, h1: 1.2, rays: 28 }],
      caudal: { len: 0.2, spread: 0.72, fork: -0.25, asym: 0 },
      pectoral: { s: 0.25, v: 0.19, len: 0.16, width: 0.045, spread: 1.0, ...PEC }, pelvic: { s: 0.33, v: 0.02, len: 0.62, width: 0.02, spread: 0.2, dir: [0.9, -0.3, 0.2], span: [0, 0.2, 1], thread: true },
      fin: { base: '#8a7861', tip: '#b9a688', ray: '#55483a', alpha: 0.85 },
      skin: { stops: [[0, '#f3ead9'], [0.3, '#d8c7a8'], [0.6, '#a59174'], [1, '#5d5142']], scale: 25, scaleDark: 0.34, head: '#a8967a', pattern: 'bars', patternColor: '#3a2f24', rough: 0.38, metal: 0.3, bump: 2.2 },
      swim: { amp: 0.8, freq: 4, k: 5 }, winA: WIN_A, winB: WIN_B, cam: CAM,
    },
  },
  {
    id: 'tuna', nama: 'Ikan Tuna', ilmiah: 'Thunnus albacares', inggris: 'Yellowfin tuna', emoji: '🐟',
    kelas: 'Actinopterygii', ordo: 'Scombriformes', famili: 'Scombridae', kelompok: 'Ikan bertulang sejati',
    perairan: 'Air laut', habitat: 'Laut lepas (zona pelagis) perairan tropis dan subtropis; hidup bergerombol dan bermigrasi jauh.',
    panjangCm: 150, bentuk: 'Torpedo (fusiform)',
    karakter: ['Tubuh torpedo yang sangat ramping', 'Sirip ekor berbentuk bulan sabit', 'Deretan sirip kecil (finlet) kuning di belakang sirip punggung dan dubur', 'Sisik sangat kecil dan halus', 'Otot renang berwarna merah dan hangat'],
    makanan: 'Karnivora — ikan kecil, cumi-cumi, dan krustasea.',
    napas: 'Insang dengan ventilasi ram: tuna harus terus berenang dengan mulut terbuka agar air mengalir melewati insang.',
    biak: 'Ovipar, pembuahan eksternal di laut lepas. Seekor betina dapat melepaskan jutaan telur sekali memijah.',
    fakta: 'Tuna dapat menjaga suhu otot renangnya lebih hangat daripada air laut sehingga mampu berenang lebih dari 70 km/jam.',
    absent: {}, notes: { 'sirip-ekor': 'Sirip ekor tuna berbentuk bulan sabit (lunate) dan kaku — bentuk terbaik untuk berenang cepat dalam waktu lama.', insang: 'Tuna bernapas dengan ventilasi ram: air masuk karena ikan terus melaju, bukan karena dipompa.', sisik: 'Sisik tuna sangat kecil sehingga kulitnya tampak halus, mengurangi hambatan air.' },
    morph: {
      L: 4.2, top: { sm: 0.36, R: 0.132, rp: 0.016, n: 1.5, m: 1.35, p: 1.25 }, bot: { sm: 0.36, R: 0.132, rp: 0.016, n: 1.5, m: 1.35, p: 1.25 },
      wid: { sm: 0.34, R: 0.105, rp: 0.03, n: 1.5, m: 1.4, p: 1.2 }, snoutY: 0, blunt: 0.007, ey: 1, ez: 1, headS: 0.24, operculum: true,
      mouth: { lip: '#9fb0c0' }, eye: { s: 0.075, v: 0.29, r: 0.018, iris: '#cfd6dc' }, nostril: { s: 0.035, v: 0.33 },
      dorsal: [
        { s0: 0.3, s1: 0.47, h: 0.115, rise: 0.12, fall: 0.9, sweep: 0.3, spiny: 1, rays: 11, stiff: true },
        { s0: 0.52, s1: 0.6, h: 0.2, rise: 0.5, fall: 0.6, sweep: 1.5, rays: 6, stiff: true, colors: { base: '#e9b91c', tip: '#ffd94a', ray: '#b8860b', alpha: 0.96 } },
        ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ s0: 0.63 + i * 0.045, s1: 0.665 + i * 0.045, h: 0.03, rise: 0.5, fall: 0.6, sweep: 1.2, rays: 2, stiff: true, colors: { base: '#e9b91c', tip: '#ffd94a', ray: '#b8860b', alpha: 0.96 } })),
      ],
      anal: [
        { s0: 0.56, s1: 0.64, h: 0.19, rise: 0.5, fall: 0.6, sweep: 1.5, rays: 6, stiff: true, colors: { base: '#e9b91c', tip: '#ffd94a', ray: '#b8860b', alpha: 0.96 } },
        ...[0, 1, 2, 3, 4, 5].map((i) => ({ s0: 0.67 + i * 0.045, s1: 0.705 + i * 0.045, h: 0.03, rise: 0.5, fall: 0.6, sweep: 1.2, rays: 2, stiff: true, colors: { base: '#e9b91c', tip: '#ffd94a', ray: '#b8860b', alpha: 0.96 } })),
      ],
      caudal: { len: 0.3, spread: 1.05, fork: 0.8, asym: 0 },
      pectoral: { s: 0.265, v: 0.2, len: 0.26, width: 0.03, spread: 0.3, dir: [0.9, -0.2, 0.3], span: [0.1, 1, 0.2], round: 0.5, lead: 0.3, stiff: true }, pelvic: { s: 0.3, v: 0.04, len: 0.08, width: 0.025, spread: 0.6, ...PEL },
      fin: { base: '#1d3558', tip: '#2f4f7c', ray: '#0d1b30', alpha: 0.98 },
      skin: { stops: [[0, '#f3f6f8'], [0.4, '#e1e7ec'], [0.5, '#ead46c'], [0.57, '#2c5a8c'], [0.75, '#16305a'], [1, '#0b1a33']], scale: 9, scaleDark: 0.1, head: '#3a5f88', rough: 0.2, metal: 0.55, bump: 0.5 },
      swim: { amp: 0.75, freq: 8, k: 4.2 }, winA: WIN_A, winB: WIN_B, cam: [-1.5, 0.6, 9.2],
    },
  },
  {
    id: 'hiu', nama: 'Ikan Hiu', ilmiah: 'Carcharhinus melanopterus', inggris: 'Blacktip reef shark', emoji: '🦈',
    kelas: 'Chondrichthyes', ordo: 'Carcharhiniformes', famili: 'Carcharhinidae', kelompok: 'Ikan bertulang rawan',
    perairan: 'Air laut', habitat: 'Perairan dangkal di sekitar terumbu karang dan laguna Indo-Pasifik.',
    panjangCm: 160, bentuk: 'Torpedo (fusiform)',
    karakter: ['Rangka seluruhnya dari tulang rawan', 'Lima pasang celah insang tanpa operkulum', 'Sisik plakoid (dentikel) seperti gigi kecil', 'Ujung sirip berwarna hitam', 'Ekor heteroserkal: cuping atas lebih panjang', 'Mulut di sisi bawah kepala'],
    makanan: 'Karnivora — ikan karang, cumi-cumi, gurita, dan udang.',
    napas: 'Insang dengan 5 pasang celah insang terbuka; air mengalir saat hiu berenang maju.',
    biak: 'Vivipar: pembuahan internal menggunakan klasper, embrio berkembang di rahim dan dilahirkan sebagai anak hiu.',
    fakta: 'Hiu tidak punya gelembung renang. Hatinya yang besar dan penuh minyak membantu tubuhnya tetap mengapung.',
    absent: { 'gelembung-renang': 'Hiu tidak memiliki gelembung renang. Daya apung diperoleh dari hati besar berminyak dan gaya angkat sirip dada saat berenang.' },
    notes: { operkulum: 'Hiu tidak memiliki operkulum. Sebagai gantinya terdapat 5 pasang celah insang yang terbuka langsung ke luar.', sisik: 'Sisik hiu bertipe plakoid (dentikel dermal): strukturnya mirip gigi kecil dan membuat kulit terasa seperti ampelas.', hati: 'Hati hiu sangat besar (bisa mencapai seperempat berat tubuh) dan kaya minyak untuk membantu daya apung.', usus: 'Usus hiu pendek tetapi memiliki katup spiral yang memperluas permukaan penyerapan.', 'sirip-ekor': 'Ekor hiu bertipe heteroserkal: tulang belakang masuk ke cuping atas yang lebih panjang.', gonad: 'Hiu jantan memiliki klasper pada sirip perut untuk pembuahan internal.' },
    morph: {
      L: 4.2, top: { sm: 0.33, R: 0.1, rp: 0.022, n: 1.3, m: 1.25, p: 1.2 }, bot: { sm: 0.33, R: 0.09, rp: 0.022, n: 1.5, m: 1.5, p: 1.2 },
      wid: { sm: 0.28, R: 0.085, rp: 0.014, n: 1.4, m: 1.5, p: 1.1 }, snoutY: 0.015, blunt: 0.002, ey: 1, ez: 1, cartilage: true, headS: 0.25, operculum: false, gillSlits: 5,
      mouth: { ventral: true, s: 0.085, size: 0.045, lip: '#2a1a1a' }, eye: { s: 0.085, v: 0.3, r: 0.012, iris: '#c9c2a0' }, nostril: { s: 0.03, v: 0.12 },
      dorsal: [
        { s0: 0.34, s1: 0.48, h: 0.165, rise: 0.6, fall: 0.55, sweep: 0.9, rays: 8, stiff: true },
        { s0: 0.71, s1: 0.77, h: 0.05, rise: 0.5, fall: 0.6, sweep: 1, rays: 4, stiff: true },
      ],
      anal: [{ s0: 0.73, s1: 0.79, h: 0.045, rise: 0.5, fall: 0.6, sweep: 1, rays: 4, stiff: true }],
      caudal: { len: 0.3, spread: 0.85, fork: 0.62, asym: 0.42 },
      pectoral: { s: 0.275, v: 0.07, len: 0.2, width: 0.08, spread: 0.5, dir: [0.5, -0.35, 0.8], span: [-1, 0, 0.1], round: 0.45, lead: 0.3, stiff: true },
      pelvic: { s: 0.6, v: 0.04, len: 0.07, width: 0.04, spread: 0.6, dir: [0.6, -0.4, 0.6], span: [-1, 0, 0.1], stiff: true },
      fin: { base: '#a39378', tip: '#14110e', ray: '#8f8168', alpha: 1 },
      skin: { stops: [[0, '#f5f4f0'], [0.42, '#edebe5'], [0.52, '#9c8c6e'], [0.75, '#7f7158'], [1, '#675b45']], scale: 0, scaleDark: 0, head: '#a39378', rough: 0.5, metal: 0.1, bump: 0.8 },
      swim: { amp: 1.1, freq: 3.6, k: 6 }, winA: WIN_A, winB: WIN_B, cam: [-1.5, 0.6, 9.2],
    },
  },
  {
    id: 'badut', nama: 'Ikan Badut', ilmiah: 'Amphiprion ocellaris', inggris: 'Ocellaris clownfish', emoji: '🐠',
    kelas: 'Actinopterygii', ordo: 'Blenniiformes', famili: 'Pomacentridae', kelompok: 'Ikan bertulang sejati',
    perairan: 'Air laut', habitat: 'Terumbu karang dangkal; hidup bersimbiosis di antara tentakel anemon laut.',
    panjangCm: 9, bentuk: 'Lonjong pipih tegak',
    karakter: ['Warna jingga cerah dengan tiga pita putih bertepi hitam', 'Sirip membulat bertepi hitam', 'Tubuh kecil dan lonjong', 'Lendir kulit melindunginya dari sengatan anemon'],
    makanan: 'Omnivora — zooplankton, alga, dan sisa makanan anemon.',
    napas: 'Insang yang dilindungi operkulum.',
    biak: 'Ovipar. Telur diletakkan di batu dekat anemon dan dijaga jantan. Semua lahir jantan; jantan terbesar dapat berubah menjadi betina (hermafrodit protandri).',
    fakta: 'Dalam satu kelompok ikan badut, individu terbesar selalu betina. Bila ia mati, jantan terbesar berubah menjadi betina.',
    absent: {}, notes: { gonad: 'Ikan badut adalah hermafrodit protandri: gonadnya mula-mula berfungsi sebagai testis dan dapat berubah menjadi ovarium.', sisik: 'Lapisan lendir di atas sisik melindungi ikan badut dari sel penyengat anemon.' },
    morph: {
      L: 3.8, top: { sm: 0.36, R: 0.19, rp: 0.065, n: 1.6, m: 1.6, p: 1.2 }, bot: { sm: 0.38, R: 0.17, rp: 0.065, n: 1.7, m: 1.6, p: 1.15 },
      wid: { sm: 0.3, R: 0.088, rp: 0.016, n: 1.8, m: 1.7, p: 1.0 }, snoutY: 0, blunt: 0.014, ey: 1, ez: 1, headS: 0.25, operculum: true,
      mouth: { lip: '#f08a3a' }, eye: { s: 0.1, v: 0.32, r: 0.03, iris: '#2a2520' }, nostril: { s: 0.045, v: 0.36 },
      dorsal: [
        { s0: 0.27, s1: 0.57, h: 0.1, rise: 0.1, fall: 0.3, sweep: 0.4, spiny: 1, rays: 10 },
        { s0: 0.56, s1: 0.83, h: 0.14, rise: 0.3, fall: 0.35, sweep: 0.5, rays: 12 },
      ],
      anal: [{ s0: 0.62, s1: 0.83, h: 0.12, rise: 0.3, fall: 0.35, sweep: 0.5, rays: 10 }],
      caudal: { len: 0.25, spread: 0.78, fork: -0.3, asym: 0 },
      pectoral: { s: 0.27, v: 0.19, len: 0.17, width: 0.05, spread: 1.3, ...PEC }, pelvic: { s: 0.36, v: 0.03, len: 0.14, width: 0.035, spread: 0.8, ...PEL },
      fin: { base: '#ff8a1f', tip: '#ff9f3f', ray: '#c75a08', edge: '#120e0b', alpha: 0.95 },
      skin: { stops: [[0, '#ff9a2e'], [0.5, '#f56d12'], [1, '#d9530a']], scale: 13, scaleDark: 0.2, head: '#f56d12', pattern: 'bands', rough: 0.5, metal: 0, bump: 1 },
      swim: { amp: 1.1, freq: 6.5, k: 5 }, winA: WIN_A, winB: WIN_B, cam: [-1.2, 0.7, 8.2],
    },
  },
  {
    id: 'pari', nama: 'Ikan Pari', ilmiah: 'Taeniura lymma', inggris: 'Bluespotted ribbontail ray', emoji: '🐟',
    kelas: 'Chondrichthyes', ordo: 'Myliobatiformes', famili: 'Dasyatidae', kelompok: 'Ikan bertulang rawan',
    perairan: 'Air laut', habitat: 'Dasar berpasir di sekitar terumbu karang; sering bersembunyi di bawah karang pada siang hari.',
    panjangCm: 70, bentuk: 'Pipih datar (depressed)',
    karakter: ['Tubuh pipih datar seperti cakram', 'Sirip dada melebar menyatu dengan kepala menjadi “sayap”', 'Bintik biru terang di punggung', 'Mulut dan celah insang di sisi bawah', 'Spirakel di belakang mata untuk memasukkan air', 'Ekor panjang dengan duri berbisa'],
    makanan: 'Karnivora dasar — kerang, udang, kepiting, cacing, dan ikan kecil.',
    napas: 'Air masuk lewat spirakel di sisi atas kepala lalu keluar melalui 5 pasang celah insang di sisi bawah.',
    biak: 'Ovovivipar: pembuahan internal, telur menetas di dalam tubuh induk dan anak dilahirkan (hingga 7 ekor).',
    fakta: 'Karena mulutnya terbenam di pasir saat makan, pari bernapas lewat spirakel — lubang di belakang mata.',
    absent: {
      'gelembung-renang': 'Ikan pari tidak memiliki gelembung renang. Ia hidup di dasar dan hatinya yang berminyak membantu daya apung.',
      'sirip-punggung': 'Pari totol biru tidak memiliki sirip punggung. Keseimbangan dijaga oleh tubuhnya yang pipih melebar.',
      'sirip-dubur': 'Ikan pari tidak memiliki sirip dubur.',
    },
    notes: { operkulum: 'Pari tidak memiliki operkulum. Lima pasang celah insang terletak di sisi bawah tubuh.', 'sirip-dada': 'Sirip dada pari sangat lebar dan menyatu dengan kepala. Gerak bergelombangnya adalah alat renang utama.', 'sirip-ekor': 'Ekor pari berbentuk cambuk dengan duri berbisa untuk pertahanan; sirip ekornya hanya berupa lipatan kecil.', mulut: 'Mulut pari terletak di sisi bawah (ventral), cocok untuk memakan hewan di dasar.', 'lubang-hidung': 'Lubang hidung pari terletak di sisi bawah, di depan mulut.', sisik: 'Kulit pari tertutup sisik plakoid yang sangat halus.', mata: 'Mata pari berada di sisi atas kepala; di belakangnya ada spirakel untuk memasukkan air ke insang.' },
    morph: {
      L: 4.4, top: { sm: 0.26, R: 0.062, rp: 0.011, n: 1.4, m: 1.5, p: 1.2, end: 0.62 }, bot: { sm: 0.26, R: 0.03, rp: 0.009, n: 1.4, m: 1.5, p: 1.2, end: 0.62 },
      wid: { sm: 0.3, R: 0.29, rp: 0.011, n: 1.5, m: 1.3, p: 1.35, end: 0.575 }, snoutY: 0, blunt: 0.001, ey: 2.2, ez: 1, flat: true, cartilage: true, headS: 0.2, operculum: false,
      mouth: { ventral: true, s: 0.075, size: 0.03, lip: '#2a1a1a' }, eye: { s: 0.105, v: 0.458, r: 0.015, iris: '#d6b84a' }, nostril: { s: 0.04, v: 0.04 },
      dorsal: [], anal: [], caudal: null, pectoral: null,
      pelvic: { s: 0.535, v: 0.22, len: 0.075, width: 0.05, spread: 0.8, dir: [0.8, -0.05, 0.6], span: [-0.6, 0, 0.8], stiff: true },
      sting: true, wing: 0.045,
      fin: { base: '#a8964a', tip: '#8f7f3c', ray: '#7a6c30', alpha: 1 },
      skin: { stops: [[0, '#f6f3e8'], [0.46, '#efe8d2'], [0.53, '#6f5b27'], [0.75, '#5c4a1e'], [1, '#4e3f18']], scale: 0, scaleDark: 0, head: '#a8964a', pattern: 'spots', patternColor: '#1e9bff', aspect: 4.5, rough: 0.7, metal: 0.05, bump: 0.5 },
      swim: { amp: 0.12, freq: 2.4, k: 6 }, winA: [0.36, 0.462, 0.2, 0.05], winB: [0, 0, 0.0001, 0.0001], cam: [-1.6, 8.6, 4.6],
    },
  },
];

export const speciesById = (id: string) => SPECIES.find((s) => s.id === id) ?? SPECIES[0];
