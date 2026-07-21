export type GarbageInfo = {
  text: string;
  icon: string;
  note: string;
  color: string;
  soft: string;
};

/** Local JP garbage day rules (same logic as legacy Rimuru/Universal). */
export function getGarbage(year: number, month: number, day: number): GarbageInfo | null {
  const date = new Date(year, month - 1, day);
  const dow = date.getDay(); // 0 Sun ... 6 Sat
  const weekNum = Math.floor((day - 1) / 7) + 1;

  if (dow === 1 || dow === 4) {
    return {
      text: '燃える',
      icon: '🔥',
      note: 'Sampah terbakar',
      color: '#e76f51',
      soft: 'rgba(231, 111, 81, 0.16)',
    };
  }
  if (dow === 2) {
    if (weekNum === 1) {
      return {
        text: '紙・新聞',
        icon: '📰',
        note: 'Kertas dan koran',
        color: '#4ea8de',
        soft: 'rgba(78, 168, 222, 0.16)',
      };
    }
    if (weekNum === 2 || weekNum === 4) {
      return {
        text: 'ペット',
        icon: '🍾',
        note: 'Botol plastik',
        color: '#52b788',
        soft: 'rgba(82, 183, 136, 0.16)',
      };
    }
    if (weekNum === 3) {
      return {
        text: '粗大・不燃',
        icon: '🛋️',
        note: 'Sampah besar/tidak terbakar',
        color: '#9b5de5',
        soft: 'rgba(155, 93, 229, 0.16)',
      };
    }
  }
  if (dow === 3 && (weekNum === 1 || weekNum === 3)) {
    return {
      text: '缶・ビン',
      icon: '🥫',
      note: 'Kaleng dan botol',
      color: '#f4a261',
      soft: 'rgba(244, 162, 97, 0.16)',
    };
  }
  return null;
}
