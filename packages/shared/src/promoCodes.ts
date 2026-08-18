import { collection, getDocs, query, where } from '@react-native-firebase/firestore';
import { db } from './firebase';
import { PromoCode } from './types';

export async function fetchActivePromo(): Promise<PromoCode | null> {
  const q = query(collection(db, 'promoCodes'), where('isActive', '==', true));
  const snap = await getDocs(q);
  return snap.empty ? null : (snap.docs[0].data() as PromoCode);
}
