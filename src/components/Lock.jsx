import { motion } from 'framer-motion'
import { CONFIG } from '../config'

// شاشة قفل التليفون: إشعار رسالة جاية — اللمسة بتفتح الشات
export default function Lock({ onOpen }) {
  const { time, date, text } = CONFIG.lock
  return (
    <motion.section
      className="lock"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06, filter: 'blur(8px)', transition: { duration: 0.55 } }}
      transition={{ duration: 0.8 }}
    >
      <div className="lock-bg" aria-hidden="true">
        <i className="l1" />
        <i className="l2" />
        <i className="l3" />
      </div>

      <motion.div
        className="lock-time"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.3 }}
      >
        <div className="date">{date}</div>
        <div className="time">{time}</div>
      </motion.div>

      <motion.button
        className="notif"
        onClick={onOpen}
        initial={{ y: -160, opacity: 0, scale: 0.92 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 140, damping: 15, delay: 1.5 }}
        whileTap={{ scale: 0.97 }}
      >
        <motion.span
          className="notif-inner"
          animate={{ rotate: [0, -1.4, 1.4, -0.8, 0], x: [0, -3, 3, -1, 0] }}
          transition={{ duration: 0.7, repeat: Infinity, repeatDelay: 3.2, delay: 3 }}
        >
          <span className="app-icon">♥</span>
          <span className="notif-body">
            <span className="notif-head">
              <b>{CONFIG.name}</b>
              <small>Now</small>
            </span>
            <span className="notif-text">{text}</span>
          </span>
        </motion.span>
      </motion.button>

      <motion.p
        className="lock-hint"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.35, 1, 0.35] }}
        transition={{ delay: 2.6, duration: 2.4, repeat: Infinity }}
      >
        اضغط على الإشعار لتفتح الرسالة
      </motion.p>
      <div className="home-bar" />
    </motion.section>
  )
}
