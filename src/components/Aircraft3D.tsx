import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'
import { Suspense } from 'react'
import { OrbitControls, Environment, Html } from '@react-three/drei'
import * as THREE from 'three'
import { onImageError } from '../lib/images'

export type PartId = 'fan' | 'compressor' | 'combustor' | 'turbine' | 'nozzle' | 'wing' | 'fuselage' | 'cockpit' | 'tail'

type Props = {
  selected: PartId
  onSelect: (p: PartId) => void
  engineType?: string
  playing?: boolean
  speedMul?: number
  profile?: any
  category?: string
  engineCount?: number
  name?: string
  flowMode?: 'particles' | 'stream' | 'both'
  image?: string
  modelUrl?: string
  modelMtl?: string
}

type StreamKind = 'bypass' | 'core' | 'exhaust' | 'body' | 'wing'

function noise(i: number, salt: number) {
  const x = Math.sin((i + 1) * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

function AirflowStreams({ playing, speedMul, profile, category, engineCount }: { playing?: boolean; speedMul?: number; profile?: any; category?: string; engineCount?: number }) {
  const ref = useRef<THREE.Points>(null!)
  const count = 260
  const isHeli = category === 'Helicopter'
  const isUav = category === 'UAV'
  const engines = Math.max(1, engineCount || (isHeli ? 1 : 2))

  const { positions, colors, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    const hot = !!profile?.hasAfterburner
    const rotor = !!profile?.hasRotor
    const prop = !!profile?.hasPropeller
    const palette: Record<StreamKind, THREE.Color> = {
      bypass: new THREE.Color(rotor || prop ? '#7cf7c5' : '#8ce6ff'),
      core: new THREE.Color(hot ? '#ff9660' : '#ffc08a'),
      exhaust: new THREE.Color(hot ? '#ff704a' : '#ffcf9a'),
      body: new THREE.Color('#b8e6ff'),
      wing: new THREE.Color('#7dd3ff'),
    }

    for (let i = 0; i < count; i++) {
      const kind: StreamKind = i < 90 ? 'body' : i < 150 ? 'wing' : i % 5 === 0 ? 'exhaust' : i % 3 === 0 ? 'core' : 'bypass'
      const zSlots = engines === 1 ? [0] : engines === 2 ? [1.2, -1.2] : [2.0, 0.75, -0.75, -2.0]
      const engineZ = zSlots[i % zSlots.length] ?? 0
      const yBase = isHeli ? 0.2 : -0.55
      const y = kind === 'body' ? 0.15 + (noise(i, 2) - 0.5) * 0.9 : kind === 'wing' ? -0.05 + (noise(i, 2) - 0.5) * 0.25 : yBase + (noise(i, 2) - 0.5) * (kind === 'core' ? 0.18 : 0.45)
      const z = kind === 'body' ? (noise(i, 3) - 0.5) * (isUav ? 2.2 : 1.2) : kind === 'wing' ? (noise(i, 3) - 0.5) * 4.8 : engineZ + (noise(i, 3) - 0.5) * 0.22
      positions[i * 3] = -5.5 + noise(i, 1) * 10
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z
      const c = palette[kind]
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
      const boost = kind === 'exhaust' ? (profile?.coreSpeed || 1) : kind === 'core' ? (profile?.coreSpeed || 1) : kind === 'body' || kind === 'wing' ? 0.8 : (profile?.fanSpeed || 1)
      speeds[i] = (0.8 + noise(i, 4) * 0.8) * boost
    }
    return { positions, colors, speeds }
  }, [profile, isHeli, isUav, engines])

  useFrame((_, delta) => {
    if (!playing || !ref.current) return
    const attr = ref.current.geometry.getAttribute('position') as THREE.BufferAttribute
    const arr = attr.array as Float32Array
    const step = delta * (speedMul || 1)
    for (let i = 0; i < count; i++) {
      const x = i * 3
      const y = i * 3 + 1
      const z = i * 3 + 2
      // Move front (nose/+X) -> rear (tail/-X): real relative airflow direction.
      arr[x] -= speeds[i] * step
      // whole-aircraft flow bends over fuselage/wing
      if (i < 150) {
        const overBody = Math.abs(arr[z]) < 0.8 && arr[x] > -1.8 && arr[x] < 2.2
        arr[y] += overBody ? 0.012 * step : -0.003 * step
      }
      if (arr[x] < -5.5) {
        arr[x] = 5.5
        arr[y] = (i < 90 ? 0.15 : i < 150 ? -0.05 : (isHeli ? 0.2 : -0.55)) + (noise(i + Math.floor(arr[x] * 10), 2) - 0.5) * (i < 90 ? 0.9 : 0.35)
      }
    }
    attr.needsUpdate = true
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3] as any} />
        <bufferAttribute attach="attributes-color" args={[colors, 3] as any} />
      </bufferGeometry>
      <pointsMaterial size={0.055} vertexColors transparent opacity={0.85} depthWrite={false} sizeAttenuation />
    </points>
  )
}

