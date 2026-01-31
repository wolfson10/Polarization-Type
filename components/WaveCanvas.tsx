import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { WaveState, PropagationDirection } from '../types';
import { degToRad } from '../utils/physicsUtils';

// Workaround for conflict between SVG <line> and R3F <line>
const ThreeLine = 'line' as any;

// Register missing React Three Fiber intrinsic elements to fix TypeScript errors
declare global {
  namespace JSX {
    interface IntrinsicElements {
      group: any;
      // line: any; // Removed to avoid conflict with SVGLineElement
      bufferGeometry: any;
      float32BufferAttribute: any;
      bufferAttribute: any;
      lineBasicMaterial: any;
      gridHelper: any;
      mesh: any;
      sphereGeometry: any;
      meshBasicMaterial: any;
      ambientLight: any;
      pointLight: any;
      color: any;
    }
  }
  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        group: any;
        // line: any; // Removed to avoid conflict with SVGLineElement
        bufferGeometry: any;
        float32BufferAttribute: any;
        bufferAttribute: any;
        lineBasicMaterial: any;
        gridHelper: any;
        mesh: any;
        sphereGeometry: any;
        meshBasicMaterial: any;
        ambientLight: any;
        pointLight: any;
        color: any;
      }
    }
  }
}

interface WaveCanvasProps {
  waveState: WaveState;
}

