// import React, { useState, useEffect, useCallback } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { useTranslation } from 'react-i18next'

// function Icon({ name, size=18, color, fill=0 }) {
//   return <span className="material-symbols-outlined" style={{ fontSize:size, color:color||'inherit', flexShrink:0, fontVariationSettings:`'FILL' ${fill}` }}>{name}</span>
// }

// const SVC_COLOR = { express:'var(--error)', standard:'var(--primary)', economy:'var(--success)' }

// export function HistoryPage() {
//   const { t }  = useTranslation()
//   const navigate = useNavigate()
//   const [estimates, setEstimates] = useState([])
//   const [bookings,  setBookings]  = useState([])
//   const [tab,   setTab]   = useState('estimates')
//   const [sort,  setSort]  = useState('date')

//   const load = useCallback(() => {
//     try { setEstimates(JSON.parse(localStorage.getItem('le_history') || '[]')) } catch {}
//     try { setBookings (JSON.parse(localStorage.getItem('le_bookings')|| '[]')) } catch {}
//   }, [])

//   useEffect(() => { load() }, [load])

//   const clearAll = () => {
//     const key  = tab === 'estimates' ? 'le_history' : 'le_bookings'
//     const tabLabel = t(tab==='estimates' ? 'history.tabEstimates' : 'history.tabBookings')
//     if (!window.confirm(t('history.clearConfirm', { tab: tabLabel }))) return
//     localStorage.removeItem(key)
//     if (tab==='estimates') setEstimates([])
//     else setBookings([])
//   }

//   const recalculate = (item) => {
//     sessionStorage.setItem('le_prefill', JSON.stringify(item))
//     navigate('/')
//   }

//   const items  = tab === 'estimates' ? estimates : bookings
//   const sorted = [...items].sort((a, b) => {
//     if (sort === 'price') return (b.bestPrice||b.price||0) - (a.bestPrice||a.price||0)
//     return new Date(b.timestamp) - new Date(a.timestamp)
//   })

//   return (
//     <div className="page-enter">
//       {/* Header */}
//       <div style={{ marginBottom:'1.75rem' }}>
//         <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
//           <span style={{ display:'inline-block', width:24, height:2, background:'var(--accent)', borderRadius:2 }} />
//           <span style={{ fontSize:10, fontWeight:700, letterSpacing:'2px', textTransform:'uppercase', color:'var(--warn)' }}>
//             {t('history.eyebrow')}
//           </span>
//         </div>
//         <h1 style={{ fontSize:'clamp(26px,4vw,38px)', fontWeight:800, color:'var(--primary)', letterSpacing:'-0.5px', marginBottom:6, transition:'color var(--transition-slow)' }}>
//           {t('history.title')}
//         </h1>
//         <p style={{ fontSize:14, color:'var(--txt2)' }}>{t('history.subtitle')}</p>
//       </div>

//       {/* Controls */}
//       <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem', flexWrap:'wrap', gap:10 }}>
//         <div style={{ display:'flex', gap:4, background:'var(--bg-high)', padding:4, borderRadius:10 }} role="tablist">
//           {[['estimates',t('history.tabEstimates')],['bookings',t('history.tabBookings')]].map(([id,label])=>(
//             <button key={id} role="tab" aria-selected={tab===id} onClick={()=>setTab(id)}
//               style={{ padding:'8px 16px', border:'none', borderRadius:8, fontSize:13, fontWeight:700,
//                 cursor:'pointer', fontFamily:'inherit',
//                 background:tab===id?'var(--bg-card)':'transparent',
//                 color:tab===id?'var(--primary)':'var(--txt3)',
//                 boxShadow:tab===id?'var(--nav-active-shadow)':'none', transition:'all var(--transition)' }}>
//               {label}
//             </button>
//           ))}
//         </div>
//         <div style={{ display:'flex', gap:8, alignItems:'center' }}>
//           <select value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort order"
//             style={{ padding:'7px 12px', background:'var(--bg-card)', border:'1px solid var(--border)',
//               borderRadius:8, fontSize:13, color:'var(--txt2)', fontFamily:'inherit', cursor:'pointer',
//               outline:'none', transition:'all var(--transition)' }}>
//             <option value="date">{t('history.sortDate')}</option>
//             <option value="price">{t('history.sortPrice')}</option>
//           </select>
//           {items.length > 0 && (
//             <button onClick={clearAll}
//               style={{ padding:'7px 14px', background:'var(--error-bg)', border:'1px solid var(--error)',
//                 borderRadius:8, fontSize:12, fontWeight:600, color:'var(--error)', cursor:'pointer',
//                 fontFamily:'inherit', transition:'all var(--transition)' }}>
//               {t('history.clearAll')}
//             </button>
//           )}
//         </div>
//       </div>

