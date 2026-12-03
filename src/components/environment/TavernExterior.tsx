import { Block } from './Block'

export function TavernExterior() {
  return (
    <>
      <Block at={[0, -0.18, 6]} size={[44, 0.34, 12]} color="#272c31" />
      {Array.from({ length: 9 }, (_, index) => (
        <Block
          key={index}
          at={[0, -0.04, 0.63 + index * 1.08]}
          size={[1.32 - (index % 3) * 0.09, 0.12, 0.96]}
          color={index % 2 ? '#504b48' : '#60564e'}
        />
      ))}
    </>
  )
}
