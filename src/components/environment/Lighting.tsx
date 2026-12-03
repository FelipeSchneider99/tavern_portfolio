export function Lighting() {
  return (
    <>
      <color attach="background" args={['#202633']} />
      <fogExp2 attach="fog" args={['#202633', 0.029]} />
      <hemisphereLight args={['#becdf2', '#67442e', 1.55]} />
      <directionalLight
        position={[-3, 7, 7]}
        intensity={2.15}
        color="#cfdaff"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-normalBias={0.025}
      />
      <pointLight position={[0, 2.55, -0.85]} color="#ffae61" intensity={35} distance={9} />
    </>
  )
}