function AirflowStreamlines({ playing, speedMul, profile, category, engineCount }: { playing?: boolean; speedMul?: number; profile?: any; category?: string; engineCount?: number }) {
  const group = useRef<THREE.Group>(null!)
  const isHeli = category === 'Helicopter'
  const engines = Math.max(1, engineCount || (isHeli ? 1 : 2))
  const lines = useMemo(() => {
    const L: Array<{ pts: THREE.Vector3[]; color: string; speed: number; phase: number }> = []
    const zSlots = engines === 1 ? [0] : engines === 2 ? [1.2, -1.2] : [2.0, 0.8, -0.8, -2.0]
    const makeLine = (y: number, z: number, color: string, speed: number, phase: number, bend = 0) => {
      const pts: THREE.Vector3[] = []
      for (let i = 0; i < 28; i++) {
        // Front (nose/+X) -> rear (tail/-X), matching real relative airflow.
        const x = 5.5 - i * 0.42
        const by = bend * Math.exp(-Math.pow((x + 0.5) / 2.2, 2)) * (z >= 0 ? 1 : -0.6)
        pts.push(new THREE.Vector3(x, y + by, z))
      }
      L.push({ pts, color, speed, phase })
    }
    // body streams
    for (let k = 0; k < 8; k++) {
      const y = 0.25 + (k - 3.5) * 0.18
      const z = (k % 2 === 0 ? 1 : -1) * (0.15 + Math.floor(k / 2) * 0.18)
      makeLine(y, z, '#bde9ff', 1.0, k * 0.2, 0.22)
    }
    // wing streams
    for (let k = 0; k < 6; k++) {
      const z = (k - 2.5) * 0.9
      makeLine(-0.05, z, '#7dd3ff', 1.1, k * 0.3, -0.35)
    }
    // engine streams
    zSlots.forEach((z, idx) => {
      makeLine(isHeli ? 0.2 : -0.55, z, '#8ce6ff', (profile?.fanSpeed || 1) * 1.1, idx * 0.4, 0)
      makeLine(isHeli ? 0.35 : -0.45, z + 0.12, '#ffc08a', (profile?.coreSpeed || 1) * 1.2, idx * 0.5, 0)
      if (profile?.hasAfterburner) makeLine(-0.55, z, '#ff7a55', 1.6, idx * 0.2, 0)
    })
    return L
  }, [engines, isHeli, profile])

  useFrame(({ clock }) => {
    if (!group.current) return
    group.current.visible = true
    const t = clock.getElapsedTime()
    group.current.children.forEach((child, i) => {
      const l = lines[i]
      if (!l) return
      const mat = (child as THREE.Line).material as THREE.LineBasicMaterial
      if (!playing) { mat.opacity = 0.25; return }
      const pulse = (Math.sin(t * (1.5 * l.speed * (speedMul || 1)) + l.phase) + 1) / 2
      mat.opacity = 0.15 + pulse * 0.55
      mat.transparent = true
      // Negative drift: front-to-rear airflow motion.
      child.position.x = -(((t * 0.8 * l.speed * (speedMul || 1) + l.phase) % 1.2) - 0.6)
    })
  })

  return (
    <group ref={group}>
      {lines.map((l, i) => {
        const geom = new THREE.BufferGeometry().setFromPoints(l.pts)
        const lineObj: any = (
          <line key={i}>
            <primitive object={geom} attach="geometry" />
            <lineBasicMaterial color={l.color} transparent opacity={0.35} />
          </line>
        )
        return lineObj
      })}
    </group>
  )
}

