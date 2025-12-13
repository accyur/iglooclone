"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { useDeviceCapabilities } from "@/components/canvas/hooks/useDeviceCapabilities";
import { 
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Star,
  Quote
} from "lucide-react";
import * as THREE from "three";

// Integration Tiles Data
const integrations = [
  {
    name: "React Three Fiber",
    description: "React renderer for Three.js",
    icon: "🔺",
    category: "3D Graphics",
    stars: "12.3k",
    url: "https://react-three-fiber.com"
  },
  {
    name: "Framer Motion",
    description: "Production-ready motion library",
    icon: "🎭",
    category: "Animation",
    stars: "18.7k",
    url: "https://framer.com/motion"
  },
  {
    name: "GSAP",
    description: "GreenSock Animation Platform",
    icon: "⚡",
    category: "Animation",
    stars: "16.2k",
    url: "https://greensock.com"
  },
  {
    name: "Three.js",
    description: "JavaScript 3D library",
    icon: "🌐",
    category: "3D Graphics",
    stars: "93.1k",
    url: "https://threejs.org"
  },
  {
    name: "WebGL",
    description: "Web Graphics Library",
    icon: "🎨",
    category: "Graphics",
    stars: "N/A",
    url: "https://webgl.org"
  },
  {
    name: "Next.js",
    description: "React framework for production",
    icon: "⚛️",
    category: "Framework",
    stars: "115k",
    url: "https://nextjs.org"
  },
  {
    name: "TypeScript",
    description: "JavaScript with syntax for types",
    icon: "📘",
    category: "Language",
    stars: "93.4k",
    url: "https://typescriptlang.org"
  },
  {
    name: "Tailwind CSS",
    description: "Utility-first CSS framework",
    icon: "🎨",
    category: "Styling",
    stars: "77.2k",
    url: "https://tailwindcss.com"
  }
];

// Testimonial Data
const testimonials = [
  {
    name: "Sarah Chen",
    role: "Senior Developer",
    company: "Tech Innovations Inc.",
    content: "The 3D experiences created with this technology are absolutely mind-blowing. The performance on mobile devices is exceptional.",
    rating: 5,
    avatar: "👩‍💻"
  },
  {
    name: "Marcus Rodriguez",
    role: "CTO",
    company: "Digital Frontiers",
    content: "We've reduced development time by 60% while delivering richer user experiences. The procedural generation capabilities are game-changing.",
    rating: 5,
    avatar: "👨‍💼"
  },
  {
    name: "Emily Johnson",
    role: "UI/UX Designer",
    company: "Creative Labs",
    content: "The smooth animations and particle effects have elevated our design system to a whole new level. Clients are amazed by the results.",
    rating: 5,
    avatar: "🎨"
  },
  {
    name: "David Kim",
    role: "Frontend Engineer",
    company: "Future Web Co.",
    content: "The performance optimizations and accessibility features make this the perfect choice for production applications.",
    rating: 5,
    avatar: "👨‍💻"
  },
  {
    name: "Lisa Thompson",
    role: "Product Manager",
    company: "NextGen Solutions",
    content: "User engagement increased by 200% after implementing these immersive 3D experiences. ROI has been incredible.",
    rating: 5,
    avatar: "📊"
  },
  {
    name: "Alex Zhang",
    role: "Full Stack Developer",
    company: "Startup Ventures",
    content: "The learning curve was smooth and the documentation excellent. Building complex 3D interactions has never been easier.",
    rating: 5,
    avatar: "🚀"
  }
];

// Dense Particle Field for Resources Section
function ResourcesParticleField() {
  const meshRef = useRef<THREE.Points>(null);
  const particlesRef = useRef<THREE.PointsMaterial>(null);
  const { isMobile, prefersReducedMotion } = useDeviceCapabilities();
  
  const particleCount = isMobile ? 200 : 400;
  const [positions, setPositions] = useState<Float32Array>(new Float32Array(0));
  
  // Initialize positions in useEffect to avoid React purity violations
  useEffect(() => {
    const temp = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      temp[i * 3] = (Math.random() - 0.5) * 20;
      temp[i * 3 + 1] = (Math.random() - 0.5) * 20;
      temp[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    setPositions(temp);
  }, [particleCount]);
  
  const [pointerPosition, setPointerPosition] = useState({ x: 0, y: 0 });
  
  useFrame((state, delta) => {
    if (!meshRef.current || !particlesRef.current) return;
    
    // Gentle rotation animation
    meshRef.current.rotation.y += delta * 0.1;
    meshRef.current.rotation.x += delta * 0.05;
    
    // Pointer repulsion effect
    if (!prefersReducedMotion) {
      const positions = meshRef.current.geometry.attributes.position;
      const temp = new THREE.Vector3();
      
      for (let i = 0; i < positions.count; i++) {
        temp.fromBufferAttribute(positions, i);
        
        // Distance from pointer position
        const distance = Math.sqrt(
          Math.pow(temp.x - pointerPosition.x * 0.01, 2) +
          Math.pow(temp.y - pointerPosition.y * 0.01, 2)
        );
        
        if (distance < 2) {
          const repulsion = (2 - distance) / 2;
          temp.add(temp.clone().normalize().multiplyScalar(repulsion * 0.1));
          positions.setXYZ(i, temp.x, temp.y, temp.z);
        }
      }
      
      positions.needsUpdate = true;
    }
  });
  
  return (
    <points
      ref={meshRef}
      onPointerMove={(e) => {
        setPointerPosition({ x: e.point.x, y: e.point.y });
      }}
    >
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        ref={particlesRef}
        size={0.05}
        color="#60a5fa"
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        sizeAttenuation={true}
      />
    </points>
  );
}

// Integration Tile Component
function IntegrationTile({ 
  integration, 
  index, 
  inView 
}: {
  integration: typeof integrations[0];
  index: number;
  inView: boolean;
}) {
  return (
    <motion.a
      href={integration.url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ delay: index * 0.05, duration: 0.5 }}
      className="group p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300 hover:transform hover:scale-105"
      whileHover={{ y: -5 }}
    >
      <div className="flex items-center space-x-4 mb-4">
        <div className="text-3xl">{integration.icon}</div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-white group-hover:text-cyan-400 transition-colors">
            {integration.name}
          </h3>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-400 bg-gray-700/50 px-2 py-1 rounded">
              {integration.category}
            </span>
            {integration.stars !== "N/A" && (
              <div className="flex items-center space-x-1">
                <Star className="w-3 h-3 text-yellow-400 fill-current" />
                <span className="text-xs text-gray-400">{integration.stars}</span>
              </div>
            )}
          </div>
        </div>
        <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-cyan-400 transition-colors" />
      </div>
      <p className="text-sm text-gray-300">{integration.description}</p>
    </motion.a>
  );
}

