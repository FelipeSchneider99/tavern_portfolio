import { Html } from '@react-three/drei'
import { useCallback } from 'react'
import type { Vector3Tuple } from 'three'
import type { CatThoughtText } from '../../data/tavernModel'

const glyphs: Record<string, readonly string[]> = {
  a: ['0000', '0000', '0110', '0001', '0111', '1001', '0111'],
  i: ['010', '000', '110', '010', '010', '010', '111'],
  m: ['00000', '00000', '11010', '10101', '10101', '10101', '10101'],
  p: ['0000', '0000', '1110', '1001', '1110', '1000', '1000', '1000'],
  r: ['0000', '0000', '1011', '1100', '1000', '1000', '1000'],
  u: ['0000', '0000', '1001', '1001', '1001', '1001', '0111'],
}

export function CatThought({ position, thought }: { position: Vector3Tuple; thought: CatThoughtText }) {
  const width = Array.from(thought).reduce((sum, letter) => sum + glyphs[letter][0].length + 1, -1)

  const drawSound = useCallback((canvas: HTMLCanvasElement | null) => {
    const context = canvas?.getContext('2d')
    if (!context) return
    context.clearRect(0, 0, width, 8)
    context.fillStyle = '#30221b'
    let left = 0
    for (const letter of thought) {
      const glyph = glyphs[letter]
      glyph.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          if (row[x] === '1') context.fillRect(left + x, y, 1, 1)
        }
      })
      left += glyph[0].length + 1
    }
  }, [thought, width])

  return (
    <Html position={position} center occlude zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
      <span className="cat-thought" role="status">
        <span className="cat-thought-outline">
          <span className="cat-thought-paper">
            <canvas aria-hidden="true" ref={drawSound} width={width} height={8} style={{ width: width * 2 }} />
          </span>
        </span>
        <span className="visually-hidden">{thought}</span>
      </span>
    </Html>
  )
}
