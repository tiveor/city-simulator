import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Sky, Environment } from '@react-three/drei'
import * as THREE from 'three'

// Seeded random for consistent city generation
function seededRandom(seed: number) {
  const x = Math.sin(seed++) * 10000
  return x - Math.floor(x)
}

// Single building component
function Building({ position, height, width, depth, color }: {
  position: [number, number, number]
  height: number
  width: number
  depth: number
  color: string
}) {
  // Create window pattern
  const windowRows = Math.floor(height / 0.8)
  const windowCols = Math.floor(width / 0.6)

  return (
    <group position={position}>
      {/* Main building */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Windows on front */}
      {Array.from({ length: windowRows }).map((_, row) =>
        Array.from({ length: windowCols }).map((_, col) => (
          <mesh
            key={`window-front-${row}-${col}`}
            position={[
              (col - windowCols / 2 + 0.5) * 0.5,
              row * 0.8 + 0.6,
              depth / 2 + 0.01
            ]}
          >
            <planeGeometry args={[0.3, 0.4]} />
            <meshStandardMaterial
              color="#ffd54f"
              emissive="#ffd54f"
              emissiveIntensity={0.5}
            />
          </mesh>
        ))
      )}

      {/* Windows on back */}
      {Array.from({ length: windowRows }).map((_, row) =>
        Array.from({ length: windowCols }).map((_, col) => (
          <mesh
            key={`window-back-${row}-${col}`}
            position={[
              (col - windowCols / 2 + 0.5) * 0.5,
              row * 0.8 + 0.6,
              -depth / 2 - 0.01
            ]}
            rotation={[0, Math.PI, 0]}
          >
            <planeGeometry args={[0.3, 0.4]} />
            <meshStandardMaterial
              color="#ffd54f"
              emissive="#ffd54f"
              emissiveIntensity={0.3}
            />
          </mesh>
        ))
      )}
    </group>
  )
}

// Street with road markings
function Street({ position, length, isHorizontal }: {
  position: [number, number, number]
  length: number
  isHorizontal: boolean
}) {
  return (
    <group position={position} rotation={[0, isHorizontal ? Math.PI / 2 : 0, 0]}>
      {/* Road surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4, length]} />
        <meshStandardMaterial color="#2c2c2c" roughness={0.9} />
      </mesh>

      {/* Center line markings */}
      {Array.from({ length: Math.floor(length / 3) }).map((_, i) => (
        <mesh
          key={`marking-${i}`}
          position={[0, 0.01, (i - length / 6) * 3]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.15, 1.5]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      ))}
    </group>
  )
}

// Street lamp
function StreetLamp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Pole */}
      <mesh position={[0, 2, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 4, 8]} />
        <meshStandardMaterial color="#444444" metalness={0.8} />
      </mesh>

      {/* Lamp arm */}
      <mesh position={[0.3, 3.8, 0]} rotation={[0, 0, Math.PI / 4]}>
        <cylinderGeometry args={[0.03, 0.03, 0.8, 8]} />
        <meshStandardMaterial color="#444444" metalness={0.8} />
      </mesh>

      {/* Light */}
      <mesh position={[0.5, 3.7, 0]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial
          color="#ffeecc"
          emissive="#ffaa00"
          emissiveIntensity={2}
        />
      </mesh>
      <pointLight position={[0.5, 3.7, 0]} color="#ffaa00" intensity={5} distance={8} />
    </group>
  )
}

// Tree component
function Tree({ position, scale = 1 }: {
  position: [number, number, number]
  scale?: number
}) {
  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 1, 8]} />
        <meshStandardMaterial color="#5d4037" roughness={0.9} />
      </mesh>

      {/* Foliage layers - cone style tree */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <coneGeometry args={[0.8, 1.2, 8]} />
        <meshStandardMaterial color="#2e7d32" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.2, 0]} castShadow>
        <coneGeometry args={[0.6, 1, 8]} />
        <meshStandardMaterial color="#388e3c" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow>
        <coneGeometry args={[0.4, 0.8, 8]} />
        <meshStandardMaterial color="#43a047" roughness={0.8} />
      </mesh>
    </group>
  )
}

