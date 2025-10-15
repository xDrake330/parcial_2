import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store'
import { saveStateToFirebase } from '../store/slices/socialSlice'

export const usePersistence = () => {
  const dispatch = useDispatch<AppDispatch>()
  const user = useSelector((s: RootState) => s.auth.user)
  const { posts, notifications, dmQueue, notiCount, isInitialized } = useSelector((s: RootState) => s.social)
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const currentUserIdRef = useRef<string | null>(null)

  // Track user changes
  useEffect(() => {
    currentUserIdRef.current = user?.uid || null
  }, [user?.uid])

  useEffect(() => {
    // Only save if user is logged in and state is initialized
    if (!user?.uid || !isInitialized) return

    // Don't save if user changed (middleware will handle clearing)
    if (currentUserIdRef.current !== user.uid) {
      console.log('User changed, skipping save')
      return
    }

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }

    // Debounce saves to avoid excessive Firebase calls
    saveTimeoutRef.current = setTimeout(() => {
      const stateToSave = { posts, notifications, dmQueue, notiCount }
      console.log('Saving state for user:', user.uid)
      dispatch(saveStateToFirebase({ uid: user.uid, state: stateToSave }))
    }, 1000) // Wait 1 second after last change

    // Cleanup timeout on unmount
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current)
      }
    }
  }, [posts, notifications, dmQueue, notiCount, user?.uid, isInitialized, dispatch])

  // Save immediately on unmount (only if user hasn't changed)
  useEffect(() => {
    return () => {
      if (user?.uid && isInitialized && currentUserIdRef.current === user.uid) {
        const stateToSave = { posts, notifications, dmQueue, notiCount }
        console.log('Saving state on unmount for user:', user.uid)
        dispatch(saveStateToFirebase({ uid: user.uid, state: stateToSave }))
      }
    }
  }, [user?.uid, isInitialized, dispatch])
}
