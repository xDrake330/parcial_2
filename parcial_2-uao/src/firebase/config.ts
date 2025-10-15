import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const requiredKeys = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
] as const

const missing = requiredKeys.filter((k) => {
  const v = import.meta.env[k as keyof ImportMetaEnv] as unknown as string | undefined
  return !v || String(v).trim() === ''
})

export const firebaseEnvError: string | null = missing.length
  ? `Faltan variables de entorno Firebase: ${missing.join(', ')}`
  : null

const firebaseConfig = !firebaseEnvError
  ? {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string,
      appId: import.meta.env.VITE_FIREBASE_APP_ID as string,
      ...(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
        ? { measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID as string }
        : {}),
    }
  : null

const app = firebaseConfig ? initializeApp(firebaseConfig) : null

export const auth = app ? getAuth(app) : (undefined as unknown as ReturnType<typeof getAuth>)
export const db = app ? getFirestore(app) : (undefined as unknown as ReturnType<typeof getFirestore>)
