import type { TrackerIcon as Name } from '@/lib/trackers';

const PATHS: Record<Name, React.ReactNode> = {
  smile: <><circle cx="24" cy="24" r="18" /><path d="M17 19.5v1M31 19.5v1M15.5 28c2 4 5 6 8.500 6s6.500-2 8.500-6" /></>,
  tear: <><circle cx="24" cy="24" r="18" /><path d="M14 19c1.500 1.800 4.500 1.800 6 0M28 19c1.500 1.800 4.500 1.800 6 0M20 34c1-1.800 2.400-2.600 4-2.600s3 .800 4 2.600M33 24c-1.800 2.400-2.600 3.900-2.600 5.200a2.600 2.600 0 0 0 5.200 0c0-1.300-.800-2.800-2.600-5.200z" /></>,
  mug: <><path d="M10 20h23v13a7 7 0 0 1-7 7h-9a7 7 0 0 1-7-7zM33 23h3a5 5 0 0 1 0 10h-3M17 14c-2-2.500 2-4 0-7M25 14c-2-2.500 2-4 0-7" /></>,
  house: <><path d="M7 23 24 10l17 13M12 20v20h24V20M20 40V29h8v11M32 15V8h4v10" /></>,
  desk: <><path d="M8 10h23v17H8zM19.500 27v5M14 32h11M4 38h40M35 26h6v8h-6zM41 28h1.500a2 2 0 0 1 0 4H41M37 22c-1-1.300 1-2 0-3.500" /></>,
  friends: <><circle cx="17" cy="17" r="6.500" /><circle cx="33" cy="19" r="5" /><path d="M5 39c0-7 5-11 12-11s12 4 12 11M33 29c6 0 10 3.500 10 10" /></>,
  moon: <><path d="M38 28A16 16 0 1 1 21 9a13 13 0 0 0 17 19zM31 9h7l-7 8h7" /></>,
  heart: <path d="M24 40S7 30 7 18.500A8.500 8.500 0 0 1 24 15a8.500 8.500 0 0 1 17 3.500C41 30 24 40 24 40z" />,
  book: <><path d="M24 14c-4-3-10-4-17-3v25c7-1 13 0 17 3 4-3 10-4 17-3V11c-7-1-13 0-17 3zM24 14v25M12 18c3 0 5 .400 7 1.300M12 25c3 0 5 .400 7 1.300" /></>,
  run: <><path d="M6 33c0-4 1-9 2-13 3 3 7 3 9 0l12 9c3 2 12 1 13 7v3H8c-2 0-2-3-2-6zM22 24l-3 3M26 27l-3 3M6 34h36" /></>,
  coin: <><circle cx="24" cy="24" r="17" /><circle cx="24" cy="24" r="12" /><path d="M19 18l5 6 5-6M24 24v8M20 26.500h8M20 30h8" /></>,
};

export default function TrackerIcon({ name, size }: { name: Name; size: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block', flex: '0 0 auto' }}>
      {PATHS[name]}
    </svg>
  );
}
