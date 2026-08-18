import { collection, deleteDoc, doc, getDocs, query, setDoc, where } from '@react-native-firebase/firestore';
import { db } from './firebase';
import { Address } from './types';

const addressesRef = collection(db, 'addresses');

export async function fetchAddresses(customerId: string): Promise<Address[]> {
  const q = query(addressesRef, where('customerId', '==', customerId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as Address);
}

export async function saveAddress(address: Omit<Address, 'id'> & { id?: string }): Promise<Address> {
  const ref = address.id ? doc(addressesRef, address.id) : doc(addressesRef);
  const saved: Address = { ...address, id: ref.id };
  await setDoc(ref, saved);
  return saved;
}

export async function deleteAddress(id: string): Promise<void> {
  await deleteDoc(doc(addressesRef, id));
}