//       {/* Empty state */}
//       {sorted.length === 0 ? (
//         <div className="scale-in" style={{ background:'var(--bg-card)', borderRadius:12, padding:'4rem 2rem',
//           textAlign:'center', border:'1px solid var(--border)', boxShadow:'var(--shadow-md)' }}>
//           <Icon name="inbox" size={48} color="var(--bg-highest)" />
//           <p style={{ fontSize:16, fontWeight:700, color:'var(--txt2)', marginTop:16, marginBottom:6 }}>{t('history.empty')}</p>
//           <p style={{ fontSize:13, color:'var(--txt3)', marginBottom:'1.5rem' }}>{t('history.emptySub')}</p>
//           <button onClick={()=>navigate('/')}
//             style={{ padding:'11px 24px', background:'var(--primary)', color:'var(--txt-inv)', border:'none',
//               borderRadius:10, fontSize:14, fontWeight:700, cursor:'pointer', fontFamily:'inherit',
//               boxShadow:'var(--shadow-md)', transition:'all var(--transition)' }}>
//             {t('history.startEstimating')}
//           </button>
//         </div>
//       ) : (
//         <div className="stagger" style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
//           {sorted.map((item, i) => (
//             <div key={item.id||i} className="fade-up"
//               style={{ background:'var(--bg-card)', borderRadius:12, padding:'1.25rem 1.5rem',
//                 boxShadow:'var(--shadow-sm)', display:'flex', justifyContent:'space-between',
//                 alignItems:'center', flexWrap:'wrap', gap:12,
//                 borderInlineStart:`3px solid ${SVC_COLOR[item.service]||'var(--primary)'}`,
//                 border:'1px solid var(--border)', transition:'all var(--transition)',
//                 cursor:'default' }}
//               onMouseEnter={e=>{ e.currentTarget.style.boxShadow='var(--shadow-md)'; e.currentTarget.style.transform='translateY(-1px)' }}
//               onMouseLeave={e=>{ e.currentTarget.style.boxShadow='var(--shadow-sm)'; e.currentTarget.style.transform='translateY(0)' }}>
//               <div>
//                 {tab==='bookings' && item.trackingNumber && (
//                   <span style={{ fontFamily:'monospace', fontSize:11, fontWeight:700, color:'var(--primary)',
//                     background:'var(--bg-low)', padding:'2px 8px', borderRadius:4, display:'inline-block', marginBottom:6 }}>
//                     {item.trackingNumber}
//                   </span>
//                 )}
//                 <p style={{ fontSize:14, fontWeight:700, color:'var(--primary)' }}>{item.origin} → {item.destination}</p>
//                 <p style={{ fontSize:12, color:'var(--txt3)', marginTop:2 }}>
//                   {item.weight} {t('common.kg')}
//                   {item.service && <> · {t(`service.${item.service}`)}</>}
//                   {item.carrier && <> · {item.carrier}</>}
//                 </p>
//                 <p style={{ fontSize:11, color:'var(--bg-highest)', marginTop:4 }}>
//                   {new Date(item.timestamp).toLocaleString()}
//                 </p>
//               </div>
//               <div style={{ display:'flex', alignItems:'center', gap:12 }}>
//                 {(item.bestPrice || item.price) && (
//                   <div style={{ textAlign:'end' }}>
//                     <span style={{ display:'block', fontSize:10, color:'var(--txt3)', textTransform:'uppercase', letterSpacing:'1px' }}>
//                       {t('history.bestPrice')}
//                     </span>
//                     <span style={{ fontSize:20, fontWeight:800, color:'var(--primary)' }}>
//                       ${(item.bestPrice||item.price)?.toFixed(2)}
//                     </span>
//                   </div>
//                 )}
//                 {tab==='estimates' && (
//                   <button onClick={()=>recalculate(item)}
//                     style={{ padding:'9px 16px', background:'var(--bg-low)', border:'1px solid var(--border)',
//                       borderRadius:8, fontSize:13, fontWeight:600, color:'var(--primary)', cursor:'pointer',
//                       fontFamily:'inherit', display:'flex', alignItems:'center', gap:6,
//                       whiteSpace:'nowrap', transition:'all var(--transition)' }}
//                     onMouseEnter={e=>e.currentTarget.style.background='var(--bg-high)'}
//                     onMouseLeave={e=>e.currentTarget.style.background='var(--bg-low)'}>
//                     <Icon name="refresh" size={15} color="var(--primary)" /> {t('history.recalc')}
//                   </button>
//                 )}
//                 {tab==='bookings' && item.trackingNumber && (
//                   <button onClick={()=>navigate('/track',{state:{trackingNumber:item.trackingNumber}})}
//                     style={{ padding:'9px 16px', background:'var(--primary)', color:'var(--txt-inv)',
//                       border:'none', borderRadius:8, fontSize:13, fontWeight:600, cursor:'pointer',
//                       fontFamily:'inherit', display:'flex', alignItems:'center', gap:6,
//                       transition:'all var(--transition)' }}>
//                     <Icon name="local_shipping" size={15} color="var(--txt-inv)" /> {t('history.track')}
//                   </button>
//                 )}
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   )
// }


