import { Suspense, Component, ErrorInfo, ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

// Simple parametric wing component
function WingModel({ sweep = 35, span = 35, chord = 8 }: { sweep?: number; span?: number; chord?: number }) {
  
  return (
    <group>
      <mesh position={[0, 0, 0]} rotation={[0, 0, 0]} castShadow>
        <boxGeometry args={[span / 2, 0.5, chord]} />
        <meshStandardMaterial color="#607d8b" metalness={0.7} roughness={0.3} />
      </mesh>
      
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

function Scene({ componentType = "wing", parameters = {} }: Aircraft3DViewerProps) {
  return (
    <>
      <color attach="background" args={["#0a0f14"]} />
      
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1}
        castShadow
      />
      <pointLight position={[-10, 10, -10]} intensity={0.5} />
      <hemisphereLight args={["#ffffff", "#3d5a80", 0.3]} />
      
      <gridHelper args={[200, 40, "#3d5a80", "#2a3f5f"]} />
      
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
      
      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={20}
        maxDistance={200}
      />
    </>
  );
}

class ErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("3D Viewer Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

export function Aircraft3DViewer({ componentType = "wing", parameters = {} }: Aircraft3DViewerProps) {
  const fallbackUI = (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-background to-muted/20 p-8">
      <Alert className="max-w-md">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>3D Viewer Unavailable</AlertTitle>
        <AlertDescription>
          The 3D viewer could not initialize. This may be due to WebGL not being supported in your environment.
          You can still use the AI parameter extraction feature.
        </AlertDescription>
      </Alert>
    </div>
  );

  return (
    <div className="w-full h-full bg-gradient-to-br from-background to-muted/20">
      <ErrorBoundary fallback={fallbackUI}>
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-muted-foreground">Loading 3D model...</div>
            </div>
          }
        >
          <Canvas
            camera={{ position: [50, 30, 50], fov: 50 }}
            shadows
            gl={{ antialias: true }}
          >
            <Scene componentType={componentType} parameters={parameters} />
          </Canvas>
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
