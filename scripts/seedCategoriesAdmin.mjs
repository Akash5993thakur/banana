// One-off admin script to seed the `categories` collection using a service
// account key (bypasses Firestore rules entirely — no user login needed).
// Run with: node scripts/seedCategoriesAdmin.mjs <path-to-service-account-key.json>

import { readFileSync } from 'node:fs';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const [, , keyPath] = process.argv;

if (!keyPath) {
  console.error('Usage: node scripts/seedCategoriesAdmin.mjs <path-to-service-account-key.json>');
  process.exit(1);
}

const serviceAccount = JSON.parse(readFileSync(keyPath, 'utf8'));

const CATEGORIES = [
  { id: 'electrician', name: 'Electrician', description: 'Wiring, switches, fixtures, and electrical repairs.', icon: '💡', basePrice: 299, durationMinutes: 60 },
  { id: 'plumber', name: 'Plumber', description: 'Leaks, taps, pipes, and bathroom fittings.', icon: '🔧', basePrice: 349, durationMinutes: 60 },
  { id: 'carpenter', name: 'Carpenter', description: 'Furniture repair, fittings, and woodwork.', icon: '🪚', basePrice: 399, durationMinutes: 90 },
  { id: 'painter', name: 'Painter', description: 'Wall touch-ups and room painting.', icon: '🎨', basePrice: 999, durationMinutes: 180 },
  { id: 'home_cleaning', name: 'Home Cleaning', description: 'Deep cleaning for kitchens, bathrooms, and living spaces.', icon: '🧹', basePrice: 499, durationMinutes: 120 },
  { id: 'appliance_repair', name: 'Appliance Repair', description: 'Washing machines, fridges, ACs, and more.', icon: '🔌', basePrice: 349, durationMinutes: 60 },
];

initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

for (const category of CATEGORIES) {
  await db.collection('categories').doc(category.id).set(category);
  console.log(`Seeded: ${category.name} (${category.id})`);
}

console.log(`Done — seeded ${CATEGORIES.length} categories.`);
process.exit(0);
