import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Grid, Box, Cone } from "@react-three/drei";
import * as THREE from "three";

// Simple parametric wing component
function WingModel({ sweep = 35, span = 35, chord = 8 }: { sweep?: number; span?: number; chord?: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  return (
    <group>
      {/* Wing body - simplified swept wing shape */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, 0]} castShadow>
        <boxGeometry args={[span / 2, 0.5, chord]} />
        <meshStandardMaterial color="#607d8b" metalness={0.7} roughness={0.3} />
      </mesh>
      
      {/* Wing tip */}
      <mesh position={[span / 4, 0, -chord / 4]} rotation={[0, THREE.MathUtils.degToRad(sweep), 0]} castShadow>
        <boxGeometry args={[span / 2, 0.5, chord * 0.7]} />
        <meshStandardMaterial color="#546e7a" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
}

// Simple fuselage component
function FuselageModel({ length = 40, diameter = 4 }: { length?: number; diameter?: number }) {
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[diameter / 2, diameter / 2, length, 32]} />
        <meshStandardMaterial color="#90a4ae" metalness={0.6} roughness={0.4} />
      </mesh>
      
      {/* Nose cone */}
      <mesh position={[length / 2 + 2, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <coneGeometry args={[diameter / 2, 4, 32]} />
        <meshStandardMaterial color="#78909c" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
}

interface Aircraft3DViewerProps {
  componentType?: "wing" | "fuselage" | "complete";
  parameters?: {
    sweep?: number;
    span?: number;
    chord?: number;
    length?: number;
    diameter?: number;
  };
}

export function Aircraft3DViewer({ componentType = "wing", parameters = {} }: Aircraft3DViewerProps) {
  return (
    <div className="w-full h-full bg-gradient-to-br from-background to-muted/20">
      <Canvas
        camera={{ position: [50, 30, 50], fov: 50 }}
        shadows
        gl={{ antialias: true }}
      >
        <color attach="background" args={["#0a0f14"]} />
        
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={1}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <pointLight position={[-10, 10, -10]} intensity={0.5} />
        
        {/* Grid floor */}
        <Grid
          args={[200, 200]}
          cellSize={5}
          cellThickness={0.5}
          cellColor="#3d5a80"
          sectionSize={25}
          sectionThickness={1}
          sectionColor="#5080b0"
          fadeDistance={150}
          fadeStrength={1}
          followCamera={false}
        />
        
        {/* Aircraft components */}
        {componentType === "wing" && (
          <WingModel
            sweep={parameters.sweep}
            span={parameters.span}
            chord={parameters.chord}
          />
        )}
        
        {componentType === "fuselage" && (
          <FuselageModel
            length={parameters.length}
            diameter={parameters.diameter}
          />
        )}
        
        {componentType === "complete" && (
          <group>
            <FuselageModel />
            <group position={[0, 0, 0]}>
              <WingModel />
            </group>
          </group>
        )}
        
        {/* Controls */}
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          minDistance={20}
          maxDistance={200}
        />
      </Canvas>
    </div>
  );
}