import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

function Icon({ name, size=18, color }) {
  return <span className="material-symbols-outlined" style={{ fontSize:size,color:color||'inherit',flexShrink:0 }}>{name}</span>
}

export function HistoryPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [estimates, setEstimates] = useState([])
  const [bookings,  setBookings]  = useState([])
  const [tab, setTab] = useState('estimates')
  const [sort, setSort] = useState('date')

  useEffect(() => {
    try { setEstimates(JSON.parse(localStorage.getItem('le_history') || '[]')) } catch {}
    try { setBookings (JSON.parse(localStorage.getItem('le_bookings')|| '[]')) } catch {}
  }, [])

  const clearAll = () => {
    if (!window.confirm('Clear all history?')) return
    localStorage.removeItem(tab==='estimates'?'le_history':'le_bookings')
    if (tab==='estimates') setEstimates([])
    else setBookings([])
  }

  const recalculate = (item) => {
    // store in sessionStorage for estimator to pick up
    sessionStorage.setItem('le_prefill', JSON.stringify(item))
    navigate('/')
  }

  const items = tab==='estimates' ? [...estimates] : [...bookings]
  const sorted = [...items].sort((a,b) => {
    if (sort==='date')  return new Date(b.timestamp)-new Date(a.timestamp)
    if (sort==='price') return (b.bestPrice||b.price||0)-(a.bestPrice||a.price||0)
    return 0
  })

  const serviceColor = { express:'#D40511', standard:'#000666', economy:'#1a6b3c' }

  return (
    <div>
      <div style={{ marginBottom:'1.75rem' }}>
        <div style={{ display:'flex',alignItems:'center',gap:8,marginBottom:6 }}>
          <span style={{ display:'inline-block',width:24,height:2,background:'#fdc003',borderRadius:2 }}/>
          <span style={{ fontSize:10,fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:'#785900' }}>Archive</span>
        </div>
        <h1 style={{ fontSize:'clamp(26px,4vw,38px)',fontWeight:800,color:'#000666',letterSpacing:'-0.5px',marginBottom:6 }}>{t('history.title')}</h1>
        <p style={{ fontSize:14,color:'#454652' }}>{t('history.subtitle')}</p>
      </div>

      {/* Tabs + controls */}
      <div className="history-toolbar" style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'1.25rem',flexWrap:'wrap',gap:10 }}>
        <div className="responsive-tabs" style={{ display:'flex',gap:4,background:'#e8e8ea',padding:4,borderRadius:10 }}>
          {[['estimates',t('nav.estimate')],['bookings','Bookings']].map(([id,label])=>(
            <button key={id} onClick={()=>setTab(id)} style={{ padding:'8px 16px',border:'none',borderRadius:8,fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:'inherit',background:tab===id?'white':'transparent',color:tab===id?'#000666':'#767683',boxShadow:tab===id?'0 2px 8px rgba(0,6,102,0.08)':'none',transition:'all 0.2s' }}>{label}</button>
          ))}
        </div>
        <div className="history-controls" style={{ display:'flex',gap:8,alignItems:'center' }}>
          <select value={sort} onChange={e=>setSort(e.target.value)} style={{ padding:'7px 12px',background:'white',border:'1px solid #e8e8ea',borderRadius:8,fontSize:13,color:'#454652',fontFamily:'inherit',cursor:'pointer' }}>
            <option value="date">{t('history.sortDate')}</option>
            <option value="price">{t('history.sortPrice')}</option>
          </select>
          {items.length>0&&<button onClick={clearAll} style={{ padding:'7px 14px',background:'#ffdad6',border:'none',borderRadius:8,fontSize:12,fontWeight:600,color:'#ba1a1a',cursor:'pointer',fontFamily:'inherit' }}>{t('history.clearAll')}</button>}
        </div>
      </div>

      {sorted.length === 0 ? (
        <div style={{ background:'white',borderRadius:12,padding:'4rem 2rem',textAlign:'center',boxShadow:'0 4px 20px rgba(26,35,126,0.06)' }}>
          <Icon name="inbox" size={48} color="#c6c5d4"/>
          <p style={{ fontSize:16,fontWeight:700,color:'#454652',marginTop:16,marginBottom:6 }}>{t('history.empty')}</p>
          <p style={{ fontSize:13,color:'#767683',marginBottom:'1.5rem' }}>{t('history.emptySub')}</p>
          <button onClick={()=>navigate('/')} style={{ padding:'11px 24px',background:'#000666',color:'white',border:'none',borderRadius:10,fontSize:14,fontWeight:700,cursor:'pointer',fontFamily:'inherit',boxShadow:'0 8px 20px rgba(0,6,102,0.2)' }}>
            Start Estimating →
          </button>
        </div>
      ) : (
        <div style={{ display:'flex',flexDirection:'column',gap:'0.75rem' }}>
          {sorted.map((item,i) => (
            <div key={item.id||i} className="history-card" style={{ background:'white',borderRadius:12,padding:'1.25rem 1.5rem',boxShadow:'0 2px 10px rgba(26,35,126,0.04)',display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12,borderLeft:`3px solid ${serviceColor[item.service]||'#000666'}` }}>
              <div>
                {tab==='bookings'&&item.trackingNumber&&(
                  <span style={{ fontFamily:'monospace',fontSize:11,fontWeight:700,color:'#000666',background:'#f3f3f5',padding:'2px 8px',borderRadius:4,display:'inline-block',marginBottom:6 }}>{item.trackingNumber}</span>
                )}
                <p style={{ fontSize:14,fontWeight:700,color:'#000666' }}>{item.origin} → {item.destination}</p>
                <p style={{ fontSize:12,color:'#767683',marginTop:2 }}>
                  {item.weight} kg · {item.service}
                  {item.carrier&&<> · {item.carrier}</>}
                  {(item.length&&item.width&&item.height)&&<> · {item.length}×{item.width}×{item.height} cm</>}
                </p>
                <p style={{ fontSize:11,color:'#c6c5d4',marginTop:4 }}>{new Date(item.timestamp).toLocaleString()}</p>
              </div>
              <div className="history-card-actions" style={{ display:'flex',alignItems:'center',gap:12 }}>
                {(item.bestPrice||item.price)&&(
                  <div style={{ textAlign:'right' }}>
                    <span style={{ display:'block',fontSize:10,color:'#767683',textTransform:'uppercase',letterSpacing:'1px' }}>Best Price</span>
                    <span style={{ fontSize:20,fontWeight:800,color:'#000666' }}>${(item.bestPrice||item.price)?.toFixed(2)}</span>
                  </div>
                )}
                {tab==='estimates'&&(
                  <button onClick={()=>recalculate(item)} style={{ padding:'9px 16px',background:'#f3f3f5',border:'none',borderRadius:8,fontSize:13,fontWeight:600,color:'#000666',cursor:'pointer',fontFamily:'inherit',display:'flex',alignItems:'center',gap:6,whiteSpace:'nowrap' }}>
                    <Icon name="refresh" size={15} color="#000666"/> {t('history.recalc')}
                  </button>
                )}
                {tab==='bookings'&&item.trackingNumber&&(
                  <button onClick={()=>navigate('/track',{state:{trackingNumber:item.trackingNumber}})} style={{ padding:'9px 16px',background:'#000666',color:'white',border:'none',borderRadius:8,fontSize:13,fontWeight:600,cursor:'pointer',fontFamily:'inherit',display:'flex',alignItems:'center',gap:6 }}>
                    <Icon name="local_shipping" size={15} color="white"/> Track
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
