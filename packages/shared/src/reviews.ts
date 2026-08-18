import { collection, doc, getDoc, getDocs, limit, query, setDoc, updateDoc, where } from '@react-native-firebase/firestore';
import { db } from './firebase';
import { Review } from './types';

const reviewsRef = collection(db, 'reviews');

export async function fetchReviewForBooking(bookingId: string): Promise<Review | null> {
  const q = query(reviewsRef, where('bookingId', '==', bookingId), limit(1));
  const snap = await getDocs(q);
  return snap.empty ? null : (snap.docs[0].data() as Review);
}

export interface SubmitReviewInput {
  bookingId: string;
  customerId: string;
  workerId: string;
  rating: number;
  comment: string;
}

export async function submitReview(input: SubmitReviewInput): Promise<Review> {
  const ref = doc(reviewsRef);
  const review: Review = { id: ref.id, createdAt: Date.now(), ...input };
  await setDoc(ref, review);

  const workerRef = doc(db, 'users', input.workerId);
  const workerSnap = await getDoc(workerRef);
  if (workerSnap.exists()) {
    const worker = workerSnap.data();
    const prevTotal = worker.totalJobs ?? 0;
    const prevAvg = worker.avgRating ?? 0;
    const newTotal = prevTotal + 1;
    const newAvg = (prevAvg * prevTotal + input.rating) / newTotal;
    await updateDoc(workerRef, { totalJobs: newTotal, avgRating: newAvg });
  }

  return review;
}
