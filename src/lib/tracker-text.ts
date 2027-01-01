import type { LangKey } from '@/lib/i18n';

const jp = {
  month: '月', year: '一年',
  asAdmin: 'いま、へんしゅうできます。', asViewer: 'いまは見るだけです。', changePin: 'PINをかえる',
  editShift: 'シフトをかえる', choose: 'えらぶ', checked: 'チェックあり',
  sub: '一日ひとマス、いろで残す一年',
  tabs: 'きろくの種類', add: '＋ ふやす', edit: 'へんしゅう',
  prevYear: '前の年', nextYear: '次の年', prevDay: '前の日', nextDay: '次の日',
  empty: 'まだ何もないよ', clear: '消す', loading: 'よみこみちゅう…',
  loadErr: 'よみこめなかった。', retry: 'もういちど',
  saveErr: 'ほぞんできなかった。もういちどためしてね',
  none: 'まだきろくがないよ',
  editTitle: 'きろくをへんしゅう', newTitle: 'あたらしいきろく',
  kind: 'つけかた', kindColor: 'いろをえらぶ', kindCheck: 'チェックだけ', unchecked: 'チェックなし', checkColor: 'チェックのいろ',
  name: 'なまえ', namePh: 'れい　よく寝た日', icon: 'え', options: 'えらぶもの',
  optionPh: 'れい　8時間', addOption: '＋ えらぶものをふやす', color: 'いろ', otherColor: 'ほかのいろ',
  remove: 'けす', up: '上へ', save: 'ほぞん', cancel: 'やめる', close: 'とじる',
  del: 'このきろくを消す', delSure: 'ほんとうに消す？ もういちど押してね',
  fill: 'なまえと、えらぶものを全部入れてね',
  pin: 'PINを入れてね', wrong: 'PINがちがうよ', many: 'まちがいが多いので、15分待ってね',
  pinErr: 'つながらなかった。もういちどためしてね', pinUnset: 'PINがまだ設定されていません', back: '一文字消す',
};

const id: typeof jp = {
  month: 'Bulan', year: 'Setahun',
  asAdmin: 'Kamu admin, bisa mengubah isi.', asViewer: 'Kamu penonton, cuma bisa lihat.', changePin: 'Ganti PIN',
  editShift: 'Ubah shift', choose: 'Pilih', checked: 'Dicentang',
  sub: 'Satu kotak untuk satu hari',
  tabs: 'Jenis catatan', add: '+ Tambah', edit: 'Ubah',
  prevYear: 'Tahun sebelumnya', nextYear: 'Tahun berikutnya', prevDay: 'Hari sebelumnya', nextDay: 'Hari berikutnya',
  empty: 'Belum diisi', clear: 'Hapus isian', loading: 'Memuat…',
  loadErr: 'Catatan gagal dimuat.', retry: 'Coba lagi',
  saveErr: 'Gagal disimpan. Coba sekali lagi ya',
  none: 'Belum ada catatan',
  editTitle: 'Ubah catatan', newTitle: 'Catatan baru',
  kind: 'Cara isi', kindColor: 'Pilih warna', kindCheck: 'Centang aja', unchecked: 'Belum dicentang', checkColor: 'Warna centang',
  name: 'Nama', namePh: 'Misalnya Tidur nyenyak', icon: 'Gambar', options: 'Pilihan',
  optionPh: 'Misalnya 8 jam', addOption: '+ Tambah pilihan', color: 'Warna', otherColor: 'Warna lain',
  remove: 'Buang', up: 'Naikkan', save: 'Simpan', cancel: 'Batal', close: 'Tutup',
  del: 'Hapus catatan ini', delSure: 'Yakin dihapus? Ketuk sekali lagi',
  fill: 'Isi nama dan semua pilihannya dulu ya',
  pin: 'Masukkan PIN', wrong: 'PIN salah', many: 'Terlalu banyak salah, tunggu 15 menit ya',
  pinErr: 'Gagal tersambung. Coba lagi ya', pinUnset: 'PIN belum dipasang', back: 'Hapus satu angka',
};

export type TrackerText = typeof jp;
export const TT: Record<LangKey, TrackerText> = { jp, id };
