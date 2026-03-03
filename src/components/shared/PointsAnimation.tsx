"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

interface PointsAnimationProps {
  points: number
}

export function PointsAnimation({ points }: PointsAnimationProps) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 1200)
    return () => clearTimeout(timer)
  }, [])

  if (points <= 0) return null

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.8 }}
          animate={{ opacity: 1, y: -20, scale: 1 }}
          exit={{ opacity: 0, y: -60, scale: 0.5 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="fixed top-1/3 left-1/2 -translate-x-1/2 z-[100] pointer-events-none"
        >
          <div className="bg-gaspol-primary text-white font-bold text-2xl px-6 py-3 rounded-2xl shadow-elevated border-2 border-ink-primary">
            +{points} pts!
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
