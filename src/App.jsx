import { useEffect, useMemo, useRef, useState } from 'react'

const APP_NUM = '179'
const SLUG = 'oral-timer'
const TITLE = '口頭発表練習タイマー'
const KIND = 'TIMER'
const KEY = (k) => `LN_${APP_NUM}_${SLUG}_${k}`

function pingMeta() {
  try {
    const k = KEY('meta')
    const cur = JSON.parse(localStorage.getItem(k) || '{}')
    const now = new Date().toISOString()
    const next = {
      app: APP_NUM,
      slug: SLUG,
      title: TITLE,
      kind: KIND,
      firstUsed: cur.firstUsed || now,
      lastUsed: now,
      count: (cur.count || 0) + 1,
    }
    localStorage.setItem(k, JSON.stringify(next))
  } catch {}
}

function useLocalState(name, initial) {
  const k = KEY(name)
  const [v, setV] = useState(() => {
    try {
      const r = localStorage.getItem(k)
      return r ? JSON.parse(r) : initial
    } catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem(k, JSON.stringify(v)) } catch {}
  }, [k, v])
  return [v, setV]
}

function exportData() {
  const out = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && k.startsWith(`LN_${APP_NUM}_${SLUG}_`)) {
      try { out[k] = JSON.parse(localStorage.getItem(k)) } catch { out[k] = localStorage.getItem(k) }
    }
  }
  const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `learn-note-${APP_NUM}-${SLUG}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const styles = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #2d1b69 100%)', color: '#fff', fontFamily: '-apple-system, BlinkMacSystemFont, system-ui, sans-serif', padding: '20px 16px 80px' },
  wrap: { maxWidth: 720, margin: '0 auto' },
  h: { fontSize: 24, fontWeight: 800, margin: '8px 0 4px', letterSpacing: 0.5 },
  sub: { fontSize: 12, color: '#c4b5fd', marginBottom: 18 },
  card: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 16, marginBottom: 14, backdropFilter: 'blur(8px)' },
  btn: { background: 'linear-gradient(90deg,#7c3aed,#ec4899)', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: 12, fontWeight: 700, cursor: 'pointer', fontSize: 14 },
  btnAlt: { background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 10, cursor: 'pointer', fontSize: 13 },
  input: { width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: 10, borderRadius: 10, fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box' },
  ta: { width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: 10, borderRadius: 10, fontSize: 14, fontFamily: 'inherit', minHeight: 80, resize: 'vertical', boxSizing: 'border-box' },
  row: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
  badge: { display: 'inline-block', padding: '2px 8px', background: 'rgba(124,58,237,0.3)', borderRadius: 6, fontSize: 11, marginRight: 6 },
  small: { fontSize: 11, color: '#a78bfa', marginTop: 4 },
}

function Widget() {
  const [sec, setSec] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [logs, setLogs] = useLocalState('logs', [])
  const ref = useRef(null)
  useEffect(() => {
    if (!running) return
    ref.current = setInterval(() => {
      setSec(s => {
        if (s <= 1) {
          clearInterval(ref.current)
          setRunning(false)
          setLogs(l => [{ at: new Date().toISOString(), kind: 'timer-finish' }, ...l].slice(0,200))
          try { new Audio('data:audio/wav;base64,UklGRl9vAQAVdAB').play() } catch {}
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(ref.current)
  }, [running])
  const m = String(Math.floor(sec/60)).padStart(2,'0')
  const s = String(sec%60).padStart(2,'0')
  const presets = [10, 15, 25, 50]
  return (
    <div>
      <div style={styles.card}>
        <div style={{textAlign:'center', fontSize:64, fontWeight:800, fontVariantNumeric:'tabular-nums'}}>{m}:{s}</div>
        <div style={{...styles.row, justifyContent:'center', marginTop:12}}>
          <button style={styles.btn} onClick={() => setRunning(r=>!r)}>{running ? '一時停止' : 'スタート'}</button>
          <button style={styles.btnAlt} onClick={() => { setRunning(false); setSec(25*60) }}>リセット</button>
        </div>
        <div style={{...styles.row, justifyContent:'center', marginTop:8}}>
          {presets.map(p => (
            <button key={p} style={styles.btnAlt} onClick={() => { setRunning(false); setSec(p*60) }}>{p}分</button>
          ))}
        </div>
      </div>
      <div style={styles.card}>
        <div style={{fontSize:13, marginBottom:8}}>📝 完了ログ {logs.length}件</div>
        {logs.slice(0,8).map((x,i) => (
          <div key={i} style={{fontSize:12, color:'#c4b5fd', marginBottom:4}}>{new Date(x.at).toLocaleString('ja-JP')}</div>
        ))}
      </div>
    </div>
  )
}

function App() {
  useEffect(() => { pingMeta() }, [])
  return (
    <div style={styles.page}>
      <div style={styles.wrap}>
        <div style={{...styles.row, justifyContent: 'space-between'}}>
          <span style={styles.badge}>app179</span>
          <span style={styles.badge}>{KIND}</span>
        </div>
        <h1 style={styles.h}>{TITLE}</h1>
        <div style={styles.sub}>学習Note 200本｜APIゼロ・永久動作｜happyhappy</div>
        <Widget />
        <div style={{...styles.card, marginTop: 24}}>
          <div style={{fontSize: 13, marginBottom: 8}}>📤 データをエクスポート（app000で集計に使えます）</div>
          <button style={styles.btnAlt} onClick={exportData}>JSONダウンロード</button>
        </div>
        <div style={styles.small}>このアプリのデータは端末内（localStorage）にのみ保存されます。</div>
      </div>
    </div>
  )
}

export default App
