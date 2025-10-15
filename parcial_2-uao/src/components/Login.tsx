import { FormEvent, useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store'
import { signIn, signUp, signOutThunk, listenAuth, signInWithGoogle } from '../store/slices/authSlice'
import { loadStateFromFirebase } from '../store/slices/socialSlice'

export default function Login(){
  const dispatch = useDispatch<AppDispatch>()
  const user = useSelector((s: RootState) => s.auth.user)
  const { loading, error, isInitialized } = useSelector((s: RootState) => s.social)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Listen for auth state changes
  useEffect(() => { 
    dispatch(listenAuth()) 
  }, [dispatch])

  // Load state when user logs in (only if not already initialized)
  useEffect(() => { 
    if (user?.uid && !isInitialized) {
      console.log('User logged in, loading state for:', user.uid)
      dispatch(loadStateFromFirebase(user.uid)) 
    }
  }, [dispatch, user?.uid, isInitialized])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!email || !password) return
    dispatch(signIn({ email, password }))
  }

  return (
    <div className="vstack" style={{gap:12}}>
      {user ? (
        <div className="session-card">
          <div className="session-info">
            <div className="session-text">
              <span className="session-label">Sesión iniciada como:</span>
              <span className="session-email">{user.email}</span>
            </div>
            <button className="danger" onClick={() => dispatch(signOutThunk())}>Cerrar sesión</button>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="hstack" style={{gap:8, flexWrap:'wrap'}}>
          <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
          <button type="submit">Iniciar sesión</button>
          <button type="button" className="secondary" onClick={() => dispatch(signUp({ email, password }))}>Registrarse</button>
          <button type="button" className="secondary" onClick={() => dispatch(signInWithGoogle())}>Google</button>
        </form>
      )}
    </div>
  )
}