function Selectable({ id, selected, onSelect, position, rotation, scale, color, emissive, opacity = 1, geometry, args, label }: {
  id: PartId; selected: PartId; onSelect: (p: PartId) => void; position?: [number, number, number]; rotation?: [number, number, number]; scale?: [number, number, number];
  color: string; emissive?: string; opacity?: number; geometry: 'box' | 'cylinder' | 'cone' | 'sphere'; args: any[]; label: string;
}) {
  const isSel = selected === id
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow receiveShadow
      onClick={(e) => { e.stopPropagation(); onSelect(id) }}
      onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = 'auto' }}>
      {geometry === 'box' && <boxGeometry args={args as any} />}
      {geometry === 'cylinder' && <cylinderGeometry args={args as any} />}
      {geometry === 'cone' && <coneGeometry args={args as any} />}
      {geometry === 'sphere' && <sphereGeometry args={args as any} />}
      <meshStandardMaterial color={isSel ? emissive || color : color} emissive={isSel ? emissive || color : '#000000'} emissiveIntensity={isSel ? 0.45 : 0}
        metalness={0.55} roughness={0.35} transparent opacity={opacity} side={THREE.DoubleSide} />
      {isSel && (
        <Html distanceFactor={8} position={[0, 1.1, 0]} center>
          <div style={{ background: 'rgba(7,25,43,0.92)', color: '#bfeaff', padding: '4px 9px', borderRadius: 8, fontSize: 11, border: '1px solid rgba(79,209,255,0.55)', whiteSpace: 'nowrap' }}>{label} selected</div>
        </Html>
      )}
    </mesh>
  )
}

function RotorBlades({ playing, speedMul, selected, onSelect }: { playing?: boolean; speedMul?: number; selected: PartId; onSelect: (p: PartId) => void }) {
  const ref = useRef<THREE.Group>(null!)
  useFrame((_, delta) => { if (playing && ref.current) ref.current.rotation.y += delta * 5 * (speedMul || 1) })
  const isSel = selected === 'fan'
  const pick = (e: any) => { e.stopPropagation(); onSelect('fan') }
  return (
    <group position={[0, 1.45, 0]}>
      <mesh onClick={pick}><cylinderGeometry args={[0.16, 0.16, 0.35, 16]} /><meshStandardMaterial color={isSel ? '#4fd1ff' : '#6f90aa'} metalness={0.6} roughness={0.3} /></mesh>
      <group ref={ref}>
        {[0, 1, 2, 3].map(i => (
          <mesh key={i} rotation={[0, (i / 4) * Math.PI * 2, 0]} onClick={pick}>
            <boxGeometry args={[0.18, 0.04, 4.8]} />
            <meshStandardMaterial color={isSel ? '#9be8c8' : '#b6cbd9'} metalness={0.5} roughness={0.35} transparent opacity={0.85} />
          </mesh>
        ))}
      </group>
      <Html distanceFactor={9} position={[0, 0.45, 0]} center>
        <div style={{ background: 'rgba(7,25,43,0.9)', color: '#bfeaff', padding: '3px 8px', borderRadius: 8, fontSize: 10, border: '1px solid rgba(79,209,255,0.45)' }}>Main rotor (click)</div>
      </Html>
    </group>
  )
}

