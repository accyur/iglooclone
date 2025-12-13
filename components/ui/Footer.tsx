"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { 
  Github, 
  Twitter, 
  Linkedin, 
  Mail, 
  MapPin, 
  Phone,
  Send,
  ArrowUp,
  Heart,
  Coffee,
  ExternalLink
} from "lucide-react";
import * as THREE from "three";
import { useDeviceCapabilities } from "@/components/canvas/hooks/useDeviceCapabilities";

// Footer particle system
function FooterParticles() {
  const meshRef = useRef<THREE.Points>(null);
  const particlesRef = useRef<THREE.PointsMaterial>(null);
  const { isMobile, prefersReducedMotion } = useDeviceCapabilities();
  
  const particleCount = isMobile ? 50 : 100;
  const [positions, setPositions] = useState<Float32Array>(new Float32Array(0));
  
  // Initialize positions in useMemo and set in useEffect to avoid purity violations
  useEffect(() => {
    const temp = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      temp[i * 3] = (Math.random() - 0.5) * 30;
      temp[i * 3 + 1] = (Math.random() - 0.5) * 10;
      temp[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    setPositions(temp);
  }, [particleCount]);
  
  useFrame((state, delta) => {
    if (!meshRef.current || !particlesRef.current || prefersReducedMotion) return;
    
    // Gentle floating animation
    meshRef.current.rotation.y += delta * 0.1;
    meshRef.current.rotation.x += delta * 0.05;
    
    // Particle twinkling effect
    const material = particlesRef.current;
    material.opacity = 0.3 + Math.sin(state.clock.elapsedTime * 2) * 0.2;
  });
  
  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        ref={particlesRef}
        size={0.03}
        color="#60a5fa"
        transparent
        opacity={0.4}
        blending={THREE.AdditiveBlending}
        sizeAttenuation={true}
      />
    </points>
  );
}

// Social Icon Component
function SocialIcon({ 
  href, 
  icon: Icon, 
  label, 
  delay = 0,
  color = "text-white" 
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  delay?: number;
  color?: string;
}) {
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.3, ease: "easeOut" }}
      className="group p-3 bg-white/10 hover:bg-white/20 rounded-full border border-white/20 hover:border-white/30 transition-all duration-300 backdrop-blur-sm"
      whileHover={{ scale: 1.1, y: -2 }}
      whileTap={{ scale: 0.95 }}
      aria-label={label}
    >
      <Icon className={`w-5 h-5 ${color} group-hover:text-cyan-400 transition-colors`} />
    </motion.a>
  );
}

// Contact Form Component
function ContactForm({ inView }: { inView: boolean }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      setSubmitStatus('success');
      setFormData({ name: '', email: '', message: '' });
    } catch (error) {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSubmitStatus('idle'), 3000);
    }
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };
  
  return (
    <motion.form
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: 0.2 }}
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Your Name"
            required
            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-colors backdrop-blur-sm"
          />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Your Email"
            required
            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-colors backdrop-blur-sm"
          />
        </motion.div>
      </div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        <textarea
          name="message"
          value={formData.message}
          onChange={handleChange}
          placeholder="Your Message"
          rows={4}
          required
          className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-none transition-colors resize-none backdrop-blur-sm"
        />
      </motion.div>
      
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, delay: 0.6 }}
        type="submit"
        disabled={isSubmitting || submitStatus === 'success'}
        className="w-full px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-700 hover:to-blue-800 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 flex items-center justify-center space-x-2"
      >
        {isSubmitting ? (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
          />
        ) : submitStatus === 'success' ? (
          <>
            <span>Message Sent!</span>
            <Send className="w-4 h-4" />
          </>
        ) : (
          <>
            <span>Send Message</span>
            <Send className="w-4 h-4" />
          </>
        )}
      </motion.button>
      
      {submitStatus === 'error' && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-red-400 text-sm text-center"
        >
          Something went wrong. Please try again.
        </motion.p>
      )}
    </motion.form>
  );
}

// Quick Contact Card
function QuickContactCard({ 
  icon: Icon, 
  label, 
  value, 
  href, 
  delay = 0 
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  href?: string;
  delay?: number;
}) {
  const content = (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.4 }}
      className="flex items-center space-x-3 p-4 bg-white/5 backdrop-blur-sm rounded-lg border border-white/10 hover:border-white/20 transition-colors"
      whileHover={{ y: -2, scale: 1.02 }}
    >
      <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
        <p className="text-white font-medium truncate">{value}</p>
      </div>
    </motion.div>
  );
  
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }
  
  return content;
}

