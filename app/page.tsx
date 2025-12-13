import SceneRoot from "@/components/canvas/SceneRoot";
import Navbar from "@/components/ui/Navbar";
import Hero from "@/components/ui/Hero";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 font-sans">
      {/* Background Starfield */}
      <SceneRoot className="z-0" />
      
      {/* Navigation */}
      <Navbar />
      
      {/* Hero Section */}
      <Hero />
      
      {/* Content Sections for Navigation */}
      <section id="about" className="relative z-10 min-h-screen bg-white/10 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-32">
          <h2 className="text-4xl font-bold text-white mb-8">About</h2>
          <p className="text-lg text-gray-300 leading-relaxed">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod 
            tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, 
            quis nostrud exercitation ullamco laboris.
          </p>
        </div>
      </section>
      
      <section id="projects" className="relative z-10 min-h-screen bg-black/20 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-32">
          <h2 className="text-4xl font-bold text-white mb-8">Projects</h2>
          <p className="text-lg text-gray-300 leading-relaxed">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod 
            tempor incididunt ut labore et dolore magna aliqua.
          </p>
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
    </div>
  );
}
