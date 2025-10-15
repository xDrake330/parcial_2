import { Middleware } from '@reduxjs/toolkit'
import { clearUserState } from '../slices/socialSlice'

let currentUserId: string | null = null

export const userStateMiddleware: Middleware = (store) => (next) => (action) => {
  const result = next(action)
  
  // Check if user changed
  const state = store.getState() as any
  const newUserId = state.auth.user?.uid || null
  
  // If user changed (including logout), clear social state
  if (currentUserId !== newUserId) {
    if (currentUserId !== null) {
      // User changed or logged out, clear the state
      store.dispatch(clearUserState())
      console.log('User changed, clearing social state. Previous:', currentUserId, 'New:', newUserId)
    }
    currentUserId = newUserId
  }
  
  return result
}