// Round leafy tree
function LeafyTree({ position, scale = 1 }: {
  position: [number, number, number]
  scale?: number
}) {
  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.18, 1.6, 8]} />
        <meshStandardMaterial color="#6d4c41" roughness={0.9} />
      </mesh>

      {/* Foliage - spherical clusters */}
      <mesh position={[0, 2, 0]} castShadow>
        <sphereGeometry args={[0.9, 12, 12]} />
        <meshStandardMaterial color="#4caf50" roughness={0.8} />
      </mesh>
      <mesh position={[0.5, 2.3, 0.3]} castShadow>
        <sphereGeometry args={[0.5, 10, 10]} />
        <meshStandardMaterial color="#66bb6a" roughness={0.8} />
      </mesh>
      <mesh position={[-0.4, 2.2, -0.3]} castShadow>
        <sphereGeometry args={[0.55, 10, 10]} />
        <meshStandardMaterial color="#81c784" roughness={0.8} />
      </mesh>
    </group>
  )
}

// Car state for collision detection
interface CarState {
  id: number
  x: number
  z: number
  speed: number
  currentSpeed: number
  lane: number
}

// Shared car positions store
const carStates: Map<number, CarState> = new Map()

// Car component with collision avoidance
function Car({ id, initialPosition, baseSpeed, color }: {
  id: number
  initialPosition: [number, number, number]
  baseSpeed: number
  color: string
}) {
  const carRef = useRef<THREE.Group>(null)
  const currentZ = useRef(initialPosition[2])
  const currentSpeed = useRef(baseSpeed)
  const lane = initialPosition[0]

  // Initialize car state
  useMemo(() => {
    carStates.set(id, {
      id,
      x: initialPosition[0],
      z: initialPosition[2],
      speed: baseSpeed,
      currentSpeed: baseSpeed,
      lane
    })
    return () => {
      carStates.delete(id)
    }
  }, [id, initialPosition, baseSpeed, lane])

  useFrame((_, delta) => {
    if (!carRef.current) return

    const range = 25
    const minDistance = 3 // Minimum distance between cars
    const carLength = 1.5

    // Get cars in the same lane
    const carsInSameLane: CarState[] = []
    carStates.forEach((car) => {
      if (car.id !== id && Math.abs(car.x - lane) < 0.5) {
        carsInSameLane.push(car)
      }
    })

    // Check for car ahead
    let shouldSlow = false
    let targetSpeed = baseSpeed

    for (const otherCar of carsInSameLane) {
      const distance = otherCar.z - currentZ.current

      // Car is ahead of us (positive z is forward)
      if (distance > 0 && distance < minDistance + carLength) {
        shouldSlow = true
        // Match the speed of the car ahead or slow down more if too close
        if (distance < minDistance) {
          targetSpeed = Math.min(otherCar.currentSpeed * 0.5, baseSpeed * 0.3)
        } else {
          targetSpeed = Math.min(otherCar.currentSpeed * 0.9, baseSpeed * 0.7)
        }
        break
      }

      // Handle wrap-around: car just wrapped and is now behind but was ahead
      if (distance < -range * 1.5 && currentZ.current > range - 5) {
        // Other car wrapped around, we're approaching the wrap point
        const wrappedDistance = (range * 2) + distance
        if (wrappedDistance > 0 && wrappedDistance < minDistance + carLength) {
          shouldSlow = true
          targetSpeed = baseSpeed * 0.5
        }
      }
    }

    // Smoothly adjust speed
    if (shouldSlow) {
      currentSpeed.current = Math.max(
        currentSpeed.current - delta * 3,
        targetSpeed
      )
    } else {
      // Accelerate back to base speed
      currentSpeed.current = Math.min(
        currentSpeed.current + delta * 2,
        baseSpeed
      )
    }

    // Update position
    currentZ.current += currentSpeed.current * delta

    // Wrap around
    if (currentZ.current > range) {
      currentZ.current = -range
    }

    // Update shared state
    const state = carStates.get(id)
    if (state) {
      state.z = currentZ.current
      state.currentSpeed = currentSpeed.current
    }

    // Apply to mesh
    carRef.current.position.z = currentZ.current
  })

  return (
    <group ref={carRef} position={initialPosition}>
      {/* Car body */}
      <mesh position={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.8, 0.3, 1.5]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.4} />
      </mesh>

      {/* Car top */}
      <mesh position={[0, 0.45, -0.1]} castShadow>
        <boxGeometry args={[0.7, 0.25, 0.8]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.4} />
      </mesh>

      {/* Headlights */}
      <mesh position={[0.25, 0.2, 0.76]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1} />
      </mesh>
      <mesh position={[-0.25, 0.2, 0.76]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1} />
      </mesh>

      {/* Brake lights - glow when slowing */}
      <mesh position={[0.25, 0.2, -0.76]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial
          color="#ff0000"
          emissive="#ff0000"
          emissiveIntensity={currentSpeed.current < baseSpeed * 0.8 ? 2 : 0.2}
        />
      </mesh>
      <mesh position={[-0.25, 0.2, -0.76]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial
          color="#ff0000"
          emissive="#ff0000"
          emissiveIntensity={currentSpeed.current < baseSpeed * 0.8 ? 2 : 0.2}
        />
      </mesh>

      {/* Wheels */}
      {[[-0.4, 0.1, 0.4], [0.4, 0.1, 0.4], [-0.4, 0.1, -0.4], [0.4, 0.1, -0.4]].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.12, 0.12, 0.1, 16]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
      ))}
    </group>
  )
}

