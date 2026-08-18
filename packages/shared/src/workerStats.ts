import { collection, getDocs, query, where } from '@react-native-firebase/firestore';
import { db } from './firebase';
import { Booking } from './types';

export interface WorkerStats {
  jobsToday: number;
  earningsToday: number;
  jobsThisMonth: number;
  earningsThisMonth: number;
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export async function fetchWorkerStats(workerId: string): Promise<WorkerStats> {
  const q = query(
    collection(db, 'bookings'),
    where('workerId', '==', workerId),
    where('status', '==', 'completed')
  );
  const snap = await getDocs(q);
  const completed = snap.docs.map((d) => d.data() as Booking).filter((b) => b.completedAt);

  const now = new Date();
  let jobsToday = 0;
  let earningsToday = 0;
  let jobsThisMonth = 0;
  let earningsThisMonth = 0;

  for (const booking of completed) {
    const completedDate = new Date(booking.completedAt as number);
    if (isSameDay(completedDate, now)) {
      jobsToday += 1;
      earningsToday += booking.price;
    }
    if (isSameMonth(completedDate, now)) {
      jobsThisMonth += 1;
      earningsThisMonth += booking.price;
    }
  }

  return { jobsToday, earningsToday, jobsThisMonth, earningsThisMonth };
}
