import { useLayoutEffect, useRef } from 'react'
import type { Participant } from './raffle-data.ts'
import { landingRotation, segmentAngle } from './wheel-geometry.ts'

const size = 640
const edge = 294
const colors = [
  ['#83104e', '#fff4d9'],
  ['#ffcd62', '#39102a'],
  ['#126460', '#fff9df'],
  ['#ffa15b', '#3c1029'],
  ['#a62367', '#fff9de'],
  ['#fbe8b5', '#42102c'],
]

const radians = (degrees: number) => degrees * Math.PI / 180

function paintWheel(canvas: HTMLCanvasElement, names: readonly Participant[], hiddenId?: string) {
  const ratio = Math.max(window.devicePixelRatio, 2)
  canvas.width = size * ratio
  canvas.height = size * ratio
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(ratio, ratio)
  ctx.translate(size / 2, size / 2)

  function circle(radius: number, color: string) {
    if (!ctx) return
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  }

  circle(319, '#6b3025')
  circle(315, '#f9e4bd')
  circle(311, '#9d4536')
  for (let index = 0; index < 72; index += 1) {
    const angle = radians(index * 5)
    ctx.beginPath()
    ctx.arc(Math.cos(angle) * 304, Math.sin(angle) * 304, 1.75, 0, Math.PI * 2)
    ctx.fillStyle = '#f8dba7'
    ctx.fill()
  }
  circle(298, '#ffefd0')
  circle(edge, '#f9e9c8')

  const arc = 2 * Math.PI / names.length
  names.forEach((person, index) => {
    const angle = radians(segmentAngle(index, names.length))
    const [fill, ink] = colors[index % colors.length]
    const hidden = person.id === hiddenId
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, edge, angle - arc / 2, angle + arc / 2)
    ctx.closePath()
    ctx.fillStyle = hidden ? '#f7e3bb' : fill
    ctx.fill()
    ctx.strokeStyle = '#fff1d5'
    ctx.lineWidth = 1.5
    ctx.stroke()
    if (hidden) return

    ctx.save()
    ctx.rotate(angle)
    ctx.translate(edge - 17, 0)
    const flipped = Math.cos(angle) < -0.001
    if (flipped) ctx.rotate(Math.PI)
    ctx.textAlign = flipped ? 'left' : 'right'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = ink
    const fontSize = names.length > 18 ? 20 : names.length > 8 ? 23 : 27
    ctx.font = `800 ${fontSize}px Arial, sans-serif`
    ctx.fillText(person.name, 0, 0, 195)
    ctx.restore()
  })

  circle(62, '#fff0cb')
  circle(57, '#76392b')
  circle(53, '#f9e5bd')
  circle(46, '#f4d8a2')
  ctx.beginPath()
  for (let index = 0; index < 8; index += 1) {
    const angle = radians(-90 + index * 45)
    const radius = index % 2 === 0 ? 33 : 8
    ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius)
  }
  ctx.closePath()
  ctx.fillStyle = '#9f422f'
  ctx.fill()
}

interface WheelProps {
  names: readonly Participant[]
  winnerId?: string
  timing: SpinTiming | null
  hideWinner: boolean
  onLanded: () => void
}

export interface SpinTiming {
  duration: number
  reducedMotion: boolean
}

export function Wheel({ names, winnerId, timing, hideWinner, onLanded }: WheelProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const rotor = useRef<HTMLDivElement>(null)
  const winnerIndex = names.findIndex(person => person.id === winnerId)
  const rotation = winnerIndex < 0 ? 0 : landingRotation(winnerIndex, names.length)

  useLayoutEffect(() => {
    if (canvas.current) paintWheel(canvas.current, names, hideWinner ? winnerId : undefined)
  }, [names, winnerId, hideWinner])

  useLayoutEffect(() => {
    if (!timing || !rotor.current || winnerIndex < 0) return

    const target = `rotate(${rotation}deg)`
    const animation = rotor.current.animate(
      timing.reducedMotion
        ? [{ transform: target }, { transform: target }]
        : [
            { transform: 'rotate(0deg)', offset: 0, easing: 'cubic-bezier(0.12, 0.64, 0.17, 1)' },
            { transform: target, offset: 1 },
          ],
      { duration: timing.duration },
    )
    void animation.finished.then(onLanded, () => {})
    return () => animation.cancel()
  }, [timing, rotation, winnerIndex, onLanded])

  return (
    <div className="wheel-frame">
      <span className="wheel-pointer" aria-hidden="true" />
      <div className="wheel-rotor" ref={rotor} style={{ transform: `rotate(${rotation}deg)` }}>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <ul className="sr-only" aria-label="Names on the wheel">
        {names.filter(person => !(hideWinner && person.id === winnerId)).map(person => (
          <li key={person.id}>{person.name}</li>
        ))}
      </ul>
    </div>
  )
}
