import type { LangKey } from '@/lib/i18n';

export const TRACKER_ICONS = ['smile', 'tear', 'mug', 'house', 'desk', 'friends', 'moon', 'heart', 'book', 'run', 'coin'] as const;
export type TrackerIcon = (typeof TRACKER_ICONS)[number];

/** 'color' picks one of several options a day. 'check' has one option, so a day is ticked or not. */
export type TrackerKind = 'color' | 'check';

/** `label` and `title` are null while the built-in wording is used, which follows the language. */
export type TrackerOption = { id: string; label: string | null; color: string };
export type TrackerInput = { kind: TrackerKind; title: string | null; icon: TrackerIcon; options: TrackerOption[] };
export type Tracker = TrackerInput & { id: string };
/** tracker id -> 'YYYY-MM-DD' -> option id */
export type Marks = Record<string, Record<string, string>>;

export const MAX_OPTIONS = 10;
export const MAX_TITLE = 60;
export const MAX_LABEL = 40;

type Words = Record<LangKey, string>;
type Preset = {
  id: string;
  kind: TrackerKind;
  icon: TrackerIcon;
  title: Words;
  options: Array<{ id: string; color: string; label: Words }>;
};

const o = (id: string, color: string, jp: string, idn: string) => ({ id, color, label: { jp, id: idn } });

/** The six sheets a new database starts with. */
export const PRESETS: Preset[] = [
  {
    id: 'mood', kind: 'color', icon: 'smile', title: { jp: 'きぶん', id: 'Mood' },
    options: [
      o('amazing', '#2F7D5B', 'さいこう', 'Luar biasa'),
      o('good', '#F4AFA9', 'いいかんじ', 'Baik'),
      o('okay', '#E6CBA8', 'ふつう', 'Biasa aja'),
      o('low', '#A3B18A', 'いまいち', 'Lesu'),
      o('awful', '#85858E', 'さいあく', 'Buruk'),
    ],
  },
  {
    id: 'cry', kind: 'check', icon: 'tear', title: { jp: 'ないた日', id: 'Nangis' },
    options: [o('yes', '#4F8FD6', 'ないた', 'Nangis')],
  },
  {
    id: 'hangout', kind: 'check', icon: 'friends', title: { jp: 'あそんだ日', id: 'Hangout' },
    options: [o('yes', '#F29A4B', 'あそんだ', 'Hangout')],
  },
  {
    id: 'coffee', kind: 'color', icon: 'mug', title: { jp: 'コーヒー', id: 'Kopi' },
    options: [
      o('none', '#F1E4CA', 'のんでない', 'Nggak ngopi'),
      o('one', '#D6AE7B', '1杯', '1 gelas'),
      o('two', '#A97445', '2杯', '2 gelas'),
      o('three', '#70442A', '3杯', '3 gelas'),
      o('four', '#33201A', '4杯以上', '4 gelas lebih'),
    ],
  },
  {
    id: 'home', kind: 'color', icon: 'house', title: { jp: 'おうちにいた日', id: 'Di rumah aja' },
    options: [
      o('all', '#6B3F24', '一日じゅう家', 'Seharian di rumah'),
      o('quick', '#C8693A', 'ちょっと外出', 'Keluar sebentar'),
      o('mostly_home', '#DDB05E', 'ほとんど家', 'Lebih banyak di rumah'),
      o('mostly_out', '#F0DFC0', 'ほとんど外', 'Lebih banyak di luar'),
    ],
  },
  {
    id: 'quit', kind: 'color', icon: 'desk', title: { jp: '仕事をやめたい日', id: 'Pengen resign' },
    options: [
      o('like', '#F2785C', 'じつは好きな仕事', 'Sebenarnya suka kerjaanku'),
      o('vacation', '#7CC576', '休みがほしい', 'Butuh liburan'),
      o('cant', '#F7CF4A', 'もうむり', 'Udah nggak sanggup'),
      o('resigned', '#4C9BE0', '心の中では退職ずみ', 'Dalam hati udah resign'),
      o('off', '#34343C', 'お休みの日', 'Libur kerja'),
    ],
  },
];

export function trackerTitle(t: Pick<Tracker, 'id' | 'title'>, lang: LangKey): string {
  return t.title ?? PRESETS.find((p) => p.id === t.id)?.title[lang] ?? '';
}

export function optionLabel(trackerId: string, opt: TrackerOption, lang: LangKey): string {
  return opt.label ?? PRESETS.find((p) => p.id === trackerId)?.options.find((x) => x.id === opt.id)?.label[lang] ?? '';
}

export const isDate = (s: unknown): s is string => {
  if (typeof s !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

/** Returns the cleaned tracker, or null when any part of it is not acceptable. */
export function parseTracker(raw: unknown, id: string): TrackerInput | null {
  const r = raw as Partial<Record<keyof TrackerInput, unknown>> | null;
  if (!r || typeof r !== 'object') return null;
  const preset = PRESETS.find((p) => p.id === id);

  const text = (v: unknown, max: number, hasDefault: boolean): string | null | undefined => {
    if (v === null) return hasDefault ? null : undefined;
    const s = typeof v === 'string' ? v.trim() : '';
    return s && s.length <= max ? s : undefined;
  };

  const title = text(r.title, MAX_TITLE, !!preset);
  if (title === undefined) return null;
  if (r.kind !== 'color' && r.kind !== 'check') return null;
  if (!TRACKER_ICONS.includes(r.icon as TrackerIcon)) return null;
  if (!Array.isArray(r.options) || r.options.length < 1 || r.options.length > MAX_OPTIONS) return null;
  if (r.kind === 'check' && r.options.length !== 1) return null;

  const options: TrackerOption[] = [];
  for (const x of r.options as Array<Record<string, unknown> | null>) {
    const oid = x?.id;
    const color = x?.color;
    if (typeof oid !== 'string' || !/^[a-z0-9_]{1,24}$/.test(oid) || options.some((y) => y.id === oid)) return null;
    if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) return null;
    const label = text(x?.label, MAX_LABEL, !!preset?.options.some((y) => y.id === oid));
    if (label === undefined) return null;
    options.push({ id: oid, label, color });
  }
  return { kind: r.kind, title, icon: r.icon as TrackerIcon, options };
}
