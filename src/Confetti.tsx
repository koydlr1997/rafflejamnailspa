import type { CSSProperties } from 'react'

const colors = ['#ff3993', '#ffc84d', '#29ddd0', '#ff8649', '#f393ff', '#fff2cc']
const pieces = Array.from({ length: 150 }, (_, index) => {
  const column = Math.floor(index / 2)
  const fromLeft = index % 2 === 0
  const direction = fromLeft ? 1 : -1
  const reach = direction * (5 + column * 19 % 55)
  const height = 28 + column * 23 % 58

  return {
    '--position': fromLeft ? '3%' : '97%',
    '--reach': `${reach}vw`,
    '--landing': `${reach * 1.45}vw`,
    '--apex': `-${height}vh`,
    '--turn': `${(fromLeft ? 1 : -1) * (180 + column * 79 % 580)}deg`,
    '--delay': `${Math.floor(column / 25) * 650 + column * 11 % 40}ms`,
    '--duration': `${3600 + index * 139 % 1800}ms`,
    '--color': colors[(column * 2 + index) % colors.length],
  } as CSSProperties
})

export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((style, index) => <i key={index} style={style} />)}
    </div>
  )
}
