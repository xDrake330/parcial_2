import { useSelector } from 'react-redux'
import type { RootState } from '../store'

export default function Header(){
  const noti = useSelector((s: RootState) => s.social.notiCount)
  const saving = useSelector((s: RootState) => s.social.saving)
  const lastSaved = useSelector((s: RootState) => s.social.lastSaved)

  return (
    <header className="app">
      <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
        <img 
          src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHRleHQgeD0iMjAiIHk9IjI1IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjQiIGZvbnQtd2VpZ2h0PSJib2xkIiBmaWxsPSIjZGMzNTQ1Ij51YW88L3RleHQ+Cjwvc3ZnPgo=" 
          alt="UAO" 
          style={{width: '40px', height: '40px'}}
        />
        <h3 style={{margin:0}}>Social</h3>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
        <div>🔔 Notificaciones: <strong>{noti}</strong></div>
        {saving && <div className="muted" style={{fontSize: '12px'}}>💾 Guardando...</div>}
        {lastSaved && !saving && (
          <div className="muted" style={{fontSize: '12px'}}>
            ✅ Guardado {new Date(lastSaved).toLocaleTimeString()}
          </div>
        )}
      </div>
    </header>
  )
}
