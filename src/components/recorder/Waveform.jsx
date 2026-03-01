import { useRef, useEffect } from 'react'

export default function Waveform({ analyserNode, audioBuffer, color = '#6366f1', height = 120 }) {
  const canvasRef = useRef(null)
  const animRef = useRef(null)

  // Real-time visualization from analyser
  useEffect(() => {
    if (!analyserNode) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const bufferLength = analyserNode.fftSize
    const dataArray = new Float32Array(bufferLength)

    const draw = () => {
      animRef.current = requestAnimationFrame(draw)
      analyserNode.getFloatTimeDomainData(dataArray)

      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)

      // Background
      ctx.fillStyle = '#12121a'
      ctx.fillRect(0, 0, w, h)

      // Center line
      ctx.strokeStyle = '#2a2a3a'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, h / 2)
      ctx.lineTo(w, h / 2)
      ctx.stroke()

      // Waveform
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.beginPath()
      const sliceWidth = w / bufferLength
      let x = 0
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i]
        const y = (v + 1) / 2 * h
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
        x += sliceWidth
      }
      ctx.stroke()
    }

    draw()
    return () => cancelAnimationFrame(animRef.current)
  }, [analyserNode, color])

  // Static waveform from buffer
  useEffect(() => {
    if (analyserNode || !audioBuffer) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const data = audioBuffer.getChannelData(0)
    const w = canvas.width
    const h = canvas.height

    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = '#12121a'
    ctx.fillRect(0, 0, w, h)

    // Center line
    ctx.strokeStyle = '#2a2a3a'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, h / 2)
    ctx.lineTo(w, h / 2)
    ctx.stroke()

    // Draw waveform
    const step = Math.ceil(data.length / w)
    ctx.fillStyle = color
    for (let i = 0; i < w; i++) {
      let min = 1, max = -1
      for (let j = 0; j < step; j++) {
        const idx = i * step + j
        if (idx < data.length) {
          const v = data[idx]
          if (v < min) min = v
          if (v > max) max = v
        }
      }
      const yMin = ((min + 1) / 2) * h
      const yMax = ((max + 1) / 2) * h
      ctx.fillRect(i, yMax, 1, yMin - yMax || 1)
    }
  }, [audioBuffer, analyserNode, color])

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={height}
      className="w-full rounded-lg"
      style={{ height: `${height}px` }}
    />
  )
}
