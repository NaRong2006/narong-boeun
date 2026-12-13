import { useMemo, useRef } from 'react'
import { AdditiveBlending, CatmullRomCurve3, Group, Vector3 } from 'three'
import { useFrame, useThree } from '@react-three/fiber'

type Spark = [x: number, y: number, z: number, diameter: number, intensity: number]

function Lights({ points }: { points: Spark[] }) {
  const ratio = useThree((state) => (state.viewport.dpr * state.size.width) / 7.4)
  const [xyz, specs] = useMemo(() => {
    return [
      new Float32Array(points.flatMap((p) => p.slice(0, 3))),
      new Float32Array(points.flatMap((p) => p.slice(3))),
    ]
  }, [points])
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[xyz, 3]} />
        <bufferAttribute attach="attributes-spec" args={[specs, 2]} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={{ ratio: { value: ratio } }}
        vertexShader={`
        attribute vec2 spec;
        uniform float ratio;
        varying float strength;
        void main(){
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          gl_PointSize=max(2.,ratio*spec.x);
          strength=spec.y;
        }`}
        fragmentShader={`
        varying float strength;
        void main(){
          vec2 p = (gl_PointCoord-.5)*2.;
          float d = length(p);
          float glow = max(0.,1.-d);
          vec3 outer = vec3(.028,.30,1.)*pow(glow,3.);
          vec3 center = vec3(.65,.95,1.)*pow(glow,9.);
          vec3 col = strength*(outer+center);
          float alpha = max(.0001,min(1.,col.b));
          gl_FragColor=vec4(col/alpha,alpha);
        }`}
      />
    </points>
  )
}

function createStarField() {
  let seed = 721
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return Array.from({ length: 340 }, (): Spark => {
    const angle = rand() * Math.PI * 2,
      radius = 1.65 + rand() * 1.98
    return [
      radius * Math.cos(angle),
      radius * Math.sin(angle) * 0.92,
      rand() * 4 - 2,
      0.062 + Math.pow(rand(), 4) * 0.14,
      (3.68 - radius) * rand() * 1.7,
    ]
  })
}

export function Stars() {
  const points = useMemo(() => createStarField(), [])
  return <Lights points={points} />
}

export function Arc({
  radius,
  angle,
  tilt,
  offset,
  light = 1,
}: {
  radius: number
  angle: number
  tilt: number
  offset: number
  light?: number
}) {
  const ref = useRef<Group>(null)
  const path = useMemo(
    () =>
      new CatmullRomCurve3(
        Array.from({ length: 100 }, (_, i) => {
          const a = (i / 100) * Math.PI * 2
          return new Vector3(Math.sin(a) * radius, 0, Math.cos(a) * radius)
        }),
        true,
      ),
    [radius],
  )
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = offset + clock.elapsedTime * 0.085
  })
  return (
    <group rotation={[0, 0, angle]}>
      <group rotation={[tilt, 0, 0]}>
        <group ref={ref} rotation={[0, offset, 0]}>
          <mesh>
            <tubeGeometry args={[path, 196, 0.0068, 5, true]} />
            <shaderMaterial
              transparent
              depthWrite={false}
              blending={AdditiveBlending}
              uniforms={{ brightness: { value: light } }}
              vertexShader={`varying float u;void main(){u=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
              fragmentShader={`varying float u;uniform float brightness;
            void main(){
              float t=pow(.5+.5*cos(u*18.85),3.);
              gl_FragColor=vec4(.14+.3*t,.52+.28*t,1.,(.24+.74*t)*brightness);
            }`}
            />
          </mesh>
          <Lights
            points={[
              [0, 0, radius, 0.53, 2 * light],
              [0, 0, radius, 0.19, 2 * light],
              [-0.866 * radius, 0, -0.5 * radius, 0.33, 1.7 * light],
              [0.866 * radius, 0, -0.5 * radius, 0.21, 2.4 * light],
            ]}
          />
        </group>
      </group>
    </group>
  )
}

export function Flux() {
  const beams = useMemo(() => {
    const points: number[] = []
    for (let i = 0; i < 58; i++) {
      const x = Math.sin(i * 24.63) * 1.15,
        z = Math.cos(i * 7.15) * 1.15
      points.push(x, -1.1, z, x, 1.1, z)
    }
    return new Float32Array(points)
  }, [])
  return (
    <>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[beams, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          color="#43cfff"
          opacity={0.23}
        />
      </lineSegments>
      <Lights
        points={[
          [-1.32, -0.07, 1.28, 2.6, 0.75],
          [1.31, -0.08, 1.28, 2.5, 0.65],
          [-1.31, 0.1, -1.28, 2.7, 0.7],
          [1.32, 0, -1.28, 2.5, 0.7],
        ]}
      />
    </>
  )
}
