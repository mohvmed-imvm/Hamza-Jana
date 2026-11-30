import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CONFIG } from '../config'

const toAr = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])
const fmt = (h, m) => `${toAr(((h + 11) % 12) + 1)}:${toAr(String(m).padStart(2, '0'))} ${h < 12 ? 'ص' : 'م'}`
const timeAt = (i) => {
  const total = CONFIG.clock.h * 60 + CONFIG.clock.m + Math.floor(i / 2)
  return fmt(Math.floor(total / 60) % 24, total % 60)
}
const bubbleAnim = {
  initial: { opacity: 0, scale: 0.82, y: 18 },
  animate: { opacity: 1, scale: 1, y: 0 },
  transition: { type: 'spring', stiffness: 380, damping: 24 },
}

function Avatar() {
  const [broken, setBroken] = useState(false)
  return broken ? (
    <span className="avatar fallback">{CONFIG.name.trim().charAt(0)}</span>
  ) : (
    <img className="avatar" src={CONFIG.avatar} alt="" onError={() => setBroken(true)} />
  )
}

function Typing() {
  return (
    <motion.div className="row in" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8 }}>
      <div className="bubble typing">
        {[0, 1, 2].map((i) => (
          <motion.i key={i} animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.15 }} />
        ))}
      </div>
    </motion.div>
  )
}

let currentAudio = null // بيوقف أي صوت تاني لما واحد يشتغل

function Voice({ m }) {
  const [playing, setPlaying] = useState(false)
  const [p, setP] = useState(0)
  const bars = useMemo(() => Array.from({ length: 28 }, (_, i) => 28 + Math.abs(Math.sin(i * 1.7) * 55) + ((i * 37) % 17)), [])
  const audio = useMemo(() => new Audio(m.src), [m.src])

  const play = () => {
    if (currentAudio && currentAudio !== audio) currentAudio.pause()
    currentAudio = audio
    audio.play().catch(() => {})
  }
  const toggle = () => (audio.paused ? play() : audio.pause())

  useEffect(() => {
    const upd = () => {
      setPlaying(!audio.paused)
      setP(audio.duration ? audio.currentTime / audio.duration : 0)
    }
    audio.addEventListener('timeupdate', upd)
    audio.addEventListener('play', upd)
    audio.addEventListener('pause', upd)
    audio.addEventListener('ended', upd)
    if (m.autoplay) play()
    return () => {
      audio.pause()
      audio.removeEventListener('timeupdate', upd)
      audio.removeEventListener('play', upd)
      audio.removeEventListener('pause', upd)
      audio.removeEventListener('ended', upd)
    }
  }, [audio]) // eslint-disable-line

  return (
    <div className="voice">
      <button className="vplay" onClick={toggle} aria-label={playing ? 'إيقاف' : 'تشغيل'}>
        {playing ? '❚❚' : '▶'}
      </button>
      <div className="wave">
        {bars.map((h, i) => (
          <span key={i} className={(i + 1) / bars.length <= p ? 'on' : ''} style={{ height: `${h}%`, animationDelay: `${i * 0.05}s` }} data-play={playing ? '1' : '0'} />
        ))}
      </div>
      <small>{m.duration}</small>
    </div>
  )
}
function Message({ m, audioRef, onZoom }) {
  if (m.type === 'final') {
    return (
      <motion.div className="row in" {...bubbleAnim} style={{ transformOrigin: 'top right' }}>
        <div className="letter">
          <motion.div className="heart" animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.6 }}>♥</motion.div>
          <h3>{m.title}</h3>
          <p>{m.text}</p>
          <small className="t">{m.time}</small>
        </div>
      </motion.div>
    )
  }
  return (
    <motion.div className="row in" {...bubbleAnim} style={{ transformOrigin: 'top right' }}>
      <div className={`bubble ${m.type}`}>
        {m.type === 'text' && <span className="txt">{m.text}</span>}
        {m.type === 'image' && (
          <motion.img
            className="photo"
            src={m.src}
            alt=""
            draggable={false}
            onClick={() => onZoom(m.src)}
            initial={{ filter: 'blur(16px)', scale: 1.08 }}
            animate={{ filter: 'blur(0px)', scale: 1 }}
            transition={{ duration: 1.3, delay: 0.2 }}
            onError={(e) => e.currentTarget.classList.add('broken')}
          />
        )}
        {m.type === 'voice' && <Voice m={m} />}
        <small className="t">{m.time}</small>
        <AnimatePresence>
          {m.reacted && (
            <motion.span className="react" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}>
              ❤️
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

function HeartBurst() {
  const hearts = useMemo(
    () =>
      Array.from({ length: 22 }, () => ({
        x: (Math.random() - 0.5) * 260,
        y: -(260 + Math.random() * 420),
        s: 0.7 + Math.random() * 1.1,
        r: (Math.random() - 0.5) * 70,
        d: Math.random() * 0.5,
        t: 2.2 + Math.random() * 1.6,
      })),
    []
  )
  return (
    <div className="burst" aria-hidden="true">
      {hearts.map((h, i) => (
        <motion.span
          key={i}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.3 }}
          animate={{ x: h.x, y: h.y, opacity: 0, scale: h.s, rotate: h.r }}
          transition={{ duration: h.t, delay: h.d, ease: 'easeOut' }}
        >
          ♥
        </motion.span>
      ))}
    </div>
  )
}

