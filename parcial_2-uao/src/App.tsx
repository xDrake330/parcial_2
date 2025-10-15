import Header from './components/Header'
import { firebaseEnvError } from './firebase/config'
import Login from './components/Login'
import SocialBoard from './components/SocialBoard'
import { useSelector } from 'react-redux'
import type { RootState } from './store'

export default function App(){
  const user = useSelector((s: RootState) => s.auth.user)

  return (
    <div className="container">
      <Header />
      {firebaseEnvError && (
        <div className="card" style={{marginBottom:16, borderColor:'#fde047'}}>
          <div className="vstack">
            <strong>Configuración de Firebase incompleta</strong>
            <span className="muted">{firebaseEnvError}</span>
            <span className="muted">Crea y completa tu archivo .env.local basado en .env.example, luego reinicia el servidor.</span>
          </div>
        </div>
      )}
      <div className="card" style={{marginBottom:16}}>
        <Login />
      </div>
      {user && (
        <div className="card">
          <SocialBoard />
        </div>
      )}
      {!user && <p className="muted">Inicia sesión para ver tu tablero.</p>}
    </div>
  )
}