// Scroll to Top Button
function ScrollToTopButton() {
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      setIsVisible(scrolled > 500);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0 }}
      animate={{ 
        opacity: isVisible ? 1 : 0, 
        scale: isVisible ? 1 : 0,
        y: isVisible ? 0 : 20
      }}
      transition={{ duration: 0.3 }}
      onClick={scrollToTop}
      className="fixed bottom-8 right-8 w-12 h-12 bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-700 hover:to-blue-800 text-white rounded-full flex items-center justify-center shadow-lg z-40 transition-all duration-300 transform hover:scale-110"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.9 }}
      aria-label="Scroll to top"
    >
      <ArrowUp className="w-5 h-5" />
    </motion.button>
  );
}

// Main Footer Component
export default function Footer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  
  const y = useTransform(scrollYProgress, [0, 1], ["20px", "-20px"]);
  const inView = useInView(containerRef, { once: true, amount: 0.1 });
  
  const currentYear = new Date().getFullYear();
  
  return (
    <>
      <footer 
        ref={containerRef}
        className="relative bg-gradient-to-b from-transparent to-black/20 overflow-hidden"
      >
        {/* Background Particles */}
        <div className="absolute inset-0 opacity-20">
          <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
            <ambientLight intensity={0.3} />
            <FooterParticles />
          </Canvas>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20">
          <motion.div
            style={{ y }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16"
          >
            {/* Contact Information */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                <span className="bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
                  Let's Work Together
                </span>
              </h2>
              <p className="text-lg text-gray-300 mb-8 leading-relaxed">
                Ready to create something amazing? I'm here to help bring your 
                vision to life with cutting-edge web technologies and innovative solutions.
              </p>
              
              {/* Quick Contact Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <QuickContactCard
                  icon={Mail}
                  label="Email"
                  value="hello@example.com"
                  href="mailto:hello@example.com"
                  delay={0.2}
                />
                <QuickContactCard
                  icon={Phone}
                  label="Phone"
                  value="+1 (555) 123-4567"
                  href="tel:+15551234567"
                  delay={0.3}
                />
                <QuickContactCard
                  icon={MapPin}
                  label="Location"
                  value="San Francisco, CA"
                  delay={0.4}
                />
                <QuickContactCard
                  icon={Coffee}
                  label="Status"
                  value="Available for projects"
                  delay={0.5}
                />
              </div>
              
              {/* Social Links */}
              <div className="flex space-x-4">
                <SocialIcon
                  href="https://github.com"
                  icon={Github}
                  label="GitHub"
                  delay={0.6}
                />
                <SocialIcon
                  href="https://twitter.com"
                  icon={Twitter}
                  label="Twitter"
                  delay={0.7}
                  color="text-blue-400"
                />
                <SocialIcon
                  href="https://linkedin.com"
                  icon={Linkedin}
                  label="LinkedIn"
                  delay={0.8}
                  color="text-blue-600"
                />
                <SocialIcon
                  href="mailto:hello@example.com"
                  icon={Mail}
                  label="Email"
                  delay={0.9}
                  color="text-red-400"
                />
              </div>
            </motion.div>
            
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="lg:pl-8"
            >
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-8">
                <h3 className="text-2xl font-bold text-white mb-6">
                  Send a Message
                </h3>
                <ContactForm inView={inView} />
              </div>
            </motion.div>
          </motion.div>
          
          {/* Divider */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={inView ? { opacity: 1, scaleX: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent mb-8"
          />
          
          {/* Footer Bottom */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0"
          >
            <div className="flex items-center space-x-4">
              <p className="text-gray-400 text-sm">
                © {currentYear} Crafting Digital Experiences. All rights reserved.
              </p>
            </div>
            
            <div className="flex items-center space-x-6">
              <a
                href="/privacy"
                className="text-gray-400 hover:text-white text-sm transition-colors"
              >
                Privacy Policy
              </a>
              <a
                href="/terms"
                className="text-gray-400 hover:text-white text-sm transition-colors"
              >
                Terms of Service
              </a>
              <a
                href="https://vercel.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-1 text-gray-400 hover:text-white text-sm transition-colors"
              >
                <span>Powered by</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </motion.div>
          
          {/* Made with Love */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="flex items-center justify-center mt-8 pt-8 border-t border-white/10"
          >
            <p className="text-gray-500 text-sm flex items-center space-x-1">
              <span>Made with</span>
              <motion.span
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <Heart className="w-4 h-4 text-red-500 fill-current" />
              </motion.span>
              <span>using React, Three.js & Framer Motion</span>
            </p>
          </motion.div>
        </div>
      </footer>
      
      {/* Scroll to Top Button */}
      <ScrollToTopButton />
    </>
  );
}