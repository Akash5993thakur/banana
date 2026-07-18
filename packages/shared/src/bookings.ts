import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import { Booking, BookingStatus, UserProfile } from './types';

const bookingsRef = collection(db, 'bookings');

export interface CreateBookingInput {
  customerId: string;
  categoryId: string;
  categoryName: string;
  basePrice: number;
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
  await updateDoc(doc(bookingsRef, bookingId), { status });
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