// Testimonial Card Component
function TestimonialCard({ 
  testimonial, 
  index 
}: {
  testimonial: typeof testimonials[0];
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1, duration: 0.6 }}
      className="flex-shrink-0 w-80 p-6 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-xl border border-white/20 mx-4"
    >
      <Quote className="w-8 h-8 text-cyan-400 mb-4" />
      
      <p className="text-white mb-6 leading-relaxed italic">
        “{testimonial.content}”
      </p>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="text-2xl">{testimonial.avatar}</div>
          <div>
            <h4 className="font-semibold text-white text-sm">{testimonial.name}</h4>
            <p className="text-xs text-gray-400">
              {testimonial.role} @ {testimonial.company}
            </p>
          </div>
        </div>
        <div className="flex space-x-1">
          {[...Array(testimonial.rating)].map((_, i) => (
            <Star key={i} className="w-3 h-3 text-yellow-400 fill-current" />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// Testimonial Marquee Component
function TestimonialMarquee() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const marqueeRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll functionality
  useEffect(() => {
    if (isPaused) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    
    return () => clearInterval(interval);
  }, [isPaused]);
  
  return (
    <div className="relative overflow-hidden">
      {/* Navigation Controls */}
      <div className="absolute top-1/2 -translate-y-1/2 left-4 z-10">
        <button
          onClick={() => setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
          className="w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/20 transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>
      </div>
      
      <div className="absolute top-1/2 -translate-y-1/2 right-4 z-10">
        <button
          onClick={() => setCurrentIndex((prev) => (prev + 1) % testimonials.length)}
          className="w-10 h-10 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/20 transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-white" />
        </button>
      </div>
      
      {/* Marquee Container */}
      <div 
        ref={marqueeRef}
        className="flex space-x-0 py-8"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        style={{
          transform: `translateX(-${currentIndex * 320}px)`,
          transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      >
        {testimonials.concat(testimonials).map((testimonial, index) => (
          <TestimonialCard
            key={index}
            testimonial={testimonial}
            index={index}
          />
        ))}
      </div>
      
      {/* Pagination Dots */}
      <div className="flex justify-center space-x-2 mt-4">
        {testimonials.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`w-2 h-2 rounded-full transition-colors ${
              currentIndex === index ? 'bg-cyan-400' : 'bg-white/30'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

// Main Resources Component
export default function Resources() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  
  const y = useTransform(scrollYProgress, [0, 1], ["30px", "-30px"]);
  const inView = useInView(containerRef, { once: true, amount: 0.1 });
  
  return (
    <section 
      ref={containerRef}
      className="relative py-32 px-6 bg-gradient-to-b from-blue-900/10 via-purple-900/10 to-transparent overflow-hidden"
    >
      {/* Background Particle Field */}
      <div className="absolute inset-0 opacity-30">
        <Canvas camera={{ position: [0, 0, 10], fov: 50 }}>
          <ambientLight intensity={0.3} />
          <ResourcesParticleField />
        </Canvas>
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto">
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
            <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-cyan-400 bg-clip-text text-transparent">
              Resources & Community
            </span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed"
          >
            Join thousands of developers building the future of web experiences 
            with cutting-edge technologies and frameworks.
          </motion.p>
        </motion.div>
        
        {/* Integrations Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mb-20"
        >
          <h3 className="text-2xl font-bold text-white mb-8 text-center">
            Integration Ecosystem
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {integrations.map((integration, index) => (
              <IntegrationTile
                key={index}
                integration={integration}
                index={index}
                inView={inView}
              />
            ))}
          </div>
        </motion.div>
        
        {/* Testimonials Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mb-20"
        >
          <h3 className="text-2xl font-bold text-white mb-8 text-center">
            What Developers Are Saying
          </h3>
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-8">
            <TestimonialMarquee />
          </div>
        </motion.div>
        
        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="text-center"
        >
          <div className="bg-gradient-to-r from-purple-600/20 to-cyan-600/20 backdrop-blur-sm rounded-2xl border border-white/10 p-8">
            <h3 className="text-2xl font-bold text-white mb-4">
              Ready to Build Amazing Experiences?
            </h3>
            <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
              Join our community of developers creating the next generation of 
              web applications with immersive 3D graphics and smooth animations.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105">
                Get Started
              </button>
              <button className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl border border-white/20 transition-colors duration-300">
                View Documentation
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}