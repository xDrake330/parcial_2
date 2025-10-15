import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { db, firebaseEnvError } from '../../firebase/config'
import { doc, getDoc, setDoc } from 'firebase/firestore'

export type Post = { id: string; text: string; createdAt: string }
export type Notification = { id: string; text: string; createdAt: string }
export type DM = { id: string; text: string; recipient: string; createdAt: string }

type SocialState = {
  posts: Post[]
  notifications: Notification[]
  dmQueue: DM[]
  notiCount: number
  loading: boolean
  saving: boolean
  error: string | null
  lastSaved: string | null
  isInitialized: boolean
}

const initialState: SocialState = {
  posts: [],
  notifications: [],
  dmQueue: [],
  notiCount: 0,
  loading: false,
  saving: false,
  error: null,
  lastSaved: null,
  isInitialized: false,
}

const userStateRef = (uid: string) => doc(db, 'usersState', uid)

export const loadStateFromFirebase = createAsyncThunk('social/loadState', async (uid: string) => {
  if (firebaseEnvError) {
    console.warn('Firebase not configured, using empty state')
    return { posts: [], notifications: [], dmQueue: [], notiCount: 0, isInitialized: true }
  }
  
  try {
    console.log('Loading state from Firebase for user:', uid)
    const snap = await getDoc(userStateRef(uid))
    if (!snap.exists()) {
      console.log('No existing state found, initializing empty state')
      return { posts: [], notifications: [], dmQueue: [], notiCount: 0, isInitialized: true }
    }
    
    const data = snap.data()
    console.log('State loaded from Firebase:', data)
    return { 
      posts: data.posts ?? [], 
      notifications: data.notifications ?? [], 
      dmQueue: data.dmQueue ?? [], 
      notiCount: data.notiCount ?? 0,
      isInitialized: true
    }
  } catch (error) {
    console.error('Error loading state from Firebase:', error)
    throw error
  }
})

export const saveStateToFirebase = createAsyncThunk(
  'social/saveState',
  async ({ uid, state }: { uid: string; state: Omit<SocialState, 'loading' | 'saving' | 'error' | 'lastSaved' | 'isInitialized'> }) => {
    if (firebaseEnvError) {
      console.warn('Firebase not configured, skipping save')
      return { ...state, lastSaved: new Date().toISOString() }
    }
    
    try {
      console.log('Saving state to Firebase for user:', uid, state)
      const timestamp = new Date().toISOString()
      await setDoc(userStateRef(uid), {
        ...state,
        lastSaved: timestamp
      }, { merge: true })
      console.log('State saved successfully')
      return { ...state, lastSaved: timestamp }
    } catch (error) {
      console.error('Error saving state to Firebase:', error)
      throw error
    }
  }
)

const socialSlice = createSlice({
  name: 'social',
  initialState,
  reducers: {
    addPost(state, action: PayloadAction<{ text: string }>) {
      state.posts.unshift({ id: crypto.randomUUID(), text: action.payload.text, createdAt: new Date().toISOString() })
    },
    deletePost(state, action: PayloadAction<{ id: string }>) {
      state.posts = state.posts.filter(post => post.id !== action.payload.id)
    },
    pushNotification(state, action: PayloadAction<{ text: string }>) {
      state.notifications.push({ id: crypto.randomUUID(), text: action.payload.text, createdAt: new Date().toISOString() })
      state.notiCount = state.notifications.length
    },
    popNotification(state) {
      state.notifications.pop()
      state.notiCount = state.notifications.length
    },
    enqueueDM(state, action: PayloadAction<{ text: string; recipient: string }>) {
      state.dmQueue.push({ id: crypto.randomUUID(), text: action.payload.text, recipient: action.payload.recipient, createdAt: new Date().toISOString() })
    },
    dequeueDM(state) {
      state.dmQueue.shift()
    },
    clearAll(state) {
      state.posts = []; state.notifications = []; state.dmQueue = []; state.notiCount = 0
    },
    clearUserState(state) {
      state.posts = []
      state.notifications = []
      state.dmQueue = []
      state.notiCount = 0
      state.loading = false
      state.saving = false
      state.error = null
      state.lastSaved = null
      state.isInitialized = false
    },
  },
  extraReducers: (b) => {
    b.addCase(loadStateFromFirebase.pending, (s) => { 
      s.loading = true; 
      s.error = null 
    })
     .addCase(loadStateFromFirebase.fulfilled, (s, a) => {
       s.loading = false
       s.isInitialized = true
       s.posts = a.payload.posts ?? []
       s.notifications = a.payload.notifications ?? []
       s.dmQueue = a.payload.dmQueue ?? []
       s.notiCount = a.payload.notiCount ?? (s.notifications?.length ?? 0)
       console.log('State loaded successfully:', a.payload)
     })
     .addCase(loadStateFromFirebase.rejected, (s, a) => { 
       s.loading = false; 
       s.error = a.error.message ?? 'Error al cargar el estado'
       s.isInitialized = true // Mark as initialized even on error
       console.error('Failed to load state:', a.error)
     })
     .addCase(saveStateToFirebase.pending, (s) => {
       s.saving = true
     })
     .addCase(saveStateToFirebase.fulfilled, (s, a) => {
       s.saving = false
       s.lastSaved = a.payload.lastSaved
       console.log('State saved successfully at:', s.lastSaved)
     })
     .addCase(saveStateToFirebase.rejected, (s, a) => { 
       s.saving = false
       s.error = a.error.message ?? 'Error al guardar el estado'
       console.error('Failed to save state:', a.error)
     })
  },
})

export const { addPost, deletePost, pushNotification, popNotification, enqueueDM, dequeueDM, clearAll, clearUserState } = socialSlice.actions
export default socialSlice.reducer
