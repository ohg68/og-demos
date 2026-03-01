import { useRef, useEffect } from 'react'

export default function VUMeter({ level = -60, height = 120 }) {
  const canvasRef = useRef(null)
  const animLevel = useRef(-60)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    let raf
    const draw = () => {
      raf = requestAnimationFrame(draw)
      // Smooth decay
      animLevel.current += (level - animLevel.current) * 0.15

      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)

      // Background
      ctx.fillStyle = '#1a1a25'
      ctx.fillRect(0, 0, w, h)

      // Level normalized 0-1
      const normalized = Math.max(0, Math.min(1, (animLevel.current + 60) / 60))
      const barHeight = normalized * h

      // Gradient: green -> yellow -> red
      const gradient = ctx.createLinearGradient(0, h, 0, 0)
      gradient.addColorStop(0, '#22c55e')
      gradient.addColorStop(0.6, '#eab308')
      gradient.addColorStop(0.85, '#ef4444')

      ctx.fillStyle = gradient
      ctx.fillRect(0, h - barHeight, w, barHeight)

      // Segments
      const segCount = 20
      const segGap = 2
      const segHeight = h / segCount
      ctx.fillStyle = '#1a1a25'
      for (let i = 0; i < segCount; i++) {
        ctx.fillRect(0, i * segHeight, w, segGap)
      }
    }

    draw()
    return () => cancelAnimationFrame(raf)
  }, [level])

  return (
    <canvas
      ref={canvasRef}
      width={8}
      height={height}
      className="rounded-sm"
      style={{ height: `${height}px`, width: '8px' }}
    />
  )
}
