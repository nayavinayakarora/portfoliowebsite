import { useEffect, useRef } from 'react'
import { createPixelPet, PET_HEIGHT, PET_WIDTH } from './hero/pixelPets'

export default function Buddy({ kind = 'beagle' }) {
  const canvas = useRef(null)
  useEffect(() => {
    const ctx = canvas.current.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, PET_WIDTH, PET_HEIGHT)
    for (const pixel of createPixelPet(kind)) {
      ctx.fillStyle = pixel.colour
      ctx.fillRect(pixel.x, pixel.y, 1, 1)
    }
  }, [kind])
  return <canvas ref={canvas} width={PET_WIDTH} height={PET_HEIGHT} style={{ imageRendering: 'pixelated' }} aria-hidden="true" />
}
