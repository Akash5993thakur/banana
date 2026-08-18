import { collection, getDocs, query, where } from '@react-native-firebase/firestore';
import { db } from './firebase';
import { Service } from './types';

export async function fetchServices(categoryId: string): Promise<Service[]> {
  const q = query(collection(db, 'services'), where('categoryId', '==', categoryId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Service);
}
