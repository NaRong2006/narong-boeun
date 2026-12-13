import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Edges } from '@react-three/drei/core/Edges.js'
import { Group, MathUtils, Vector2 } from 'three'
import { vertexShader, fragmentShader } from './material'
import { Arc, Flux, Stars } from './Atmosphere'

interface SceneProps {
  onReady: () => void
  onLost: () => void
  surface: RefObject<HTMLDivElement | null>
  inView: boolean
}
function Crystal({ width, height, layer }: { width: number; height: number; layer: number }) {
  const uniforms = useMemo(
    () => ({ width: { value: width / 2 }, height: { value: height / 2 }, layer: { value: layer } }),
    [width, height, layer],
  )
  const geometry = useMemo(
    () => new RoundedBoxGeometry(width, height, width, layer > 1 ? 2 : 4, layer > 1 ? width * 0.08 : 0.082),
    [width, height, layer],
  )
  return (
    <mesh geometry={geometry}>
      <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} />
    </mesh>
  )
}

function Satellite({
  position,
  size,
  wire,
  speed,
}: {
  position: [number, number, number]
  size: number
  wire?: boolean
  speed: number
}) {
  const object = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!object.current) return
    const t = clock.elapsedTime * speed
    object.current.position.y = position[1] + Math.sin(t) * 0.09
    object.current.rotation.set(0.38 + 0.32 * Math.sin(t * 0.5), 0.6 + t * 0.32, 0.08 + 0.27 * Math.cos(t))
  })
  return (
    <group position={position} ref={object}>
      {wire ? (
        <mesh>
          <boxGeometry args={[size, size, size]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
          <Edges color="#589cff" transparent opacity={0.67} />
        </mesh>
      ) : (
        <Crystal width={size} height={size} layer={2} />
      )}
    </group>
  )
}

function Stack({ surface, onReady, onLost }: Omit<SceneProps, 'inView'>) {
  const main = useRef<Group>(null)
  const upper = useRef<Group>(null)
  const lower = useRef<Group>(null)
  const field = useRef<Group>(null)
  const canvas = useThree((s) => s.gl.domElement)
  const width = useThree((s) => s.size.width)
  const pointer = useMemo(() => new Vector2(), [])
  const spin = useRef(0)
  const started = useRef(false)

  useEffect(() => {
    const el = surface.current!
    let last: number | undefined
    const move = (e: PointerEvent) => {
      if (last !== undefined) {
        spin.current += (e.clientX - last) * 0.012
        last = e.clientX
      }
      if (e.pointerType === 'mouse')
        pointer.set(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5)
    }
    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) return
      el.setPointerCapture(e.pointerId)
      last = e.clientX
    }
    const release = () => {
      last = undefined
    }
    const key = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault()
        spin.current += event.key === 'ArrowLeft' ? -0.4 : 0.4
      }
      if (event.key === 'Home') spin.current = 0
    }
    window.addEventListener('pointermove', move, { passive: true })
    el.addEventListener('pointerdown', down)
    el.addEventListener('lostpointercapture', release)
    el.addEventListener('keydown', key)
    canvas.addEventListener('webglcontextlost', onLost)
    return () => {
      window.removeEventListener('pointermove', move)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('lostpointercapture', release)
      el.removeEventListener('keydown', key)
      canvas.removeEventListener('webglcontextlost', onLost)
    }
  }, [canvas, surface, pointer, onLost])

  useFrame(({ clock, camera }, delta) => {
    if (camera.zoom !== width / 7.4) {
      camera.zoom = width / 7.4
      camera.updateProjectionMatrix()
    }
    if (!main.current || !upper.current || !lower.current || !field.current) return
    const t = clock.elapsedTime
    if (!started.current && t > 0.05) {
      started.current = true
      onReady()
    }
    const object = main.current
    const ease = (current: number, to: number) => MathUtils.damp(current, to, 5, delta)
    object.rotation.y = ease(
      object.rotation.y,
      0.71 + spin.current + Math.sin(t * 0.38) * 0.11 + pointer.x * 0.24,
    )
    object.position.y = 0.06 * Math.sin(t * 1.1)
    upper.current.position.y = 1.17 + 0.05 * Math.sin(t * 1.1 + 0.5)
    lower.current.position.y = -upper.current.position.y
    camera.position.x = ease(camera.position.x, pointer.x * 1.12)
    camera.position.y = ease(camera.position.y, -pointer.y * 1.32)
    camera.lookAt(0, 0, 0)
    field.current.rotation.z = t * 0.013
  })
  return (
    <>
      <group ref={field}>
        <Stars />
      </group>
      <group rotation={[0.49, 0, 0]}>
        <group ref={main} rotation={[0, 0.71, 0]}>
          <group ref={upper} position-y={1.17}>
            <Crystal width={2.98} height={0.63} layer={1} />
            <group position-y={-0.365}>
              <Crystal width={2.76} height={0.17} layer={0} />
            </group>
          </group>
          <Crystal width={2.95} height={0.34} layer={0} />
          <Flux />
          <group ref={lower} position-y={-1.17}>
            <Crystal width={2.98} height={0.63} layer={-1} />
            <group position-y={0.35}>
              <Crystal width={2.76} height={0.17} layer={0} />
            </group>
          </group>
        </group>
      </group>
      <Arc radius={3.42} angle={0.43} tilt={0.24} offset={-1.02} />
      <Arc radius={3.32} angle={0.43} tilt={0.3} offset={0.5} light={0.54} />
      <Arc radius={3.16} angle={-0.49} tilt={0.38} offset={1.48} light={0.6} />
      <Satellite position={[-2.39, 1.58, 0.6]} size={0.39} speed={0.63} />
      <Satellite position={[2.44, 1.82, -0.6]} size={0.43} speed={-0.51} wire />
      <Satellite position={[-2.18, -1.89, -0.1]} size={0.32} speed={0.54} wire />
      <Satellite position={[2.55, -1.23, 0.3]} size={0.49} speed={0.49} />
      <Satellite position={[-3.07, 0.18, 0.32]} size={0.125} speed={-0.69} />
      <Satellite position={[1.42, 2.32, 0.3]} size={0.16} speed={-0.7} />
      <Satellite position={[1.51, -2.4, 0.3]} size={0.13} speed={0.68} />
    </>
  )
}

export default function Scene({ inView, ...props }: SceneProps) {
  const [small] = useState(() => window.innerWidth < 850)
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 10], near: 0.1, far: 50 }}
      frameloop={inView ? 'always' : 'never'}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      dpr={[1, small ? 1.35 : 1.65]}
    >
      <Stack {...props} />
    </Canvas>
  )
}
