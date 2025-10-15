import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { auth, firebaseEnvError } from '../../firebase/config'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth'

type AuthState = {
  user: User | null
  status: 'idle' | 'loading' | 'success' | 'error'
  error?: string | null
}

const initialState: AuthState = { user: null, status: 'idle', error: null }

export const signUp = createAsyncThunk('auth/signUp', async ({ email, password }: { email: string; password: string }) => {
  if (firebaseEnvError) throw new Error(firebaseEnvError)
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  return cred.user
})

export const signIn = createAsyncThunk('auth/signIn', async ({ email, password }: { email: string; password: string }) => {
  if (firebaseEnvError) throw new Error(firebaseEnvError)
  const cred = await signInWithEmailAndPassword(auth, email, password)
  return cred.user
})

export const signInWithGoogle = createAsyncThunk('auth/signInWithGoogle', async () => {
  if (firebaseEnvError) throw new Error(firebaseEnvError)
  const provider = new GoogleAuthProvider()
  const cred = await signInWithPopup(auth, provider)
  return cred.user
})

export const signOutThunk = createAsyncThunk('auth/signOut', async () => {
  if (firebaseEnvError) return
  await signOut(auth)
})

export const listenAuth = createAsyncThunk('auth/listenAuth', async () => {
  if (firebaseEnvError) return null
  return await new Promise<User | null>((resolve) => {
    const unsub = onAuthStateChanged(auth, (user) => {
      resolve(user ?? null)
      unsub()
    })
  })
})

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(signUp.fulfilled, (s, a) => { s.user = a.payload; s.status = 'success' })
     .addCase(signIn.fulfilled, (s, a) => { s.user = a.payload; s.status = 'success' })
     .addCase(signInWithGoogle.fulfilled, (s, a) => { s.user = a.payload; s.status = 'success' })
     .addCase(signOutThunk.fulfilled, (s) => { s.user = null; s.status = 'idle' })
     .addCase(listenAuth.fulfilled, (s, a) => { s.user = a.payload })
  },
})

export default authSlice.reducer
