import type { SeasonKey } from '../season/themes';

const ID_MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const ID_DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export type LangKey = 'jp' | 'id';

export type LangStrings = {
  title: string;
  today: string;
  modeShift: string;
  modeGomi: string;
  wd: string[];
  fmtMonth: (y: number, m: number) => string;
  fmtDate: (m: number, d: number, w: string) => string;
  fmtShift: (t: string) => string;
  seasonBtn: Record<string, string>;
  seasonTag: Record<SeasonKey, string>;
  shift: Record<string, [short: string, full: string]>;
  gomi: Record<string, [short: string, full: string]>;
  gomiNote: string;
  noGomi: string;
  offMsg: string;
  msg: Record<SeasonKey, string>;
  footer: string;
  dragHint: string;
  legendTitle: string;
  legendOff: string;
  wxPlace: string;
  rain: string;
  loading: string;
  err: string;
  past: string;
  unknown: string;
  wxLabels: Record<string, string>;
  wxTitle: string;
  feels: string;
  hum: string;
  wind: string;
  precip: string;
  uv: string;
  sun: string;
  hourly: string;
  resetLabel: string;
  sweepHint: string;
  digHint: string;
  scoopHint: string;
  fmtHour: (hh: string) => string;
};

export const LANG: Record<LangKey, LangStrings> = {
  jp: {
    title: 'ガンガのスケジュール',
    today: '今日',
    modeShift: 'シフト',
    modeGomi: 'ゴミの日',
    wd: ['日', '月', '火', '水', '木', '金', '土'],
    fmtMonth: (y, m) => y + '年 ' + (m + 1) + '月',
    fmtDate: (m, d, w) => (m + 1) + '月' + d + '日 (' + w + ')',
    fmtShift: (t) => t + ' 時のシフト',
    seasonBtn: { auto: '自', spring: '春', tsuyu: '梅', summer: '夏', autumn: '秋', winter: '冬' },
    seasonTag: {
      spring: '春・さくら', tsuyu: '梅雨・つゆ', summer: '夏・なつ',
      autumn: '秋・こうよう', winter: '冬・ゆき',
    },
    shift: {
      day: ['日', '日勤'],
      night_in: ['遅', '夜勤入'],
      night_out: ['早', '夜勤明'],
      off: ['休', '休み'],
      paid_leave: ['有', '有給'],
    },
    gomi: {
      burn: ['燃', '燃えるゴミ'],
      plastic: ['プ', 'プラ・資源ゴミ'],
      can: ['缶', 'ビン・カン'],
      nonburn: ['不', '燃えないゴミ'],
    },
    gomiNote: '朝8時までに',
    noGomi: 'ゴミの日じゃないよ',
    offMsg: 'ゆっくり休んでね ♪',
    msg: {
      spring: 'さくらといっしょに、すてきな一日を ♪',
      tsuyu: 'あめの日は かさをさして、ゆっくりいこう ♪',
      summer: 'みどりがきれい！水分ほきゅうもわすれずにね',
      autumn: 'かれはをふみしめて、あきをたのしもう ♪',
      winter: 'さむい日は、あったかくしてね ♪',
    },
    footer: '日にちをタップで詳細 ♪ よこスワイプで月がかわるよ',
    dragHint: 'かさを うごかせるよ',
    legendTitle: 'シフトのいろ',
    legendOff: 'おやすみ',
    wxPlace: 'いけだ（おおさか）のてんき',
    rain: '雨',
    loading: 'よみこみちゅう…',
    err: 'てんきが とれなかった…',
    past: 'すぎた日だよ',
    unknown: 'まだ わからないよ（16日先まで）',
    wxLabels: {
      clear: '快晴', few: 'はれ時々くもり', cloud: 'くもり', fog: 'きり',
      drizzle: 'きりさめ', rain: 'あめ', snow: 'ゆき', shower: 'にわかあめ', storm: 'かみなり',
    },
    wxTitle: 'いまの いけだの てんき',
    feels: 'たいかん', hum: 'しつど', wind: 'かぜ', precip: 'こうすい',
    uv: 'UV', sun: 'ひので / ひのいり', hourly: 'これからの てんき',
    resetLabel: 'ゆきをリセット',
    sweepHint: 'ほうきで はけるよ',
    digHint: 'スコップで あそべるよ',
    scoopHint: 'バケツON → ゆきをタップで ゆきだま',
    fmtHour: (hh) => parseInt(hh, 10) + '時',
  },
  id: {
    title: 'Jadwal Ganga',
    today: 'Hari ini',
    modeShift: 'Shift',
    modeGomi: 'Sampah',
    wd: ID_DAYS,
    fmtMonth: (y, m) => ID_MONTHS[m] + ' ' + y,
    fmtDate: (m, d, w) => w + ', ' + d + ' ' + ID_MONTHS[m],
    fmtShift: (t) => 'Shift ' + t,
    seasonBtn: { auto: 'Auto', spring: 'Semi', tsuyu: 'Hujan', summer: 'Panas', autumn: 'Gugur', winter: 'Salju' },
    seasonTag: {
      spring: 'Semi・Sakura', tsuyu: 'Tsuyu・Hujan', summer: 'Panas',
      autumn: 'Gugur', winter: 'Dingin・Salju',
    },
    shift: {
      day: ['Sg', 'Shift Siang'],
      night_in: ['Ml', 'Shift Malam'],
      night_out: ['Pg', 'Shift Pagi'],
      off: ['Lb', 'Libur'],
      paid_leave: ['Ct', 'Cuti Berbayar'],
    },
    gomi: {
      burn: ['B', 'Sampah Bakar'],
      plastic: ['P', 'Plastik & Daur Ulang'],
      can: ['K', 'Botol & Kaleng'],
      nonburn: ['N', 'Non-Bakar'],
    },
    gomiNote: 'sebelum jam 8 pagi',
    noGomi: 'Bukan hari sampah',
    offMsg: 'Hari libur, santai ya ♪',
    msg: {
      spring: 'Semoga harimu seindah sakura ♪',
      tsuyu: 'Kalau hujan, jangan lupa payungnya ♪',
      summer: 'Hijau segar! Jangan lupa minum air',
      autumn: 'Nikmati daun-daun gugurnya ♪',
      winter: 'Dingin nih, jaga kesehatan ya ♪',
    },
    footer: 'Ketuk tanggal untuk detail ♪ geser samping untuk ganti bulan',
    dragHint: 'Payungnya bisa digeser',
    legendTitle: 'Warna Shift',
    legendOff: 'libur',
    wxPlace: 'Cuaca Ikeda (Osaka)',
    rain: 'Hujan',
    loading: 'Memuat…',
    err: 'Gagal ambil data cuaca',
    past: 'Sudah lewat',
    unknown: 'Belum ada (maks. 16 hari)',
    wxLabels: {
      clear: 'Cerah', few: 'Cerah berawan', cloud: 'Berawan', fog: 'Berkabut',
      drizzle: 'Gerimis', rain: 'Hujan', snow: 'Salju', shower: 'Hujan lokal', storm: 'Badai petir',
    },
    wxTitle: 'Cuaca Ikeda Sekarang',
    feels: 'Terasa', hum: 'Lembap', wind: 'Angin', precip: 'Presipitasi',
    uv: 'UV', sun: 'Terbit / Terbenam', hourly: 'Jam-jam berikutnya',
    resetLabel: 'Reset salju',
    sweepHint: 'Sapu bisa digeser',
    digHint: 'Main pakai skop',
    scoopHint: 'Ember ON → tap salju jadi bola',
    fmtHour: (hh) => hh + ':00',
  },
};
