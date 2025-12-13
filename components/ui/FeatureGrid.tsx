"use client";

import { useRef, useMemo, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { 
  Instance, 
  Instances, 
  OrbitControls,
  Text,
  Float
} from "@react-three/drei";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import * as THREE from "three";
import { useDeviceCapabilities } from "@/components/canvas/hooks/useDeviceCapabilities";

// Simple Perlin noise implementation for ice block displacement
class PerlinNoise {
  private permutation: number[];
  
  constructor(seed = 42) {
    this.permutation = this.generatePermutation(seed);
  }
  
  private generatePermutation(seed: number): number[] {
    const p = [...Array(512).fill(0)];
    const permutation = Array.from({ length: 256 }, (_, i) => i);
    
    // Simple seeded random number generator
    let seedValue = seed;
    const random = () => {
      seedValue = (seedValue * 9301 + 49297) % 233280;
      return seedValue / 233280;
    };
    
    // Shuffle array using Fisher-Yates with seeded randomness
    for (let i = permutation.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [permutation[i], permutation[j]] = [permutation[j], permutation[i]];
    }
    
    // Fill p array
    for (let i = 0; i < 512; i++) {
      p[i] = permutation[i & 255];
    }
    
    return p;
  }
  
  private fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }
  
  private lerp(t: number, a: number, b: number): number {
    return a + t * (b - a);
  }
  
  private grad(hash: number, x: number, y: number, z: number): number {
    const h = hash & 15;
    const u = h < 8 ? x : y;
    const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  }
  
  noise3D(x: number, y: number, z: number): number {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    const Z = Math.floor(z) & 255;
    
    x -= Math.floor(x);
    y -= Math.floor(y);
    z -= Math.floor(z);
    
    const u = this.fade(x);
    const v = this.fade(y);
    const w = this.fade(z);
    
    const A = this.permutation[X] + Y;
    const AA = this.permutation[A] + Z;
    const AB = this.permutation[A + 1] + Z;
    const B = this.permutation[X + 1] + Y;
    const BA = this.permutation[B] + Z;
    const BB = this.permutation[B + 1] + Z;
    
    return this.lerp(w,
      this.lerp(v,
        this.lerp(u, this.grad(this.permutation[AA], x, y, z),
                      this.grad(this.permutation[BA], x - 1, y, z)),
        this.lerp(u, this.grad(this.permutation[AB], x, y - 1, z),
                      this.grad(this.permutation[BB], x - 1, y - 1, z))),
      this.lerp(v,
        this.lerp(u, this.grad(this.permutation[AA + 1], x, y, z - 1),
                      this.grad(this.permutation[BA + 1], x - 1, y, z - 1)),
        this.lerp(u, this.grad(this.permutation[AB + 1], x, y - 1, z - 1),
                      this.grad(this.permutation[BB + 1], x - 1, y - 1, z - 1)))
    );
  }
}

// Ice Block Geometry with Perlin Noise Displacement
function IceBlock({ 
  position, 
  hovered, 
  index,
  caseStudy 
}: { 
  position: [number, number, number];
  hovered: boolean;
  index: number;
  caseStudy: {
    title: string;
    description: string;
    tech: string[];
    link?: string;
  };
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const noise = useMemo(() => new PerlinNoise(42 + index), [index]);
  const [hoveredBlock, setHoveredBlock] = useState(false);
  
  const time = useRef(0);
  
  useFrame((state, delta) => {
    if (!meshRef.current || !materialRef.current) return;
    
    time.current += delta * 0.5;
    
    // Apply Perlin noise to vertex positions
    const positions = meshRef.current.geometry.attributes.position;
    const temp = new THREE.Vector3();
    
    for (let i = 0; i < positions.count; i++) {
      temp.fromBufferAttribute(positions, i);
      
      // Apply noise based on position and time
      const noiseValue = noise.noise3D(
        temp.x * 2 + time.current * 0.1,
        temp.y * 2 + time.current * 0.1,
        temp.z * 2 + time.current * 0.1
      );
      
      // Morph geometry based on hover state
      const morphFactor = hovered || hoveredBlock ? 0.3 : 0.1;
      const displacement = noiseValue * morphFactor;
      
      temp.add(temp.clone().normalize().multiplyScalar(displacement));
      positions.setXYZ(i, temp.x, temp.y, temp.z);
    }
    
    positions.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();
    
    // Update material properties based on interaction
    const targetRoughness = hovered || hoveredBlock ? 0.1 : 0.3;
    const targetMetalness = hovered || hoveredBlock ? 0.2 : 0.05;
    
    materialRef.current.roughness += (targetRoughness - materialRef.current.roughness) * 0.1;
    materialRef.current.metalness += (targetMetalness - materialRef.current.metalness) * 0.1;
    
    // Subtle rotation animation
    meshRef.current.rotation.y += delta * 0.1;
    meshRef.current.rotation.x += delta * 0.05;
  });
  
  return (
    <Float
      speed={1}
      rotationIntensity={0.1}
      floatIntensity={0.2}
    >
      <mesh
        ref={meshRef}
        position={position}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredBlock(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredBlock(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          // Open case study modal here
          console.log("Opening case study:", caseStudy.title);
        }}
      >
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshPhysicalMaterial
          ref={materialRef}
          transparent
          opacity={0.8}
          roughness={0.3}
          metalness={0.05}
          transmission={0.3}
          thickness={0.5}
          color="#e0f2ff"
          envMapIntensity={1}
        />
      </mesh>
    </Float>
  );
}

// Feature Grid 3D Scene
function FeatureGrid3D({ features, hovered }: { 
  features: any[]; 
  hovered: boolean;
}) {
  const { isMobile, prefersReducedMotion } = useDeviceCapabilities();
  
  return (
    <Canvas
      camera={{ position: [0, 0, 15], fov: 50 }}
      className="w-full h-full"
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <directionalLight position={[-10, -10, -5]} intensity={0.5} />
      
      <Instances limit={features.length}>
        {features.map((feature, index) => {
          const gridPos: [number, number, number] = [
            ((index % 3) - 1) * 4,
            (Math.floor(index / 3) - 1) * 4,
            0
          ];
          
          return (
            <IceBlock
              key={index}
              position={gridPos}
              hovered={hovered}
              index={index}
              caseStudy={feature.caseStudy}
            />
          );
        })}
      </Instances>
      
      {!isMobile && !prefersReducedMotion && (
        <OrbitControls 
          enableZoom={false} 
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.5}
        />
      )}
    </Canvas>
  );
}

