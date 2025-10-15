import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import socialReducer from './slices/socialSlice'
import { userStateMiddleware } from './middleware/userStateMiddleware'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    social: socialReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(userStateMiddleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
