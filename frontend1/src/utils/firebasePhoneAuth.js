/**
 * Firebase Phone Auth helper (SMS OTP fallback when WhatsApp OTP is unavailable).
 * Configure these in Astrology - run/frontend1/.env (and Cloudflare Pages):
 *   VITE_FIREBASE_API_KEY=...
 *   VITE_FIREBASE_AUTH_DOMAIN=...
 *   VITE_FIREBASE_PROJECT_ID=...
 *   VITE_FIREBASE_APP_ID=...
 */

let firebaseAuthInstance = null;
let recaptchaVerifier = null;

export function isFirebasePhoneConfigured() {
  return Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN &&
    import.meta.env.VITE_FIREBASE_PROJECT_ID
  );
}

async function getFirebaseAuth() {
  if (firebaseAuthInstance) return firebaseAuthInstance;
  const { initializeApp, getApps } = await import('firebase/app');
  const { getAuth } = await import('firebase/auth');

  const config = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  };

  const app = getApps().length > 0 ? getApps()[0] : initializeApp(config);
  firebaseAuthInstance = getAuth(app);
  return firebaseAuthInstance;
}

export async function sendFirebaseSmsOtp(phoneDigits, containerId = 'firebase-recaptcha-container') {
  if (!isFirebasePhoneConfigured()) {
    throw new Error('Firebase Phone Auth is not configured yet (add VITE_FIREBASE_* keys to .env).');
  }
  const { RecaptchaVerifier, signInWithPhoneNumber } = await import('firebase/auth');
  const auth = await getFirebaseAuth();

  if (recaptchaVerifier) {
    try { recaptchaVerifier.clear(); } catch (_) {}
    recaptchaVerifier = null;
  }

  recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
  });

  const clean = String(phoneDigits || '').replace(/\D/g, '');
  const e164 = clean.length === 10 ? `+91${clean}` : `+${clean}`;
  const confirmationResult = await signInWithPhoneNumber(auth, e164, recaptchaVerifier);
  return confirmationResult;
}
