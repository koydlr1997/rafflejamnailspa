import { useEffect, useRef } from 'react'

export function FinalDiscoBall() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const lights = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const start = performance.now()
    const stage = lights.current
    const light = stage?.getContext('2d')
    const hues = [324, 178, 43]
    function illuminate(time: number) {
      if (!stage || !light || !canvas.current) return
      const width = stage.clientWidth
      const height = stage.clientHeight
      if (!width || !height) return
      if (stage.width !== width || stage.height !== height) {
        stage.width = width
        stage.height = height
      }
      light.clearRect(0, 0, width, height)
      light.globalCompositeOperation = 'screen'
      const ball = canvas.current.getBoundingClientRect()
      const originX = ball.left + ball.width / 2
      const originY = ball.top + ball.height / 2
      const distance = Math.hypot(
        Math.max(Math.abs(originX), Math.abs(width - originX)),
        Math.max(Math.abs(originY), Math.abs(height - originY)),
      ) + 64
      for (const [index, hue] of hues.entries()) {
        const phase = time * [0.36, -0.49, 0.27][index] + index * 2.1
        const direction = [0.64, 2.48, 1.56][index] + Math.sin(phase) * [0.54, 0.59, 0.95][index]
        light.save()
        light.translate(originX, originY)
        light.rotate(direction)
        const spread = Math.max(20, width * 0.055)
        const beam = light.createLinearGradient(0, -spread, 0, spread)
        beam.addColorStop(0, 'transparent')
        beam.addColorStop(0.5, `hsla(${hue},100%,68%,.31)`)
        beam.addColorStop(1, 'transparent')
        light.fillStyle = beam
        light.beginPath()
        light.moveTo(0, 0)
        light.lineTo(distance, -spread)
        light.lineTo(distance, spread)
        light.fill()
        light.restore()
        for (let dot = 0; dot < 36; dot++) {
          const angle = phase + dot * 2.39996
          const radius = 0.28 + (dot % 7) * 0.048
          const dx = width * (0.5 + radius * Math.cos(angle))
          const dy = height * (0.49 + radius * Math.sin(angle))
          light.fillStyle = `hsla(${hue},100%,75%,${0.22 + 0.18 * Math.cos(angle)})`
          light.beginPath()
          light.ellipse(dx, dy, 3 + dot % 6, 2 + dot % 3, angle, 0, 2 * Math.PI)
          light.fill()
        }
      }
    }
    function draw(now: number) {
      if (!ctx) return
      illuminate(motion.matches ? 0 : (now - start) / 1000)
      ctx.clearRect(0, 0, 320, 320)
      ctx.fillStyle = '#241725'
      ctx.beginPath()
      ctx.arc(160, 160, 151, 0, Math.PI * 2)
      ctx.fill()
      const rotation = motion.matches ? 0 : (now - start) * 0.00027
      const step = Math.PI / 22
      for (let row = 0; row < 22; row++) {
        const lat = -Math.PI / 2 + row * step
        for (let col = 0; col < 44; col++) {
          const lon = col * step + rotation
          const middle = lon + step / 2
          if (Math.cos(middle) < 0) continue
          const y = Math.sin(lat + step / 2)
          const x = Math.sin(middle) * Math.cos(lat + step / 2)
          const glint = Math.exp(-18 * ((x + .35) ** 2 + (y + .45) ** 2))
          const rim = Math.exp(-24 * ((x - .67) ** 2 + (y - .28) ** 2))
          const variation = Math.sin(row * 19 + col * 37) * 12
          const value = 45 + 45 * Math.cos(middle) + variation + glint * 210 + rim * 130
          ctx.fillStyle = `rgb(${value + 45 * (1 + y)},${value + 22 * glint},${value + 42 * (1 - x)})`
          ctx.beginPath()
          for (const [a,b] of [[0,0],[1,0],[1,1],[0,1]]) {
            const latitude = lat + step * (.035 + b * .93)
            const longitude = lon + step * (.035 + a * .93)
            const px = 160 + 151 * Math.cos(latitude) * Math.sin(longitude)
            const py = 160 + 151 * Math.sin(latitude)
            if (a === 0 && b === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }
          ctx.closePath()
          ctx.fill()
        }
      }
      if (!motion.matches) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])
  return <>
    <canvas className="disco-light-show" ref={lights} aria-hidden="true" />
    <div className="final-rig" aria-hidden="true"><canvas ref={canvas} width="320" height="320" /></div>
  </>
}
