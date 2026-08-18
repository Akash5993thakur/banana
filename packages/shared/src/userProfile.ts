import { doc, getDoc, setDoc, updateDoc } from '@react-native-firebase/firestore';
import { db } from './firebase';
import { UserProfile } from './types';

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  await setDoc(doc(db, 'users', profile.uid), profile);
}

export interface WorkerServiceInfo {
  skills: string[];
  servicePincodes: string[];
  isAvailable: boolean;
}

export async function updateWorkerServiceInfo(uid: string, info: WorkerServiceInfo): Promise<void> {
  await updateDoc(doc(db, 'users', uid), { ...info });
}