function FanBlades({ playing, speedMul, selected, onSelect, profile }: { playing?: boolean; speedMul?: number; selected: PartId; onSelect: (p: PartId) => void; profile?: any }) {
  const ref = useRef<THREE.Group>(null!)
  const isProp = !!profile?.hasPropeller
  useFrame((_, delta) => { if (playing && ref.current) ref.current.rotation.x += delta * (isProp ? 3 : 4) * (speedMul || 1) })
  const isSel = selected === 'fan'
  const pick = (e: any) => { e.stopPropagation(); onSelect('fan') }
  const over = (e: any) => { e.stopPropagation(); document.body.style.cursor = 'pointer' }
  const out = () => { document.body.style.cursor = 'auto' }
  return (
    <group position={[1.9, 0, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} onClick={pick} onPointerOver={over} onPointerOut={out}>
        <cylinderGeometry args={[0.72, 0.72, 0.25, 28]} />
        <meshStandardMaterial color={isSel ? '#4fd1ff' : '#5f86a5'} emissive={isSel ? '#4fd1ff' : '#000'} emissiveIntensity={isSel ? 0.35 : 0} metalness={0.6} roughness={0.3} transparent opacity={0.35} side={THREE.DoubleSide} />
      </mesh>
      <group ref={ref}>
        {Array.from({ length: isProp ? 4 : 8 }).map((_, i, arr) => (
          <mesh key={i} rotation={[(i / arr.length) * Math.PI * 2, 0, Math.PI / 2]} onClick={pick} onPointerOver={over} onPointerOut={out}>
            <boxGeometry args={[0.08, isProp ? 1.65 : 1.15, isProp ? 0.3 : 0.22]} />
            <meshStandardMaterial color={isSel ? '#8fe7ff' : '#c8dceb'} metalness={0.7} roughness={0.25} />
          </mesh>
        ))}
        <mesh rotation={[0, 0, Math.PI / 2]} onClick={pick}><sphereGeometry args={[0.16, 20, 20]} /><meshStandardMaterial color="#dff3ff" metalness={0.7} roughness={0.2} /></mesh>
      </group>
      {isSel && <Html distanceFactor={8} position={[0, 1.1, 0]} center><div style={{ background: 'rgba(7,25,43,0.92)', color: '#bfeaff', padding: '4px 9px', borderRadius: 8, fontSize: 11, border: '1px solid rgba(79,209,255,0.55)', whiteSpace: 'nowrap' }}>{isProp ? 'Propeller / Inlet (front)' : 'Fan / Inlet (front)'} selected</div></Html>}
    </group>
  )
}

function EngineCore({ selected, onSelect, profile }: { selected: PartId; onSelect: (p: PartId) => void; profile?: any }) {
  const isAfterburner = !!profile?.hasAfterburner || profile?.engineType === 'afterburning-turbofan'
  return (
    <group>
      {/* Air enters from +X (nose/front) and exits toward -X (tail/rear). */}
      <Selectable id="compressor" selected={selected} onSelect={onSelect} position={[1.0, 0, 0]} rotation={[0, 0, Math.PI / 2]} color="#6f90aa" emissive="#7cc7ff" geometry="cylinder" args={[0.42, 0.55, 0.9, 24]} label="Compressor" />
      <Selectable id="combustor" selected={selected} onSelect={onSelect} position={[0.0, 0, 0]} rotation={[0, 0, Math.PI / 2]} color="#7a6a64" emissive="#ffb86b" geometry="cylinder" args={[0.48, 0.52, 0.9, 24]} label="Combustor" />
      <Selectable id="turbine" selected={selected} onSelect={onSelect} position={[-0.9, 0, 0]} rotation={[0, 0, Math.PI / 2]} color="#8a6f73" emissive="#ff9a8a" geometry="cylinder" args={[0.38, 0.5, 0.8, 24]} label="Turbine" />
      <Selectable id="nozzle" selected={selected} onSelect={onSelect} position={[-1.8, 0, 0]} rotation={[0, 0, Math.PI / 2]} color="#5f7f86" emissive="#7cf7c5" geometry="cylinder" args={[0.28, 0.45, 0.9, 24]} label="Nozzle" />
      {isAfterburner && <mesh position={[-2.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.24, 1.0, 16]} /><meshStandardMaterial color="#ff9a5a" emissive="#ff6a2a" emissiveIntensity={0.9} transparent opacity={0.7} /></mesh>}
    </group>
  )
}

function EnginePod({ selected, onSelect, engineType, playing, speedMul, profile, position, scale = 0.55 }: { selected: PartId; onSelect: (p: PartId) => void; engineType?: string; playing?: boolean; speedMul?: number; profile?: any; position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.85, 0.85, 3.2, 24, 1, true]} />
        <meshStandardMaterial color="#7e95aa" metalness={0.5} roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      <FanBlades playing={playing} speedMul={speedMul} selected={selected} onSelect={onSelect} profile={profile} />
      <EngineCore selected={selected} onSelect={onSelect} profile={{ ...profile, engineType }} />
    </group>
  )
}

