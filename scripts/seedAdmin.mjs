// One-off admin script to seed categories, services, and promo codes using a
// service account key (bypasses Firestore rules entirely — no user login
// needed). Safe to re-run; every doc uses a fixed id, so it overwrites
// rather than duplicates.
// Run with: node scripts/seedAdmin.mjs <path-to-service-account-key.json>

import { readFileSync } from 'node:fs';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const [, , keyPath] = process.argv;

if (!keyPath) {
  console.error('Usage: node scripts/seedAdmin.mjs <path-to-service-account-key.json>');
  process.exit(1);
}

const serviceAccount = JSON.parse(readFileSync(keyPath, 'utf8'));

const CATEGORIES = [
  { id: 'electrician', name: 'Electrician', description: 'Wiring, switches, fixtures, and electrical repairs.', icon: '💡' },
  { id: 'plumber', name: 'Plumber', description: 'Leaks, taps, pipes, and bathroom fittings.', icon: '🔧' },
  { id: 'carpenter', name: 'Carpenter', description: 'Furniture repair, fittings, and woodwork.', icon: '🪚' },
  { id: 'painter', name: 'Painter', description: 'Wall touch-ups and room painting.', icon: '🎨' },
  { id: 'home_cleaning', name: 'Home Cleaning', description: 'Deep cleaning for kitchens, bathrooms, and living spaces.', icon: '🧹' },
  { id: 'appliance_repair', name: 'Appliance Repair', description: 'Washing machines, fridges, ACs, and more.', icon: '🔌' },
];

const SERVICES = [
  { id: 'electrician-switch-socket', categoryId: 'electrician', name: 'Switch & socket repair', durationLabel: '20–30 min', price: 249 },
  { id: 'electrician-fan-light', categoryId: 'electrician', name: 'Fan / light installation', durationLabel: '30–45 min', price: 399 },
  { id: 'electrician-wiring-inspection', categoryId: 'electrician', name: 'Full wiring inspection', durationLabel: '60–90 min', price: 699 },

  { id: 'plumber-tap-faucet', categoryId: 'plumber', name: 'Tap & faucet repair', durationLabel: '30–45 min', price: 299 },
  { id: 'plumber-pipe-leak', categoryId: 'plumber', name: 'Pipe leak repair', durationLabel: '45–60 min', price: 549 },
  { id: 'plumber-bathroom-fitting', categoryId: 'plumber', name: 'Bathroom fitting install', durationLabel: '1–2 hr', price: 899 },

  { id: 'carpenter-furniture-repair', categoryId: 'carpenter', name: 'Furniture repair', durationLabel: '30–45 min', price: 349 },
  { id: 'carpenter-door-window', categoryId: 'carpenter', name: 'Door / window fitting', durationLabel: '45–75 min', price: 599 },
  { id: 'carpenter-shelving', categoryId: 'carpenter', name: 'Custom shelving install', durationLabel: '1–2 hr', price: 999 },

  { id: 'painter-touch-up', categoryId: 'painter', name: 'Wall touch-up', durationLabel: '60–90 min', price: 499 },
  { id: 'painter-single-room', categoryId: 'painter', name: 'Single room painting', durationLabel: '3–5 hr', price: 1999 },
  { id: 'painter-full-home', categoryId: 'painter', name: 'Full home painting', durationLabel: '1–2 days', price: 6999 },

  { id: 'cleaning-kitchen', categoryId: 'home_cleaning', name: 'Kitchen deep clean', durationLabel: '90–120 min', price: 599 },
  { id: 'cleaning-bathroom', categoryId: 'home_cleaning', name: 'Bathroom deep clean', durationLabel: '45–60 min', price: 399 },
  { id: 'cleaning-full-home', categoryId: 'home_cleaning', name: 'Full home deep clean', durationLabel: '3–4 hr', price: 1499 },

  { id: 'appliance-ac', categoryId: 'appliance_repair', name: 'AC service & repair', durationLabel: '45–60 min', price: 549 },
  { id: 'appliance-washing-machine', categoryId: 'appliance_repair', name: 'Washing machine repair', durationLabel: '45–60 min', price: 499 },
  { id: 'appliance-refrigerator', categoryId: 'appliance_repair', name: 'Refrigerator repair', durationLabel: '60–90 min', price: 599 },
];

const PROMO_CODES = [
  { id: 'firstclean', code: 'FIRSTCLEAN', description: '20% off your first deep-clean', isActive: true },
];

initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

for (const category of CATEGORIES) {
  await db.collection('categories').doc(category.id).set(category);
  console.log(`Seeded category: ${category.name} (${category.id})`);
}

for (const service of SERVICES) {
  await db.collection('services').doc(service.id).set(service);
  console.log(`Seeded service: ${service.name} (${service.id})`);
}

for (const promo of PROMO_CODES) {
  await db.collection('promoCodes').doc(promo.id).set(promo);
  console.log(`Seeded promo: ${promo.code} (${promo.id})`);
}

console.log(
  `Done — seeded ${CATEGORIES.length} categories, ${SERVICES.length} services, ${PROMO_CODES.length} promo code(s).`
);
process.exit(0);
