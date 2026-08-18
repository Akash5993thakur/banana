import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from '@react-native-firebase/firestore';
import { db } from './firebase';
import { fetchUserProfile } from './userProfile';
import { Booking, BookingStatus, UserProfile } from './types';

const bookingsRef = collection(db, 'bookings');

export interface CreateBookingInput {
  customerId: string;
  categoryId: string;
  categoryName: string;
  serviceId: string;
  serviceName: string;
  price: number;
  pincode: string;
  addressLine: string;
  scheduledAt: number;
}

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const ref = doc(bookingsRef);
  const booking: Booking = {
    id: ref.id,
    workerId: null,
    status: 'requested',
    declinedWorkerIds: [],
    createdAt: Date.now(),
    ...input,
  };
  await setDoc(ref, booking);
  return booking;
}

export async function findMatchingWorkers(
  categoryId: string,
  pincode: string,
  excludeIds: string[]
): Promise<UserProfile[]> {
  // Firestore only allows one array-contains per query, so skills is
  // filtered server-side and servicePincodes is filtered client-side.
  const q = query(
    collection(db, 'users'),
    where('role', '==', 'worker'),
    where('skills', 'array-contains', categoryId),
    where('isAvailable', '==', true)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => d.data() as UserProfile)
    .filter((w) => !excludeIds.includes(w.uid) && (w.servicePincodes ?? []).includes(pincode))
    .sort((a, b) => (b.avgRating ?? 0) - (a.avgRating ?? 0));
}

export async function matchBooking(booking: Booking): Promise<Booking> {
  const candidates = await findMatchingWorkers(booking.categoryId, booking.pincode, booking.declinedWorkerIds);
  if (candidates.length === 0) return booking;

  const worker = candidates[0];
  await updateDoc(doc(bookingsRef, booking.id), { workerId: worker.uid, status: 'matched' as BookingStatus });
  return { ...booking, workerId: worker.uid, status: 'matched' };
}

export async function acceptBooking(bookingId: string): Promise<void> {
  await updateDoc(doc(bookingsRef, bookingId), { status: 'accepted' as BookingStatus });
}

// A single combined write (rather than "clear worker" then "assign next")
// so the whole decline+reassign happens while Firestore rules still see the
// declining worker as resource.data.workerId — see firestore.rules.
export async function declineBooking(booking: Booking): Promise<Booking> {
  const declinedWorkerIds = booking.workerId
    ? [...booking.declinedWorkerIds, booking.workerId]
    : booking.declinedWorkerIds;

  const candidates = await findMatchingWorkers(booking.categoryId, booking.pincode, declinedWorkerIds);
  const nextWorker = candidates[0];

  const update = nextWorker
    ? { workerId: nextWorker.uid, status: 'matched' as BookingStatus, declinedWorkerIds }
    : { workerId: null, status: 'requested' as BookingStatus, declinedWorkerIds };

  await updateDoc(doc(bookingsRef, booking.id), update);
  return { ...booking, ...update };
}

export async function updateBookingStatus(bookingId: string, status: BookingStatus): Promise<void> {
  const update: { status: BookingStatus; completedAt?: number } = { status };
  if (status === 'completed') update.completedAt = Date.now();
  await updateDoc(doc(bookingsRef, bookingId), update);
}

export function listenCustomerBookings(customerId: string, cb: (bookings: Booking[]) => void): () => void {
  const q = query(bookingsRef, where('customerId', '==', customerId));
  return onSnapshot(q, (snap) => {
    const bookings = snap.docs.map((d) => d.data() as Booking).sort((a, b) => b.createdAt - a.createdAt);
    cb(bookings);
  });
}

export function listenWorkerJobs(workerId: string, cb: (bookings: Booking[]) => void): () => void {
  const q = query(bookingsRef, where('workerId', '==', workerId));
  return onSnapshot(q, (snap) => {
    const bookings = snap.docs.map((d) => d.data() as Booking).sort((a, b) => b.createdAt - a.createdAt);
    cb(bookings);
  });
}

export function listenBooking(bookingId: string, cb: (booking: Booking | null) => void): () => void {
  return onSnapshot(doc(bookingsRef, bookingId), (snap) => {
    cb(snap.exists() ? (snap.data() as Booking) : null);
  });
}

export interface RecentWorker {
  worker: UserProfile;
  lastBooking: Booking;
}

export async function fetchRecentWorkers(customerId: string, limit = 3): Promise<RecentWorker[]> {
  const q = query(bookingsRef, where('customerId', '==', customerId), where('status', '==', 'completed'));
  const snap = await getDocs(q);
  const completed = snap.docs
    .map((d) => d.data() as Booking)
    .filter((b) => b.workerId)
    .sort((a, b) => b.createdAt - a.createdAt);

  const seen = new Set<string>();
  const lastByWorker: Booking[] = [];
  for (const booking of completed) {
    if (booking.workerId && !seen.has(booking.workerId)) {
      seen.add(booking.workerId);
      lastByWorker.push(booking);
    }
  }

  const results = await Promise.all(
    lastByWorker.slice(0, limit).map(async (lastBooking) => {
      const worker = await fetchUserProfile(lastBooking.workerId as string);
      return worker ? { worker, lastBooking } : null;
    })
  );
  return results.filter((r): r is RecentWorker => r !== null);
}
