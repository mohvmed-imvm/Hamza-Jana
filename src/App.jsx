import { useCallback, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import Lock from './components/Lock'
import Chat from './components/Chat'
import { CONFIG } from './config'

export default function App() {
  const audioRef = useRef(null)
  const [phase, setPhase] = useState('lock')
  const [round, setRound] = useState(0)

  // أول لمسة: نفتح قفل الصوت في المتصفح (يشتغل بعدين لما رسالة الصوت توصل)
  const unlockAudio = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    a.muted = true
    a.play()
      .then(() => {
        a.pause()
        a.currentTime = 0
        a.muted = false
      })
      .catch(() => {
        a.muted = false
      })
  }, [])

  return (
    <div className="app">
      <AnimatePresence mode="wait">
        {phase === 'lock' ? (
          <Lock
            key="lock"
            onOpen={() => {
              unlockAudio()
              setPhase('chat')
            }}
          />
        ) : (
          <Chat key={`chat-${round}`} audioRef={audioRef} onReplay={() => setRound((r) => r + 1)} />
        )}
      </AnimatePresence>
      <audio ref={audioRef} src={CONFIG.music} preload="auto" />
    </div>
  )
}
