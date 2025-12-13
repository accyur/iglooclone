"use client";

import { useRef, useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { 
  X, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX,
  ExternalLink,
  Download
} from "lucide-react";
import * as THREE from "three";

// TypeScript interfaces for modal content
export interface ModalContent {
  title: string;
  description: string;
  videoUrl?: string;
  videoType?: 'mp4' | 'youtube' | 'vimeo';
  caseStudyData?: {
    client: string;
    duration: string;
    tech: string[];
    link?: string;
  };
  additionalInfo?: {
    github?: string;
    demo?: string;
    download?: string;
  };
}

export interface AnalyticsEvents {
  onOpen?: () => void;
  onClose?: () => void;
  onVideoPlay?: () => void;
  onVideoPause?: () => void;
  onVideoComplete?: () => void;
  onExternalLink?: (url: string) => void;
}

interface InteractiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: ModalContent;
  analytics?: AnalyticsEvents;
}

// Chromatic aberration shader for border
const chromaticAberrationVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const chromaticAberrationFragment = `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;
  varying vec2 vUv;
  
  // Simple chromatic aberration effect
  vec3 chromaticAberration(vec2 uv, float intensity) {
    float aberration = intensity * 0.02;
    
    vec2 offsetR = vec2(aberration, 0.0);
    vec2 offsetG = vec2(0.0, 0.0);
    vec2 offsetB = vec2(-aberration, 0.0);
    
    vec3 colorR = texture2D(tDiffuse, uv + offsetR).rgb;
    vec3 colorG = texture2D(tDiffuse, uv + offsetG).rgb;
    vec3 colorB = texture2D(tDiffuse, uv + offsetB).rgb;
    
    return vec3(colorR.r, colorG.g, colorB.b);
  }
  
  void main() {
    vec2 uv = vUv;
    
    // Create animated border pattern
    float border = smoothstep(0.45, 0.5, abs(uv.x - 0.5)) + 
                   smoothstep(0.45, 0.5, abs(uv.y - 0.5));
    
    // Time-based color cycling
    float time = uTime * 0.5;
    vec3 color1 = uColor1 * (0.5 + 0.5 * sin(time));
    vec3 color2 = uColor2 * (0.5 + 0.5 * sin(time + 2.09));
    vec3 color3 = uColor3 * (0.5 + 0.5 * sin(time + 4.18));
    
    // Blend colors for chromatic effect
    vec3 finalColor = mix(color1, color2, border * 0.7);
    finalColor = mix(finalColor, color3, border * 0.3);
    
    // Add subtle animated noise
    float noise = fract(sin(dot(uv * 100.0, vec2(12.9898, 78.233))) * 43758.5453);
    finalColor *= 0.9 + 0.1 * noise;
    
    gl_FragColor = vec4(finalColor, border * 0.8);
  }
`;

// Particle outline geometry
function ParticleOutline({ time, intensity }: { time: number; intensity: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  const particleCount = 128;
  
  const positions = useMemo(() => {
    const temp = new Float32Array(particleCount * 3);
    const radius = 8;
    
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      temp[i * 3] = Math.cos(angle) * radius;
      temp[i * 3 + 1] = Math.sin(angle) * radius;
      temp[i * 3 + 2] = 0;
    }
    
    return temp;
  }, []);
  
  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    
    // Animate particles around the border
    const positions = pointsRef.current.geometry.attributes.position;
    const temp = new THREE.Vector3();
    
    for (let i = 0; i < particleCount; i++) {
      temp.fromBufferAttribute(positions, i);
      const angle = Math.atan2(temp.y, temp.x);
      const distance = Math.sqrt(temp.x * temp.x + temp.y * temp.y);
      
      // Add wobbling effect
      const wobble = Math.sin(time + angle * 4) * 0.5;
      const newDistance = distance + wobble * intensity;
      
      positions.setXYZ(
        i, 
        Math.cos(angle) * newDistance, 
        Math.sin(angle) * newDistance, 
        temp.z
      );
    }
    
    positions.needsUpdate = true;
  });
  
  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.1}
        color="#00ffff"
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        sizeAttenuation={true}
      />
    </points>
  );
}

