"use client";

import { useState } from "react";
import SceneRoot from "@/components/canvas/SceneRoot";
import Navbar from "@/components/ui/Navbar";
import Hero from "@/components/ui/Hero";
import FeatureGrid from "@/components/ui/FeatureGrid";
import Resources from "@/components/ui/Resources";
import Footer from "@/components/ui/Footer";
import InteractiveModal, { type ModalContent } from "@/components/ui/InteractiveModal";

export default function Home() {
  const [modalContent, setModalContent] = useState<ModalContent | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = (content: ModalContent) => {
    setModalContent(content);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setModalContent(null), 300); // Delay clearing content for exit animation
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 font-sans">
      {/* Background Starfield */}
      <SceneRoot className="z-0" />
      
      {/* Navigation */}
      <Navbar />
      
      {/* Hero Section */}
      <Hero />
      
      {/* Features Section */}
      <FeatureGrid />
      
      {/* Resources Section */}
      <Resources />
      
      {/* About Section - Updated with modal integration */}
      <section id="about" className="relative z-10 min-h-screen bg-white/10 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-32">
          <h2 className="text-4xl font-bold text-white mb-8">About</h2>
          <p className="text-lg text-gray-300 leading-relaxed mb-8">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod 
            tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, 
            quis nostrud exercitation ullamco laboris.
          </p>
          <button 
            onClick={() => openModal({
              title: "About Project",
              description: "Learn more about the development process and technologies used in this project.",
              videoUrl: "https://example.com/demo.mp4",
              videoType: "mp4",
              caseStudyData: {
                client: "Personal Portfolio",
                duration: "3 months",
                tech: ["React", "Three.js", "Framer Motion", "TypeScript"],
                link: "#"
              },
              additionalInfo: {
                github: "https://github.com/example/project",
                demo: "https://example.com/demo",
                download: "https://example.com/download"
              }
            })}
            className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-700 hover:to-blue-800 text-white font-semibold rounded-lg transition-all duration-300 transform hover:scale-105"
          >
            View Case Study
          </button>
        </div>
      </section>
      
      <section id="projects" className="relative z-10 min-h-screen bg-black/20 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-32">
          <h2 className="text-4xl font-bold text-white mb-8">Projects</h2>
          <p className="text-lg text-gray-300 leading-relaxed mb-8">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod 
            tempor incididunt ut labore et dolore magna aliqua.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button 
              onClick={() => openModal({
                title: "Interactive 3D Portfolio",
                description: "A cutting-edge portfolio website featuring 3D graphics, particle systems, and smooth animations.",
                videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
                videoType: "youtube",
                caseStudyData: {
                  client: "Personal Project",
                  duration: "2 months",
                  tech: ["React Three Fiber", "WebGL", "GSAP", "Framer Motion"],
                  link: "#"
                }
              })}
              className="p-6 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl border border-white/20 transition-colors text-left"
            >
              <h3 className="text-xl font-bold text-white mb-2">3D Portfolio Website</h3>
              <p className="text-gray-300">Interactive 3D experience with WebGL</p>
            </button>
            <button 
              onClick={() => openModal({
                title: "E-commerce Platform",
                description: "Modern e-commerce solution with advanced animations and performance optimizations.",
                videoType: "mp4",
                caseStudyData: {
                  client: "Tech Startup",
                  duration: "4 months",
                  tech: ["Next.js", "Stripe", "PostgreSQL", "Three.js"],
                  link: "#"
                }
              })}
              className="p-6 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl border border-white/20 transition-colors text-left"
            >
              <h3 className="text-xl font-bold text-white mb-2">E-commerce Platform</h3>
              <p className="text-gray-300">Full-stack commerce with 3D product views</p>
            </button>
          </div>
        </div>
      </section>
      
      <section id="experience" className="relative z-10 min-h-screen bg-white/10 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-32">
          <h2 className="text-4xl font-bold text-white mb-8">Experience</h2>
          <p className="text-lg text-gray-300 leading-relaxed">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod 
            tempor incididunt ut labore et dolore magna aliqua.
          </p>
        </div>
      </section>
      
      <section id="contact" className="relative z-10 min-h-screen bg-black/20 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-32">
          <h2 className="text-4xl font-bold text-white mb-8">Contact</h2>
          <p className="text-lg text-gray-300 leading-relaxed">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod 
            tempor incididunt ut labore et dolore magna aliqua.
          </p>
        </div>
      </section>
      
      {/* Footer */}
      <Footer />
      
      {/* Interactive Modal */}
      {modalContent && (
        <InteractiveModal
          isOpen={isModalOpen}
          onClose={closeModal}
          content={modalContent}
          analytics={{
            onOpen: () => console.log("Modal opened"),
            onClose: () => console.log("Modal closed"),
            onVideoPlay: () => console.log("Video started playing"),
            onVideoPause: () => console.log("Video paused"),
            onVideoComplete: () => console.log("Video completed"),
            onExternalLink: (url: string) => console.log("External link clicked:", url)
          }}
        />
      )}
    </div>
  );
}