// Helper to render the coordinate axes
const Axes = () => {
  return (
    <group>
      {/* X Axis (Red) */}
      <ThreeLine>
        <bufferGeometry>
          <float32BufferAttribute attach="attributes-position" count={2} itemSize={3} array={new Float32Array([-5, 0, 0, 5, 0, 0])} />
        </bufferGeometry>
        <lineBasicMaterial color="#ef4444" opacity={0.5} transparent />
      </ThreeLine>
      <Text position={[5.2, 0, 0]} fontSize={0.3} color="#ef4444">x</Text>

      {/* Y Axis (Green) */}
      <ThreeLine>
        <bufferGeometry>
          <float32BufferAttribute attach="attributes-position" count={2} itemSize={3} array={new Float32Array([0, -5, 0, 0, 5, 0])} />
        </bufferGeometry>
        <lineBasicMaterial color="#10b981" opacity={0.5} transparent />
      </ThreeLine>
      <Text position={[0, 5.2, 0]} fontSize={0.3} color="#10b981">y</Text>

      {/* Z Axis (Blue) */}
      <ThreeLine>
        <bufferGeometry>
          <float32BufferAttribute attach="attributes-position" count={2} itemSize={3} array={new Float32Array([0, 0, -10, 0, 0, 10])} />
        </bufferGeometry>
        <lineBasicMaterial color="#3b82f6" opacity={0.3} transparent />
      </ThreeLine>
      <Text position={[0, 0, 10.5]} fontSize={0.3} color="#3b82f6">z</Text>
      
      {/* Grid on Z=0 Plane */}
      <gridHelper args={[10, 10, 0x333333, 0x222222]} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
};

// The static ellipse trace at Z=0
const PolarizationTrace = ({ waveState }: { waveState: WaveState }) => {
  const points = useMemo(() => {
    const pts = [];
    const resolution = 100;
    for (let i = 0; i <= resolution; i++) {
      const t = (i / resolution) * 2 * Math.PI;
      const px = waveState.Ex * Math.cos(t + degToRad(waveState.phiX));
      const py = waveState.Ey * Math.cos(t + degToRad(waveState.phiY));
      pts.push(px, py, 0);
    }
    return new Float32Array(pts);
  }, [waveState.Ex, waveState.Ey, waveState.phiX, waveState.phiY]);

  return (
    <ThreeLine>
      <bufferGeometry>
        <float32BufferAttribute attach="attributes-position" count={points.length / 3} itemSize={3} array={points} />
      </bufferGeometry>
      <lineBasicMaterial color="#fbbf24" linewidth={2} opacity={0.6} transparent />
    </ThreeLine>
  );
};

// The animated 3D Wave and Vector
const AnimatedWave = ({ waveState }: { waveState: WaveState }) => {
  const waveLineRef = useRef<THREE.Line>(null);
  const vectorRef = useRef<THREE.Line>(null);
  const tipRef = useRef<THREE.Mesh>(null);
  
  const numPoints = 300;
  const zRange = 12; // Length of wave to render
  const beta = 1; // Wave number
  const timeRef = useRef(0);

  // Buffer arrays reuse
  const wavePositions = useMemo(() => new Float32Array(numPoints * 3), [numPoints]);
  const vectorPositions = useMemo(() => new Float32Array(6), []); // 2 points (0,0,0) -> (x,y,0)

  useFrame((state, delta) => {
    timeRef.current += delta * waveState.omega * 2;
    
    // Direction logic
    const sign = waveState.direction === PropagationDirection.PLUS_Z ? -1 : 1;
    
    // 1. Update Wave Helix Geometry
    for (let i = 0; i < numPoints; i++) {
      // Map i to z coordinate. We show z from -2 to +10 roughly
      const z = (i / numPoints) * zRange - 2;
      
      const argX = timeRef.current + sign * beta * z + degToRad(waveState.phiX);
      const argY = timeRef.current + sign * beta * z + degToRad(waveState.phiY);
      
      const x = waveState.Ex * Math.cos(argX);
      const y = waveState.Ey * Math.cos(argY);
      
      wavePositions[i * 3] = x;
      wavePositions[i * 3 + 1] = y;
      wavePositions[i * 3 + 2] = z;
    }
    
    if (waveLineRef.current) {
      waveLineRef.current.geometry.attributes.position.needsUpdate = true;
    }

    // 2. Update Vector at Z=0
    // This represents the field at the "observation plane"
    const z0 = 0;
    const argX0 = timeRef.current + sign * beta * z0 + degToRad(waveState.phiX);
    const argY0 = timeRef.current + sign * beta * z0 + degToRad(waveState.phiY);
    
    const vX = waveState.Ex * Math.cos(argX0);
    const vY = waveState.Ey * Math.cos(argY0);

    vectorPositions[0] = 0; vectorPositions[1] = 0; vectorPositions[2] = 0;
    vectorPositions[3] = vX; vectorPositions[4] = vY; vectorPositions[5] = 0;
    
    if (vectorRef.current) {
      vectorRef.current.geometry.attributes.position.needsUpdate = true;
    }

    if (tipRef.current) {
      tipRef.current.position.set(vX, vY, 0);
    }
  });

  return (
    <group>
      {/* The main wave helix */}
      <ThreeLine ref={waveLineRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={numPoints}
            itemSize={3}
            array={wavePositions}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#3b82f6" linewidth={2} />
      </ThreeLine>

      {/* The electric field vector at Z=0 */}
      <ThreeLine ref={vectorRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            itemSize={3}
            array={vectorPositions}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#ffffff" linewidth={3} depthTest={false} />
      </ThreeLine>

      {/* The tip of the vector */}
      <mesh ref={tipRef}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshBasicMaterial color="#60a5fa" toneMapped={false} />
      </mesh>
    </group>
  );
};

const SceneContent = ({ waveState }: { waveState: WaveState }) => {
  return (
    <group>
      <PerspectiveCamera makeDefault position={[5, 4, 8]} fov={45} />
      <OrbitControls 
        enablePan={false} 
        minDistance={2} 
        maxDistance={20}
        target={[0, 0, 0]}
      />
      
      <color attach="background" args={['#09090b']} />
      
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      
      <group rotation={[0, 0, 0]}>
        <Axes />
        <PolarizationTrace waveState={waveState} />
        <AnimatedWave waveState={waveState} />
      </group>
    </group>
  );
};

const WaveCanvas: React.FC<WaveCanvasProps> = ({ waveState }) => {
  return (
    <div className="w-full h-full bg-zinc-900 rounded-xl overflow-hidden relative cursor-move">
      <div className="absolute top-4 left-4 z-10 pointer-events-none select-none">
        <div className="text-[10px] uppercase text-zinc-500 font-bold tracking-wider mb-1">Visualization</div>
        <div className="text-xs font-mono text-zinc-300 bg-black/50 p-2 rounded border border-zinc-800 backdrop-blur-sm">
          <div><span className="text-red-500">Red: X</span> | <span className="text-emerald-500">Green: Y</span> | <span className="text-blue-500">Blue: Z</span></div>
          <div className="mt-1 text-zinc-400">Drag to rotate • Scroll to zoom</div>
        </div>
      </div>

      <Canvas>
        <SceneContent waveState={waveState} />
      </Canvas>
    </div>
  );
};

export default WaveCanvas;