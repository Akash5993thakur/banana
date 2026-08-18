import { collection, getDocs, orderBy, query } from '@react-native-firebase/firestore';
import { db } from './firebase';
import { Category } from './types';

export async function fetchCategories(): Promise<Category[]> {
  const snap = await getDocs(query(collection(db, 'categories'), orderBy('name')));
  return snap.docs.map((d) => d.data() as Category);
}