function FuselageBody({ length, radius, color = '#9eb6c9' }: { length: number; radius: number; color?: string }) {
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius * 0.82, length, 28]} />
        <meshStandardMaterial color={color} metalness={0.35} roughness={0.42} />
      </mesh>
      <mesh position={[length / 2, 0, 0]} castShadow>
        <sphereGeometry args={[radius, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#b7ccdc" metalness={0.35} roughness={0.4} />
      </mesh>
      <mesh position={[-length / 2, 0, 0]} rotation={[0, 0, Math.PI]} castShadow>
        <sphereGeometry args={[radius * 0.82, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} metalness={0.35} roughness={0.42} />
      </mesh>
    </group>
  )
}

function WingSurface({ span, depth, y = -0.05, color = '#7f9bb2', sweep = 0 }: { span: number; depth: number; y?: number; color?: string; sweep?: number }) {
  return (
    <group position={[0, y, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[depth, 0.09, span]} />
        <meshStandardMaterial color={color} metalness={0.35} roughness={0.45} />
      </mesh>
      <mesh position={[depth * 0.15, 0, 0]} castShadow>
        <boxGeometry args={[depth * 0.75, 0.07, span * 0.92]} />
        <meshStandardMaterial color="#8aa8bf" metalness={0.3} roughness={0.48} />
      </mesh>
      <mesh position={[-depth * 0.3, 0, 0]} rotation={[0, sweep, 0]}>
        <boxGeometry args={[depth * 0.35, 0.06, span * 0.98]} />
        <meshStandardMaterial color="#90aec4" metalness={0.3} roughness={0.5} />
      </mesh>
      {/* wingtips */}
      <mesh position={[0, 0.12, span / 2 - 0.1]} rotation={[0.15, 0, 0]}>
        <boxGeometry args={[depth * 0.35, 0.35, 0.06]} />
        <meshStandardMaterial color="#8ea8be" metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.12, -span / 2 + 0.1]} rotation={[-0.15, 0, 0]}>
        <boxGeometry args={[depth * 0.35, 0.35, 0.06]} />
        <meshStandardMaterial color="#8ea8be" metalness={0.3} roughness={0.5} />
      </mesh>
    </group>
  )
}

function RealGLBModel({ url }: { url: string }) {
  const gltf = useGLTF(url) as any
  return <primitive object={gltf.scene.clone()} scale={1.8} position={[0, -0.2, 0]} rotation={[0, Math.PI / 2, 0]} />
}
function SpinningFan({ position, radius = 0.28, playing, speedMul = 1 }: { position: [number, number, number]; radius?: number; playing?: boolean; speedMul?: number }) {
  const ref = useRef<any>(null)
  useFrame((_, d) => { if (ref.current && playing !== false) ref.current.rotation.x += d * 8 * speedMul })
  return (
    <group position={position} rotation={[0, 0, Math.PI / 2]}>
      <mesh ref={ref}>
        <cylinderGeometry args={[radius, radius, 0.04, 20]} />
        <meshStandardMaterial color="#cfd8e3" metalness={0.5} roughness={0.3} transparent opacity={0.85} />
      </mesh>
      <mesh>
        <torusGeometry args={[radius, 0.025, 10, 28]} />
        <meshStandardMaterial color="#8ea4b8" metalness={0.5} roughness={0.35} />
      </mesh>
    </group>
  )
}

function RealOBJModel({ url, mtl }: { url: string; mtl: string }) {
  const materials = useLoader(MTLLoader, mtl)
  const obj = useLoader(OBJLoader, url, (loader: any) => { materials.preload(); loader.setMaterials(materials) })
  return <primitive object={obj.clone()} scale={0.015} position={[0, -0.5, 0]} rotation={[0, -Math.PI / 2, 0]} />
}
function RealAircraftModel({ url, mtl }: { url: string; mtl?: string }) {
  const isObj = url.toLowerCase().endsWith('.obj')
  if (isObj) return <RealOBJModel url={url} mtl={mtl || url.replace(/\.obj$/i, '.mtl')} />
  return <RealGLBModel url={url} />
}

