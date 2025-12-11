'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, Environment } from '@react-three/drei';
import { useTheme } from 'next-themes';
import * as THREE from 'three';

function FloatingShape({ position, color, scale = 1 }: { position: [number, number, number]; color: string; scale?: number }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.2;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <mesh ref={meshRef} position={position} scale={scale}>
        <icosahedronGeometry args={[1, 4]} />
        <MeshDistortMaterial
          color={color}
          distort={0.4}
          speed={2}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
    </Float>
  );
}

function SmallSphere({ position, color }: { position: [number, number, number]; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.3;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[0.15, 16, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
    </mesh>
  );
}

function Scene() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const primaryColor = isDark ? '#818cf8' : '#6366f1';
  const secondaryColor = isDark ? '#a78bfa' : '#8b5cf6';
  const accentColor = isDark ? '#c084fc' : '#a855f7';

  return (
    <>
      <ambientLight intensity={isDark ? 0.3 : 0.5} />
      <directionalLight position={[10, 10, 5]} intensity={isDark ? 0.5 : 1} />
      <pointLight position={[-10, -10, -5]} intensity={0.3} color={primaryColor} />

      <FloatingShape position={[0, 0, 0]} color={primaryColor} scale={1.5} />
      <FloatingShape position={[-3, 1, -2]} color={secondaryColor} scale={0.8} />
      <FloatingShape position={[3, -1, -1]} color={accentColor} scale={0.6} />

      <SmallSphere position={[-2, -1.5, 1]} color={primaryColor} />
      <SmallSphere position={[2, 1.5, 0.5]} color={secondaryColor} />
      <SmallSphere position={[0, 2, -1]} color={accentColor} />
      <SmallSphere position={[-1.5, 0.5, 2]} color={primaryColor} />
      <SmallSphere position={[1.5, -0.5, 1.5]} color={secondaryColor} />

      <Environment preset={isDark ? 'night' : 'city'} />
    </>
  );
}

export function HeroScene() {
  return (
    <div className="hero-canvas-container">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
}

export function HeroFallback() {
  return (
    <div className="hero-fallback w-full h-full" aria-hidden="true" />
  );
}
