import { useFBO } from '@react-three/drei'
import { createPortal, useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Camera, Color, HalfFloatType, NearestFilter, Scene, UnsignedByteType, Vector2 } from 'three'
import type { WebGLRenderer } from 'three'

const renderScale = 0.3

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const fragmentShader = `
  uniform sampler2D sceneTexture;
  uniform vec2 texelSize;
  uniform vec3 backgroundColor;
  varying vec2 vUv;

  void main() {
    vec4 source = texture2D(sceneTexture, vUv);
    float silhouette = source.a;

    if (source.a < 1.0) {
      // One low-resolution texel approximates the compositor's 3 px alpha dilation.
      vec2 horizontal = vec2(texelSize.x, 0.0);
      vec2 vertical = vec2(0.0, texelSize.y);
      silhouette = max(silhouette, texture2D(sceneTexture, vUv - horizontal).a);
      silhouette = max(silhouette, texture2D(sceneTexture, vUv + horizontal).a);
      silhouette = max(silhouette, texture2D(sceneTexture, vUv - vertical).a);
      silhouette = max(silhouette, texture2D(sceneTexture, vUv + vertical).a);
    }

    vec3 foreground = source.a > 0.0 ? source.rgb / source.a : vec3(0.0);
    gl_FragColor = vec4(foreground, 1.0);
    #include <tonemapping_fragment>
    vec3 backdrop = backgroundColor * (1.0 - silhouette);
    gl_FragColor.rgb = mix(backdrop, gl_FragColor.rgb, source.a);
    #include <colorspace_fragment>
  }
`

export function PixelatedRenderer({ sceneReady, doorMoving }: {
  sceneReady: boolean
  doorMoving: boolean
}) {
  const { gl, size } = useThree()
  const refreshShadows = useRef(true)
  const shadowSettings = useRef<{ map: WebGLRenderer['shadowMap']; autoUpdate: boolean }>(null)
  const width = Math.max(1, Math.round(size.width * renderScale))
  const height = Math.max(1, Math.round(size.height * renderScale))
  const target = useFBO(width, height, {
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    type: gl.extensions.has('EXT_color_buffer_float') ? HalfFloatType : UnsignedByteType,
  })
  const { screen, screenCamera, clearColor, uniforms } = useMemo(() => ({
    screen: new Scene(),
    screenCamera: new Camera(),
    clearColor: new Color(),
    uniforms: {
      sceneTexture: { value: target.texture },
      texelSize: { value: new Vector2() },
      backgroundColor: { value: new Color() },
    },
  }), [target])

  useLayoutEffect(() => () => {
    const previous = shadowSettings.current
    if (previous) previous.map.autoUpdate = previous.autoUpdate
    shadowSettings.current = null
  }, [])

  useLayoutEffect(() => {
    refreshShadows.current = true
  }, [sceneReady, doorMoving])

  useFrame(({ camera, scene, gl }) => {
    const { shadowMap } = gl
    if (shadowSettings.current?.map !== shadowMap) {
      shadowSettings.current = { map: shadowMap, autoUpdate: shadowMap.autoUpdate }
      shadowMap.autoUpdate = false
      refreshShadows.current = true
    }
    if (doorMoving || refreshShadows.current) {
      shadowMap.needsUpdate = true
      refreshShadows.current = false
    }

    const background = scene.background
    const previousTarget = gl.getRenderTarget()
    const clearAlpha = gl.getClearAlpha()
    gl.getClearColor(clearColor)
    uniforms.backgroundColor.value.copy(background instanceof Color ? background : clearColor)
    uniforms.texelSize.value.set(1 / target.width, 1 / target.height)

    try {
      scene.background = null
      gl.setClearColor(0x000000, 0)
      gl.setRenderTarget(target)
      gl.render(scene, camera)
    } finally {
      scene.background = background
      gl.setClearColor(clearColor, clearAlpha)
      gl.setRenderTarget(previousTarget)
    }

    gl.render(screen, screenCamera)
  }, 1)

  return createPortal(
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>,
    screen,
  )
}