function AircraftModel({ selected, onSelect, engineType, playing, speedMul, profile, category, engineCount, modelUrl, modelMtl }: any) {
  if (modelUrl) {
    return (
      <group>
        <RealAircraftModel url={modelUrl} mtl={modelMtl} />
        {/* Spinning inlet fans overlay (working model) */}
        <SpinningFan position={[1.35, -0.55, 1.15]} radius={0.22} playing={playing} speedMul={speedMul} />
        <SpinningFan position={[1.35, -0.55, -1.15]} radius={0.22} playing={playing} speedMul={speedMul} />
        <SpinningFan position={[1.35, -0.55, 2.1]} radius={0.18} playing={playing} speedMul={speedMul} />
        <SpinningFan position={[1.35, -0.55, -2.1]} radius={0.18} playing={playing} speedMul={speedMul} />
      </group>
    )
  }
  const cat = category || 'Commercial'
  const isHeli = cat === 'Helicopter'
  const isUav = cat === 'UAV'
  const isMilitary = cat === 'Military' || cat === 'Research'
  const isProp = cat === 'General Aviation' || cat === 'Agricultural' || cat === 'Trainer' || engineType === 'turboprop' || engineType === 'piston-prop'
  const isFighter = isMilitary && (engineCount || 1) <= 2 && !isUav
  const engines = Math.max(1, engineCount || (isHeli ? 1 : 2))
  const wingSpan = isUav ? 6.8 : isFighter ? 4.2 : isProp ? 5.6 : 5.8
  const wingDepth = isFighter ? 2.0 : 1.5
  const fusLen = isFighter ? 5.4 : isUav ? 4.8 : isProp ? 4.8 : 6.4
  const fusR = isFighter ? 0.34 : 0.48
  const wingSweep = isFighter ? 0.25 : 0

  if (isHeli) {
    return (
      <group>
        <Selectable id="fuselage" selected={selected} onSelect={onSelect} position={[0.2, -0.1, 0]} rotation={[0, 0, Math.PI / 2]} color="#8ea6b8" emissive="#b8d8ef" geometry="cylinder" args={[0.62, 0.45, 3.4, 20]} label="Fuselage / Body" />
        <Selectable id="cockpit" selected={selected} onSelect={onSelect} position={[1.7, 0.05, 0]} rotation={[0, 0, Math.PI / 2]} color="#6fc6ff" emissive="#9fdfff" geometry="sphere" args={[0.55, 20, 20]} label="Cockpit / Canopy" />
        <mesh position={[-2.4, 0.2, 0]}><boxGeometry args={[2.2, 0.25, 0.35]} /><meshStandardMaterial color="#8ea6b8" metalness={0.3} roughness={0.5} /></mesh>
        <Selectable id="tail" selected={selected} onSelect={onSelect} position={[-3.2, 0.45, 0]} color="#8ea8be" emissive="#b8d8ef" geometry="box" args={[0.9, 1.0, 0.5]} label="Tail / Rotor boom" />
        <mesh position={[-3.4, 0.6, 0.25]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.28, 0.28, 0.08, 16]} /><meshStandardMaterial color="#6f8ea8" /></mesh>
        <mesh position={[0.2, -0.75, 0.7]}><boxGeometry args={[2.2, 0.08, 0.12]} /><meshStandardMaterial color="#6f8498" /></mesh>
        <mesh position={[0.2, -0.75, -0.7]}><boxGeometry args={[2.2, 0.08, 0.12]} /><meshStandardMaterial color="#6f8498" /></mesh>
        <Selectable id="wing" selected={selected} onSelect={onSelect} position={[0, -0.25, 0]} color="#7f9bb2" emissive="#8ed8ff" geometry="box" args={[1.8, 0.08, 1.4]} label="Body airflow surface" />
        <RotorBlades playing={playing} speedMul={speedMul} selected={selected} onSelect={onSelect} />
        <group position={[0.2, -0.15, 0]} scale={0.55}>
          <EngineCore selected={selected} onSelect={onSelect} profile={{ ...profile, engineType }} />
        </group>
      </group>
    )
  }

  const engineZs = engines === 1 ? [0] : engines === 2 ? [1.2, -1.2] : [2.1, 0.8, -0.8, -2.1]
  const engineY = isFighter ? -0.1 : -0.55
  const engineScale = isFighter ? 0.5 : 0.55

  return (
    <group>
      <group onClick={(e) => { e.stopPropagation(); onSelect('fuselage') }} onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = 'auto' }}>
        <FuselageBody length={fusLen} radius={fusR} color={selected === 'fuselage' ? '#b9d7ec' : '#9eb6c9'} />
        {selected === 'fuselage' && <Html distanceFactor={8} position={[0, 1.1, 0]} center><div style={{ background: 'rgba(7,25,43,0.92)', color: '#bfeaff', padding: '4px 9px', borderRadius: 8, fontSize: 11, border: '1px solid rgba(79,209,255,0.55)', whiteSpace: 'nowrap' }}>Fuselage / Body selected</div></Html>}
      </group>
      <Selectable id="cockpit" selected={selected} onSelect={onSelect} position={[fusLen * 0.35, fusR * 0.55, 0]} color="#6fc6ff" emissive="#9fdfff" geometry="box" args={[1.1, 0.26, fusR * 1.1]} label="Cockpit / Canopy" />

      <group onClick={(e) => { e.stopPropagation(); onSelect('wing') }} onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = 'auto' }}>
        <WingSurface span={wingSpan} depth={wingDepth} y={-0.05} color={selected === 'wing' ? '#8ed8ff' : '#7f9bb2'} sweep={wingSweep} />
        {(isFighter || isUav) && <mesh position={[-0.1, -0.02, 0]} rotation={[0.45, 0, 0]} castShadow><boxGeometry args={[1.2, 0.06, wingSpan * 0.75]} /><meshStandardMaterial color={selected === 'wing' ? '#8ed8ff' : '#7f9bb2'} metalness={0.35} roughness={0.45} /></mesh>}
        {selected === 'wing' && <Html distanceFactor={8} position={[0, 1.1, 0]} center><div style={{ background: 'rgba(7,25,43,0.92)', color: '#bfeaff', padding: '4px 9px', borderRadius: 8, fontSize: 11, border: '1px solid rgba(79,209,255,0.55)', whiteSpace: 'nowrap' }}>Wing / Airfoil selected</div></Html>}
      </group>

      <Selectable id="tail" selected={selected} onSelect={onSelect} position={[-fusLen / 2 + 0.1, 0.45, 0]} color="#8ea8be" emissive="#b8d8ef" geometry="box" args={[1.1, 1.4, isFighter ? 2.1 : 2.0]} label="Tail / Stabilizers" />
      {/* landing gear */}
      {!isUav && <group>
        <mesh position={[fusLen * 0.28, -fusR - 0.35, 0.35]}><cylinderGeometry args={[0.04,0.04,0.5,10]} /><meshStandardMaterial color="#7a8a98" metalness={0.5} roughness={0.4} /></mesh>
        <mesh position={[fusLen * 0.28, -fusR - 0.35, -0.35]}><cylinderGeometry args={[0.04,0.04,0.5,10]} /><meshStandardMaterial color="#7a8a98" metalness={0.5} roughness={0.4} /></mesh>
        <mesh position={[fusLen * 0.28, -fusR - 0.62, 0.35]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.14,0.14,0.12,16]} /><meshStandardMaterial color="#2f3a44" metalness={0.4} roughness={0.7} /></mesh>
        <mesh position={[fusLen * 0.28, -fusR - 0.62, -0.35]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.14,0.14,0.12,16]} /><meshStandardMaterial color="#2f3a44" metalness={0.4} roughness={0.7} /></mesh>
        <mesh position={[-fusLen * 0.15, -fusR - 0.3, 0]}><cylinderGeometry args={[0.035,0.035,0.45,10]} /><meshStandardMaterial color="#7a8a98" metalness={0.5} roughness={0.4} /></mesh>
        <mesh position={[-fusLen * 0.15, -fusR - 0.55, 0]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.11,0.11,0.1,16]} /><meshStandardMaterial color="#2f3a44" metalness={0.4} roughness={0.7} /></mesh>
      </group>}

      {engineZs.map((z) => (
        <group key={z}>
          {!isFighter && Math.abs(z) > 0.1 && <mesh position={[-0.2, engineY + 0.35, z / 2]}><boxGeometry args={[0.45, 0.12, Math.abs(z)]} /><meshStandardMaterial color="#8ea8be" metalness={0.3} roughness={0.5} /></mesh>}
          <EnginePod selected={selected} onSelect={onSelect} engineType={engineType} playing={playing} speedMul={speedMul} profile={profile} position={isFighter ? [-0.8, engineY, z * 0.35] : [-0.4, engineY, z]} scale={engineScale} />
        </group>
      ))}
      {engines === 1 && !isHeli && (
        <group>
          <EnginePod selected={selected} onSelect={onSelect} engineType={engineType} playing={playing} speedMul={speedMul} profile={profile} position={isProp ? [fusLen / 2 + 0.6, 0, 0] : [-0.2, -0.05, 0]} scale={isProp ? 0.45 : 0.5} />
        </group>
      )}
    </group>
  )
}