export default function Chat({ audioRef, onReplay }) {
  const [msgs, setMsgs] = useState([])
  const [typing, setTyping] = useState(false)
  const [done, setDone] = useState(false)
  const [replied, setReplied] = useState(false)
  const [seen, setSeen] = useState(false)
  const [zoom, setZoom] = useState(null)
  const endRef = useRef(null)

  // تسلسل الرسائل: "بيكتب..." ثم الرسالة تظهر
  useEffect(() => {
    let cancelled = false
    const timers = []
    const wait = (ms) => new Promise((r) => timers.push(setTimeout(r, ms)))
    ;(async () => {
      await wait(1000)
      for (let i = 0; i < CONFIG.messages.length; i++) {
        if (cancelled) return
        const m = CONFIG.messages[i]
        setTyping(true)
        await wait(m.type === 'text' ? Math.min(2200, 700 + m.text.length * 38) : m.type === 'final' ? 2400 : 1200)
        if (cancelled) return
        setTyping(false)
        setMsgs((prev) => [...prev, { ...m, id: i, time: timeAt(i) }])

        if (m.react) {
          await wait(900)
          if (cancelled) return
          setMsgs((p) => p.map((x) => (x.id === i ? { ...x, reacted: true } : x)))
        }
        await wait(550)
      }
      if (!cancelled) setDone(true)
    })()
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
    }
  }, [audioRef])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [msgs, typing, replied])

  const sendReply = () => {
    if (!done || replied) return
    setReplied(true)
    if (navigator.vibrate) navigator.vibrate([20, 40, 20])
    setTimeout(() => setSeen(true), 1400)
  }

  return (
    <motion.section className="chat" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }}>
      <header className="chat-head">
        <Avatar />
        <div className="who">
          <b>{CONFIG.name}</b>
          <AnimatePresence mode="wait">
            <motion.small key={typing ? 't' : 'o'} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              {typing ? 'بيكتب…' : 'متصل الآن'}
            </motion.small>
          </AnimatePresence>
        </div>
      </header>

      <div className="scroll">
        <div className="day-chip">اليوم</div>
        {msgs.map((m) => (
          <Message key={m.id} m={m} audioRef={audioRef} onZoom={setZoom} />
        ))}
        <AnimatePresence>{typing && <Typing key="typing" />}</AnimatePresence>

        {replied && (
          <motion.div className="row out" {...bubbleAnim} style={{ transformOrigin: 'top left' }}>
            <div className="bubble mine">
              <span className="txt">{CONFIG.reply}</span>
              <small className="t">
                {fmt(CONFIG.clock.h, CONFIG.clock.m + 6)} <span className={seen ? 'ticks seen' : 'ticks'}>✓✓</span>
              </small>
            </div>
          </motion.div>
        )}

        {replied && (
          <motion.div className="after" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.6, duration: 1 }}>
            <button className="replay" onClick={onReplay}>{CONFIG.replay}</button>
            <p className="credit">
              صُنع بحب بواسطة <a href={CONFIG.credit.url}>{CONFIG.credit.label}</a>
            </p>
          </motion.div>
        )}
        <div ref={endRef} className="end" />
      </div>

      <footer className="composer">
        <AnimatePresence>
          {done && !replied && (
            <motion.div className="tip" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {CONFIG.hintReply}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="field">اكتب رسالة…</div>
        <motion.button
          className="send"
          onClick={sendReply}
          disabled={!done || replied}
          aria-label="ارسال قلب"
          animate={done && !replied ? { scale: [1, 1.15, 1] } : { scale: 1 }}
          transition={done && !replied ? { repeat: Infinity, duration: 1.4 } : {}}
          whileTap={{ scale: 0.85 }}
        >
          ♥
        </motion.button>
        {replied && <HeartBurst />}
      </footer>

      <AnimatePresence>
        {zoom && (
          <motion.div className="lightbox" onClick={() => setZoom(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.img src={zoom} alt="" initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.85 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
