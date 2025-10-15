import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store'
import { addPost, deletePost, pushNotification, popNotification, enqueueDM, dequeueDM } from '../store/slices/socialSlice'
import { useState, useRef, useEffect } from 'react'
import { usePersistence } from '../hooks/usePersistence'

export default function SocialBoard(){
  const dispatch = useDispatch<AppDispatch>()
  const { posts, notifications, dmQueue, notiCount, loading, saving, error } = useSelector((s: RootState) => s.social)
  const user = useSelector((s: RootState) => s.auth.user)

  const [postText, setPostText] = useState('')
  const [notiText, setNotiText] = useState('')
  const [dmText, setDmText] = useState('')
  const [dmRecipient, setDmRecipient] = useState('')
  const [dmError, setDmError] = useState('')

  // Refs for auto-scroll
  const notificationsRef = useRef<HTMLDivElement>(null)
  const dmQueueRef = useRef<HTMLDivElement>(null)

  // Use persistence hook
  usePersistence()

  // Auto-scroll functions
  const scrollToBottom = (ref: React.RefObject<HTMLDivElement>) => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight
    }
  }

  // Auto-scroll when notifications change
  useEffect(() => {
    if (notifications.length > 0) {
      setTimeout(() => scrollToBottom(notificationsRef), 100)
    }
  }, [notifications.length])

  // Auto-scroll when DM queue changes
  useEffect(() => {
    if (dmQueue.length > 0) {
      setTimeout(() => scrollToBottom(dmQueueRef), 100)
    }
  }, [dmQueue.length])

  const handleSendDM = () => {
    if (!dmText.trim()) return
    if (!dmRecipient.trim()) {
      setDmError('Debes indicar un destinatario')
      return
    }
    setDmError('')
    dispatch(enqueueDM({ text: dmText.trim(), recipient: dmRecipient.trim() }))
    setDmText('')
    setDmRecipient('')
  }

  // Show loading state
  if (loading) {
    return (
      <div className="layout-container">
        <div className="card" style={{textAlign: 'center', padding: '2rem'}}>
          <div className="muted">Cargando tu estado desde Firebase...</div>
        </div>
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className="layout-container">
        <div className="card" style={{textAlign: 'center', padding: '2rem'}}>
          <div className="error-message">{error}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="layout-container">
      {/* Primera fila: Notificaciones y Mensajes Directos */}
      <div className="top-row">
        <section className="chat-section">
          <h4>Notificaciones</h4>
          <div className="chat-controls">
            <div className="hstack">
              <input value={notiText} onChange={e=>setNotiText(e.target.value)} placeholder="Nueva notificación" />
              <button onClick={() => { if (!notiText.trim()) return; dispatch(pushNotification({ text: notiText.trim() })); setNotiText('') }}>Agregar notificación</button>
              <button className="secondary" onClick={() => dispatch(popNotification())} disabled={notifications.length===0}>Eliminar última notificación</button>
            </div>
          </div>
          <div className="chat-content" ref={notificationsRef}>
            <div className="vstack">
              {notifications.slice().reverse().map(n => (
                <div key={n.id} className="chat-bubble notification">
                  <div>{n.text}</div>
                  <div className="chat-timestamp">{new Date(n.createdAt).toLocaleTimeString()}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="chat-section">
          <h4>Mensajes Directos</h4>
          <div className="chat-controls">
            <div className="vstack">
              <input value={dmRecipient} onChange={e=>setDmRecipient(e.target.value)} placeholder="Destinatario (correo o nombre)" />
              <div className="hstack">
                <input value={dmText} onChange={e=>setDmText(e.target.value)} placeholder="Nuevo DM" />
                <button onClick={handleSendDM}>Enviar mensaje</button>
                <button className="secondary" onClick={() => dispatch(dequeueDM())} disabled={dmQueue.length===0}>Borrar mensaje</button>
              </div>
              {dmError && <div className="error-message">{dmError}</div>}
            </div>
          </div>
          <div className="chat-content" ref={dmQueueRef}>
            <div className="vstack">
              {dmQueue.map(dm => (
                <div key={dm.id} className="chat-bubble dm-with-recipient">
                  <div className="dm-recipient">➤ Para: {dm.recipient}</div>
                  <div className="dm-message">Mensaje: {dm.text}</div>
                  <div className="chat-timestamp">{new Date(dm.createdAt).toLocaleTimeString()}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Segunda fila: Publicaciones */}
      <div className="bottom-row">
        <section className="chat-section">
          <h4>Publicaciones</h4>
          <div className="chat-controls">
            <div className="hstack">
              <input value={postText} onChange={e=>setPostText(e.target.value)} placeholder="Escribe un post" />
              <button onClick={() => { if (!postText.trim()) return; dispatch(addPost({ text: postText.trim() })); setPostText('') }}>Publicar</button>
            </div>
          </div>
          <div className="chat-content">
            <div className="vstack">
              {posts.map(p => (
                <div key={p.id} className="timeline-item">
                  <div className="timeline-header">
                    <div className="timeline-date">{new Date(p.createdAt).toLocaleString()}</div>
                    <button 
                      className="delete-btn" 
                      onClick={() => dispatch(deletePost({ id: p.id }))}
                      title="Eliminar publicación"
                    >
                      🗑️
                    </button>
                  </div>
                  <div className="timeline-content">{p.text}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