function CameraFocus({ selected, category, controls }: { selected: PartId; category?: string; controls: any }) {
  const isHeli = category === 'Helicopter'
  const last = useRef<PartId | null>(selected)
  const t0 = useRef(-10)
  const targets: Record<PartId, { pos: [number, number, number]; look: [number, number, number] }> = {
    fan: { pos: [4.8, 1.4, 3.8], look: [2.0, -0.2, 0.8] },
    compressor: { pos: [3.8, 1.2, 3.2], look: [1.1, -0.2, 0.6] },
    combustor: { pos: [2.8, 1.3, 2.8], look: [0.2, -0.1, 0.4] },
    turbine: { pos: [1.6, 1.2, 2.8], look: [-0.7, -0.1, 0.4] },
    nozzle: { pos: [0.8, 1.2, 2.8], look: [-1.8, -0.1, 0.2] },
    wing: { pos: [4.8, 2.8, 4.8], look: [0, -0.1, 0] },
    fuselage: { pos: [5.8, 1.8, 4.8], look: [0.2, 0.1, 0] },
    cockpit: { pos: [4.8, 1.6, 2.2], look: [2.2, 0.25, 0] },
    tail: { pos: [-5.2, 2.2, 3.5], look: [-2.8, 0.6, 0] },
  }
  useFrame(({ camera, clock }) => {
    if (last.current !== selected) { last.current = selected; t0.current = clock.getElapsedTime() }
    const age = clock.getElapsedTime() - t0.current
    if (age > 0.9) return
    const t = targets[selected] || targets.wing
    const p = isHeli && selected === 'fan' ? { pos: [3.5, 3.2, 3.5] as [number,number,number], look: [0, 1.2, 0] as [number,number,number] } : t
    camera.position.lerp(new THREE.Vector3(...p.pos), 0.06)
    const target = new THREE.Vector3(...p.look)
    if (controls.current?.target) {
      controls.current.target.lerp(target, 0.1)
      controls.current.update()
    }
  })
  return null
}