// Chromatic aberration border component
function ChromaticBorder({ isVisible }: { isVisible: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const time = useRef(0);
  
  useFrame((state, delta) => {
    time.current += delta;
    
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = time.current;
      materialRef.current.uniforms.uIntensity.value = isVisible ? 1.0 : 0.0;
    }
  });
  
  return (
    <mesh ref={meshRef} scale={[12, 8, 1]}>
      <planeGeometry args={[1, 1, 32, 32]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={chromaticAberrationVertex}
        fragmentShader={chromaticAberrationFragment}
        transparent
        uniforms={{
          uTime: { value: 0 },
          uIntensity: { value: 0 },
          uColor1: { value: new THREE.Color("#ff0080") },
          uColor2: { value: new THREE.Color("#00ff80") },
          uColor3: { value: new THREE.Color("#8000ff") }
        }}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

// Video player component with controls
function VideoPlayer({ 
  videoUrl, 
  videoType = 'mp4', 
  onPlay, 
  onPause, 
  onComplete 
}: {
  videoUrl: string;
  videoType?: 'mp4' | 'youtube' | 'vimeo';
  onPlay?: () => void;
  onPause?: () => void;
  onComplete?: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  
  // Lazy loading with intersection observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && videoRef.current) {
            videoRef.current.load();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1 }
    );
    
    const videoElement = videoRef.current;
    if (videoElement) {
      observer.observe(videoElement);
    }
    
    return () => observer.disconnect();
  }, []);
  
  const handlePlay = () => {
    if (videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
      onPlay?.();
    }
  };
  
  const handlePause = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
      onPause?.();
    }
  };
  
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const progress = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(progress);
      
      if (progress >= 95) {
        onComplete?.();
      }
    }
  };
  
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (videoRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const newTime = (clickX / rect.width) * duration;
      videoRef.current.currentTime = newTime;
    }
  };
  
  if (videoType === 'youtube' || videoType === 'vimeo') {
    // Embed YouTube or Vimeo player
    return (
      <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden">
        <iframe
          src={videoUrl}
          className="w-full h-full"
          allowFullScreen
          loading="lazy"
          title="Video player"
        />
      </div>
    );
  }
  
  return (
    <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden group">
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        muted={isMuted}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={() => {
          if (videoRef.current) {
            setDuration(videoRef.current.duration);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          onComplete?.();
        }}
        poster="/api/placeholder/800/450"
      >
        <source src={videoUrl} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      
      {/* Video Controls Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="absolute bottom-0 left-0 right-0 p-4">
          {/* Play/Pause Button */}
          <div className="flex items-center justify-center mb-2">
            <button
              onClick={isPlaying ? handlePause : handlePlay}
              className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 text-white" />
              ) : (
                <Play className="w-6 h-6 text-white ml-1" />
              )}
            </button>
          </div>
          
          {/* Progress Bar */}
          <div 
            className="w-full h-1 bg-white/30 rounded-full cursor-pointer"
            onClick={handleProgressClick}
          >
            <div 
              className="h-full bg-cyan-400 rounded-full transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          
          {/* Control Buttons */}
          <div className="flex items-center justify-between mt-2">
            <button
              onClick={() => {
                setIsMuted(!isMuted);
                if (videoRef.current) {
                  videoRef.current.muted = !isMuted;
                }
              }}
              className="text-white hover:text-cyan-400 transition-colors"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            
            <span className="text-white text-sm">
              {Math.floor((progress / 100) * duration)}s
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Dissolve animation component
function DissolveEffect({ isActive }: { isActive: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, filter: "blur(20px)" }}
      animate={{ 
        opacity: isActive ? 0 : 1, 
        scale: isActive ? 1.2 : 1,
        filter: isActive ? "blur(40px)" : "blur(0px)"
      }}
      exit={{ opacity: 0, scale: 0.8, filter: "blur(20px)" }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className="absolute inset-0 bg-gradient-to-r from-purple-600/20 via-cyan-600/20 to-pink-600/20 rounded-lg"
      style={{
        background: isActive 
          ? 'linear-gradient(45deg, #ff0080, #00ff80, #8000ff, #ffff00, #00ffff, #ff8000)'
          : undefined,
        backgroundSize: isActive ? '400% 400%' : undefined,
        animation: isActive ? 'dissolve 2s ease-in-out infinite' : undefined
      }}
    />
  );
}

