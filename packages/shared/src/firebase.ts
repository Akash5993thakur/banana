import { getAuth } from '@react-native-firebase/auth';
import { getFirestore } from '@react-native-firebase/firestore';

// @react-native-firebase auto-initializes the default app from the native
// google-services.json bundled into each app — no manual config/init needed
// (unlike the old web SDK, which needed EXPO_PUBLIC_FIREBASE_* env vars).
export const auth = getAuth();
export const db = getFirestore();