export default function Aircraft3D({ selected, onSelect, engineType, playing, speedMul, profile, category, engineCount, name, flowMode = 'both', image, modelUrl, modelMtl }: Props) {
  const isHeli = category === 'Helicopter'
  const controls = useRef<any>(null)
  return (
    <div style={{ width: '100%', height: '100%', minHeight: 340, borderRadius: 16, overflow: 'hidden', background: 'linear-gradient(180deg,#1f5f99 0%, #7fc0df 60%, #8db391 100%)', position: 'relative' }}>
      {image && <img src={image} alt={name || 'Aircraft'} onError={onImageError} style={{position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', opacity:0.22, filter:'saturate(0.7) contrast(1.05)'}} />}
      <div style={{ position: 'absolute', left: 12, top: 12, zIndex: 2, background: 'rgba(7,25,43,0.78)', color: '#dff4ff', padding: '6px 10px', borderRadius: 10, fontSize: 11, border: '1px solid rgba(140,210,255,0.25)' }}>
        <strong style={{ display: 'block', fontSize: 12 }}>{name || 'Aircraft'}</strong>
        <span style={{ opacity: 0.8 }}>{category || 'Aircraft'} · {engineCount || 1} engine{(engineCount || 1) > 1 ? 's' : ''} · rotate & click parts</span>
      </div>
      <div style={{ position:'absolute', right:12, top:12, zIndex:2, background:'rgba(7,25,43,0.68)', color:'#dff4ff', padding:'6px 10px', borderRadius:10, fontSize:10, border:'1px solid rgba(140,210,255,0.2)' }}>
        Flow: {flowMode === 'both' ? 'Particles + Streamline' : flowMode}
      </div>
      {image && <div style={{position:'absolute', right:12, bottom:12, zIndex:2, width:170, borderRadius:10, overflow:'hidden', border:'1px solid rgba(140,210,255,0.3)', background:'rgba(7,25,43,0.7)'}}>
        <img src={image} alt={name || 'Aircraft'} onError={onImageError} style={{width:'100%', height:100, objectFit:'cover', display:'block'}} />
        <div style={{padding:'6px 8px', fontSize:10, color:'#dff4ff'}}>Real {name} reference</div>
      </div>}
      <Canvas camera={{ position: [5.5, 2.2, 5.5], fov: 45 }} shadows>
        <ambientLight intensity={0.7} />
        <directionalLight position={[6, 8, 4]} intensity={1.2} castShadow />
        <directionalLight position={[-4, 3, -4]} intensity={0.4} />
        <group position={[0, isHeli ? 0.3 : 0.2, 0]}>
          <Suspense fallback={null}><AircraftModel selected={selected} onSelect={onSelect} engineType={engineType} playing={playing} speedMul={speedMul} profile={profile} category={category} engineCount={engineCount} modelUrl={modelUrl} modelMtl={modelMtl} /></Suspense>
          {(flowMode === 'particles' || flowMode === 'both') && <AirflowStreams playing={playing} speedMul={speedMul} profile={profile} category={category} engineCount={engineCount} />}
          {(flowMode === 'stream' || flowMode === 'both') && <AirflowStreamlines playing={playing} speedMul={speedMul} profile={profile} category={category} engineCount={engineCount} />}
        </group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, 0]} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#6f9266" />
        </mesh>
        <OrbitControls ref={controls} enablePan={false} minDistance={4} maxDistance={16} target={[0, 0.2, 0]} enableDamping dampingFactor={0.08} />
        <CameraFocus selected={selected} category={category} controls={controls} />
        <Environment preset="sunset" />
      </Canvas>
    </div>
  )
}