// Main city scene
function CityScene() {
  const buildings = useMemo(() => {
    const result: Array<{
      position: [number, number, number]
      height: number
      width: number
      depth: number
      color: string
    }> = []

    const colors = ['#607d8b', '#78909c', '#546e7a', '#455a64', '#37474f', '#90a4ae', '#b0bec5']
    const gridSize = 5
    const spacing = 8

    let seed = 42

    for (let x = -gridSize; x <= gridSize; x++) {
      for (let z = -gridSize; z <= gridSize; z++) {
        // Skip center area for streets
        if (Math.abs(x) <= 1 || Math.abs(z) <= 1) continue

        const rand1 = seededRandom(seed++)
        const rand2 = seededRandom(seed++)
        const rand3 = seededRandom(seed++)
        const rand4 = seededRandom(seed++)

        const height = 3 + rand1 * 12
        const width = 2 + rand2 * 2
        const depth = 2 + rand3 * 2

        result.push({
          position: [x * spacing, 0, z * spacing],
          height,
          width,
          depth,
          color: colors[Math.floor(rand4 * colors.length)]
        })
      }
    }

    return result
  }, [])

  const streetLamps = useMemo(() => {
    const lamps: Array<[number, number, number]> = []
    for (let i = -4; i <= 4; i++) {
      lamps.push([3, 0, i * 8])
      lamps.push([-3, 0, i * 8])
      lamps.push([i * 8, 0, 3])
      lamps.push([i * 8, 0, -3])
    }
    return lamps
  }, [])

  const cars = useMemo(() => [
    // Lane 1.5 (right lane going forward)
    { id: 1, position: [1.5, 0, -20] as [number, number, number], baseSpeed: 6, color: '#e53935' },
    { id: 2, position: [1.5, 0, -5] as [number, number, number], baseSpeed: 8, color: '#43a047' },
    { id: 3, position: [1.5, 0, 10] as [number, number, number], baseSpeed: 7, color: '#ff9800' },
    // Lane -1.5 (left lane going forward)
    { id: 4, position: [-1.5, 0, 15] as [number, number, number], baseSpeed: 5, color: '#1e88e5' },
    { id: 5, position: [-1.5, 0, -10] as [number, number, number], baseSpeed: 7, color: '#fdd835' },
    { id: 6, position: [-1.5, 0, 0] as [number, number, number], baseSpeed: 6, color: '#9c27b0' },
  ], [])

  // Generate trees along streets and in parks
  const trees = useMemo(() => {
    const result: Array<{
      position: [number, number, number]
      scale: number
      type: 'cone' | 'leafy'
    }> = []

    let seed = 100

    // Trees along the main streets (sidewalks)
    for (let i = -5; i <= 5; i++) {
      // Along vertical street
      if (i !== 0) {
        result.push({
          position: [4.5, 0, i * 7],
          scale: 0.8 + seededRandom(seed++) * 0.4,
          type: seededRandom(seed++) > 0.5 ? 'cone' : 'leafy'
        })
        result.push({
          position: [-4.5, 0, i * 7],
          scale: 0.8 + seededRandom(seed++) * 0.4,
          type: seededRandom(seed++) > 0.5 ? 'cone' : 'leafy'
        })
      }

      // Along horizontal street
      if (i !== 0) {
        result.push({
          position: [i * 7, 0, 4.5],
          scale: 0.8 + seededRandom(seed++) * 0.4,
          type: seededRandom(seed++) > 0.5 ? 'cone' : 'leafy'
        })
        result.push({
          position: [i * 7, 0, -4.5],
          scale: 0.8 + seededRandom(seed++) * 0.4,
          type: seededRandom(seed++) > 0.5 ? 'cone' : 'leafy'
        })
      }
    }

    // Park area in the corners (clusters of trees)
    const parkAreas = [
      { x: 45, z: 45 },
      { x: -45, z: 45 },
      { x: 45, z: -45 },
      { x: -45, z: -45 },
    ]

    parkAreas.forEach(park => {
      for (let i = 0; i < 8; i++) {
        const offsetX = (seededRandom(seed++) - 0.5) * 15
        const offsetZ = (seededRandom(seed++) - 0.5) * 15
        result.push({
          position: [park.x + offsetX, 0, park.z + offsetZ],
          scale: 0.7 + seededRandom(seed++) * 0.6,
          type: seededRandom(seed++) > 0.3 ? 'leafy' : 'cone'
        })
      }
    })

    // Scattered trees around buildings
    for (let x = -4; x <= 4; x++) {
      for (let z = -4; z <= 4; z++) {
        if (Math.abs(x) <= 1 || Math.abs(z) <= 1) continue
        if (seededRandom(seed++) > 0.4) continue // Only some spots get trees

        const baseX = x * 8
        const baseZ = z * 8
        // Place tree near building but not overlapping
        const offsetX = (seededRandom(seed++) > 0.5 ? 3 : -3)
        const offsetZ = (seededRandom(seed++) > 0.5 ? 3 : -3)

        result.push({
          position: [baseX + offsetX, 0, baseZ + offsetZ],
          scale: 0.6 + seededRandom(seed++) * 0.5,
          type: seededRandom(seed++) > 0.5 ? 'cone' : 'leafy'
        })
      }
    }

    return result
  }, [])

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[50, 100, 50]}
        intensity={1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={200}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
      />

      {/* Sky */}
      <Sky sunPosition={[100, 20, 100]} turbidity={10} rayleigh={0.5} />
      <Environment preset="city" />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#1a472a" roughness={1} />
      </mesh>

      {/* Streets */}
      <Street position={[0, 0, 0]} length={100} isHorizontal={false} />
      <Street position={[0, 0, 0]} length={100} isHorizontal={true} />

      {/* Buildings */}
      {buildings.map((building, i) => (
        <Building key={i} {...building} />
      ))}

      {/* Street lamps */}
      {streetLamps.map((pos, i) => (
        <StreetLamp key={i} position={pos} />
      ))}

      {/* Cars */}
      {cars.map((car) => (
        <Car
          key={car.id}
          id={car.id}
          initialPosition={car.position}
          baseSpeed={car.baseSpeed}
          color={car.color}
        />
      ))}

      {/* Trees */}
      {trees.map((tree, i) =>
        tree.type === 'cone' ? (
          <Tree key={`tree-${i}`} position={tree.position} scale={tree.scale} />
        ) : (
          <LeafyTree key={`tree-${i}`} position={tree.position} scale={tree.scale} />
        )
      )}

      {/* Camera controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={100}
        maxPolarAngle={Math.PI / 2 - 0.1}
      />
    </>
  )
}

// Main exported component
export default function City() {
  return (
    <div className="w-full h-screen">
      <Canvas
        shadows
        camera={{ position: [30, 25, 30], fov: 60 }}
        gl={{ antialias: true }}
      >
        <CityScene />
      </Canvas>

      {/* Overlay UI */}
      <div className="absolute top-4 left-4 bg-black/50 text-white px-4 py-2 rounded-lg backdrop-blur-sm">
        <h1 className="text-xl font-bold">3D City</h1>
        <p className="text-sm text-white/70">Drag to rotate | Scroll to zoom</p>
      </div>
    </div>
  )
}
