import React, { createContext, useContext, useState } from 'react'

const NotifCtx = createContext(null)

const INIT = [
  { id:1, type:'delay',     read:false, shipment:'LX-4401-DXB', time:'14:22' },
  { id:2, type:'delivered', read:false, shipment:'LX-1120-BER', time:'10:45' },
  { id:3, type:'new',       read:true,  shipment:'LX-9901-CAI', time:'09:12' },
]

export function NotificationsProvider({ children }) {
  const [notifs, setNotifs] = useState(INIT)
  const unreadCount  = notifs.filter(n => !n.read).length
  const markAllRead  = () => setNotifs(n => n.map(x => ({ ...x, read:true })))
  const markRead     = (id) => setNotifs(n => n.map(x => x.id===id ? { ...x, read:true } : x))
  const addNotif     = (notif) => setNotifs(n => [{ id:Date.now(), read:false, ...notif }, ...n])
  return (
    <NotifCtx.Provider value={{ notifs, unreadCount, markAllRead, markRead, addNotif }}>
      {children}
    </NotifCtx.Provider>
  )
}

export const useNotifications = () => useContext(NotifCtx)
