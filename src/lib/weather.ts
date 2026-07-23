export type WxCode = 'clear' | 'few' | 'cloud' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'shower' | 'storm';

export function wxInfo(code: number): [WxCode, string] {
  if (code === 0) return ['clear', '#F6C24F'];
  if (code <= 2) return ['few', '#F0C05A'];
  if (code === 3) return ['cloud', '#9FB0BC'];
  if (code === 45 || code === 48) return ['fog', '#AEB8C2'];
  if (code <= 57) return ['drizzle', '#7BB0E8'];
  if (code <= 67) return ['rain', '#5B96D8'];
  if (code <= 77) return ['snow', '#8FC0EA'];
  if (code <= 82) return ['shower', '#5B96D8'];
  if (code <= 86) return ['snow', '#8FC0EA'];
  return ['storm', '#9B7BD8'];
}

export type DailyWx = {
  code: number;
  tx: number;
  tn: number;
  pop: number | null;
};

export type HourlySlot = {
  hh: string;
  temp: string;
  pop: string;
  col: string;
};

export type FullWx = {
  temp: number;
  apparentTemp: number;
  humidity: number;
  weatherCode: number;
  windSpeed: number;
  precipitation: number;
  sunrise: string;
  sunset: string;
  uv: number | null;
  hours: HourlySlot[];
};