// Feature Card Component
function FeatureCard({ 
  feature, 
  index, 
  inView 
}: {
  feature: any;
  index: number;
  inView: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ 
        delay: index * 0.1, 
        duration: 0.6, 
        ease: "easeOut" 
      }}
      className="relative group cursor-pointer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* 3D Ice Block Container */}
      <div className="relative w-full h-48 mb-6 rounded-xl overflow-hidden bg-gradient-to-br from-cyan-900/20 to-blue-900/20 backdrop-blur-sm border border-white/10">
        <FeatureGrid3D features={[feature]} hovered={hovered} />
        
        {/* Hover Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: hovered ? 1 : 0 }}
          className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-4"
        >
          <div className="text-white">
            <h3 className="text-lg font-bold mb-1">{feature.title}</h3>
            <p className="text-sm text-gray-300">View case study →</p>
          </div>
        </motion.div>
      </div>
      
      {/* Feature Content */}
      <div className="p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:border-white/20 transition-colors duration-300">
        <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
        <p className="text-gray-300 mb-4 leading-relaxed">{feature.description}</p>
        
        {/* Tech Stack */}
        <div className="flex flex-wrap gap-2">
          {feature.tech.map((tech: string, techIndex: number) => (
            <span
              key={techIndex}
              className="px-3 py-1 bg-cyan-500/20 text-cyan-300 rounded-full text-sm border border-cyan-500/30"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// Main Feature Grid Component
export default function FeatureGrid() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  
  const y = useTransform(scrollYProgress, [0, 1], ["50px", "-50px"]);
  const inView = useInView(containerRef, { once: true, amount: 0.1 });
  
  const features = [
    {
      title: "Procedural Ice Rendering",
      description: "Real-time 3D ice blocks with Perlin noise displacement and physical-based rendering for realistic crystal formations.",
      tech: ["Three.js", "React Three Fiber", "WebGL", "GLSL"],
      caseStudy: {
        title: "Ice Crystal Engine",
        description: "Real-time procedural ice formation system",
        tech: ["WebGL", "GLSL", "Perlin Noise"],
        link: "#"
      }
    },
    {
      title: "Interactive Particle Systems",
      description: "Advanced particle physics with GPU acceleration, featuring dynamic repulsion fields and custom shader effects.",
      tech: ["GSAP", "Three.js", "Custom Shaders", "Performance"],
      caseStudy: {
        title: "Particle Playground",
        description: "Real-time particle simulation framework",
        tech: ["GPU Computing", "Shader Programming"],
        link: "#"
      }
    },
    {
      title: "Advanced Scroll Animations",
      description: "Smooth scroll-triggered animations with performance optimization and mobile-responsive interactions.",
      tech: ["Framer Motion", "GSAP ScrollTrigger", "Intersection Observer"],
      caseStudy: {
        title: "Smooth Scroll Engine",
        description: "Custom scroll animation framework",
        tech: ["Performance", "Accessibility", "Mobile"],
        link: "#"
      }
    },
    {
      title: "Immersive 3D Experiences",
      description: "WebGL-powered 3D environments with dynamic lighting, post-processing effects, and seamless user interactions.",
      tech: ["React Three Fiber", "Postprocessing", "Lighting", "Materials"],
      caseStudy: {
        title: "3D Web Framework",
        description: "Complete 3D web development solution",
        tech: ["WebGL", "3D Graphics", "User Experience"],
        link: "#"
      }
    },
    {
      title: "Responsive Shader Design",
      description: "Custom GLSL shaders optimized for mobile devices with adaptive quality and power management.",
      tech: ["GLSL", "Mobile Optimization", "Shader Programming"],
      caseStudy: {
        title: "Mobile Shader Engine",
        description: "Cross-device shader optimization system",
        tech: ["GLSL ES", "Mobile Performance"],
        link: "#"
      }
    },
    {
      title: "Performance-First Architecture",
      description: "Optimized rendering pipelines with requestAnimationFrame throttling and intelligent component lifecycle management.",
      tech: ["Performance Optimization", "Memory Management", "Caching"],
      caseStudy: {
        title: "Web Performance Suite",
        description: "Complete performance optimization framework",
        tech: ["Performance", "Optimization", "Caching"],
        link: "#"
      }
    }
  ];
  
  return (
    <section 
      ref={containerRef}
      className="relative py-32 px-6 bg-gradient-to-b from-transparent via-blue-900/5 to-transparent"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          style={{ y }}
          className="text-center mb-16"
        >
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-5xl font-bold text-white mb-6"
          >
            <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
              Cutting-Edge Features
            </span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed"
          >
            Experience the future of web development with advanced 3D graphics, 
            procedural generation, and seamless interactions.
          </motion.p>
        </motion.div>
        
        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              feature={feature}
              index={index}
              inView={inView}
            />
          ))}
        </div>
      </div>
    </section>
  );
}