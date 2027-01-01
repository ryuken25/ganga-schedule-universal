import PinGate from './components/PinGate';
import ScheduleCalendar from './components/ScheduleCalendar';
import { currentRole, pinConfigured } from '@/lib/pin-auth';
import { getNearestMonthWithData } from '@/lib/schedule-service';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  const role = currentRole();
  if (!role) return <PinGate configured={pinConfigured()} />;

  const now = new Date();
  // Prefer month that actually has seeded rows so calendar never boots empty.
  const boot = await getNearestMonthWithData(now.getFullYear(), now.getMonth() + 1);

  return (
    <ScheduleCalendar
      initialYear={boot.year}
      initialMonth={boot.month}
      initialSchedules={boot.schedules}
      role={role}
    />
  );
}