// Main Modal Component
export default function InteractiveModal({ 
  isOpen, 
  onClose, 
  content, 
  analytics 
}: InteractiveModalProps) {
  const [isClosing, setIsClosing] = useState(false);
  const [time, setTime] = useState(0);
  const borderRef = useRef<THREE.Mesh>(null);
  
  // Animation timing
  useFrame((state, delta) => {
    setTime(state.clock.elapsedTime);
  });
  
  const handleClose = () => {
    setIsClosing(true);
    analytics?.onClose?.();
    
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 800);
  };
  
  const handleExternalLink = (url: string, _type: string) => {
    analytics?.onExternalLink?.(url);
    window.open(url, '_blank', 'noopener,noreferrer');
  };
  
  const handleEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isOpen) {
      handleClose();
    }
  };

  // Handle escape key
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]); // Remove handleClose from dependency to avoid circular dependency
  
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={handleClose}
          >
            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 50 }}
              animate={{ 
                opacity: 1, 
                scale: isClosing ? 0.9 : 1, 
                y: isClosing ? 50 : 0 
              }}
              exit={{ opacity: 0, scale: 0.9, y: 50 }}
              transition={{ 
                duration: 0.4, 
                ease: "easeOut",
                scale: { duration: 0.8 }
              }}
              className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-gray-900/95 backdrop-blur-md rounded-2xl border border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Chromatic Border */}
              <div className="absolute inset-0 pointer-events-none">
                <Canvas camera={{ position: [0, 0, 10], fov: 50 }}>
                  <ambientLight intensity={0.5} />
                  <ChromaticBorder isVisible={!isClosing} />
                  <ParticleOutline time={time} intensity={isClosing ? 1 : 0.5} />
                </Canvas>
              </div>
              
              {/* Dissolve Effect */}
              <DissolveEffect isActive={isClosing} />
              
              {/* Modal Header */}
              <div className="relative z-10 p-6 border-b border-white/10">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h2 className="text-2xl font-bold text-white mb-2">
                      {content.title}
                    </h2>
                    <p className="text-gray-300 leading-relaxed">
                      {content.description}
                    </p>
                  </div>
                  
                  <button
                    onClick={handleClose}
                    className="ml-4 p-2 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <X className="w-6 h-6 text-white" />
                  </button>
                </div>
              </div>
              
              {/* Video Player */}
              {content.videoUrl && (
                <div className="relative z-10 p-6 border-b border-white/10">
                  <VideoPlayer
                    videoUrl={content.videoUrl}
                    videoType={content.videoType}
                    onPlay={analytics?.onVideoPlay}
                    onPause={analytics?.onVideoPause}
                    onComplete={analytics?.onVideoComplete}
                  />
                </div>
              )}
              
              {/* Case Study Data */}
              {content.caseStudyData && (
                <div className="relative z-10 p-6 border-b border-white/10">
                  <h3 className="text-lg font-semibold text-white mb-4">
                    Project Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-cyan-400 text-sm">Client</span>
                      <p className="text-white">{content.caseStudyData.client}</p>
                    </div>
                    <div>
                      <span className="text-cyan-400 text-sm">Duration</span>
                      <p className="text-white">{content.caseStudyData.duration}</p>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <span className="text-cyan-400 text-sm">Technologies</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {content.caseStudyData.tech.map((tech, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-cyan-500/20 text-cyan-300 rounded-full text-sm border border-cyan-500/30"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              
              {/* External Links */}
              {content.additionalInfo && (
                <div className="relative z-10 p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">
                    Resources
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {content.additionalInfo.github && (
                      <button
                        onClick={() => handleExternalLink(content.additionalInfo!.github!, 'github')}
                        className="flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg border border-white/20 transition-colors"
                      >
                        <span className="text-white">View on GitHub</span>
                        <ExternalLink className="w-4 h-4 text-white" />
                      </button>
                    )}
                    
                    {content.additionalInfo.demo && (
                      <button
                        onClick={() => handleExternalLink(content.additionalInfo!.demo!, 'demo')}
                        className="flex items-center space-x-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg transition-colors"
                      >
                        <span className="text-white">Live Demo</span>
                        <ExternalLink className="w-4 h-4 text-white" />
                      </button>
                    )}
                    
                    {content.additionalInfo.download && (
                      <button
                        onClick={() => handleExternalLink(content.additionalInfo!.download!, 'download')}
                        className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
                      >
                        <span className="text-white">Download</span>
                        <Download className="w-4 h-4 text-white" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// CSS for dissolve animation
const dissolveKeyframes = `
  @keyframes dissolve {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = dissolveKeyframes;
  document.head.appendChild(styleSheet);
}