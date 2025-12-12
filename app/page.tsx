import Section from "@/components/Section";
import GlassCard from "@/components/GlassCard";
import CTAButton from "@/components/CTAButton";

/**
 * Main Home page component
 * Implements Igloo Enterprise shell with hero, features, resources, and footer sections
 */
export default function Home() {
  return (
    <main className="relative">
      {/* Hero Section */}
      <Section id="hero" padding="xl" className="min-h-screen flex items-center justify-center relative overflow-hidden">
        {/* Hero background elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-arctic-blue/20 via-transparent to-teal-500/10" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-400/10 rounded-full blur-3xl animate-pulse delay-1000" />
        
        <div className="relative z-10 text-center max-w-4xl mx-auto">
          {/* Hero Badge */}
          <div className="inline-flex items-center px-4 py-2 rounded-full glass-card mb-8">
            <span className="w-2 h-2 bg-teal-500 rounded-full mr-3 animate-pulse" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Enterprise Grade Application Shell
            </span>
          </div>
          
          {/* Hero Title */}
          <h1 className="text-5xl md:text-7xl font-bold text-slate-900 dark:text-slate-100 mb-6 leading-tight">
            Welcome to{' '}
            <span className="bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">
              Igloo
            </span>
          </h1>
          
          {/* Hero Subtitle */}
          <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-12 max-w-3xl mx-auto leading-relaxed">
            A modern enterprise application shell built with glassmorphism design system, 
            featuring smooth interactions and advanced UI foundations.
          </p>
          
          {/* Hero CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <CTAButton href="#features" size="lg">
              Explore Features
            </CTAButton>
            <CTAButton href="#resources" variant="secondary" size="lg">
              View Resources
            </CTAButton>
          </div>
        </div>
      </Section>

      {/* Features Section */}
      <Section id="features" padding="xl" className="relative">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-slate-100 mb-4">
            Powerful Features
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto">
            Built with modern design patterns and enterprise-grade components
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              title: "Glassmorphism Design",
              description: "Beautiful frosted glass effects with backdrop blur and elegant transparency",
              icon: "✨"
            },
            {
              title: "TypeScript Ready",
              description: "Fully typed components with strict TypeScript support for better development",
              icon: "🔧"
            },
            {
              title: "Responsive Layout",
              description: "Mobile-first responsive design that works seamlessly across all devices",
              icon: "📱"
            },
            {
              title: "Smooth Animations",
              description: "Fluid transitions and micro-interactions that enhance user experience",
              icon: "🌊"
            },
            {
              title: "Enterprise Grade",
              description: "Built for scalability with modular architecture and reusable components",
              icon: "🏗️"
            },
            {
              title: "Dark Mode Ready",
              description: "Automatic dark mode support with carefully crafted color schemes",
              icon: "🌙"
            }
          ].map((feature, index) => (
            <GlassCard key={index} className="h-full">
              <div className="text-center">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-3">
                  {feature.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </GlassCard>
          ))}
        </div>
      </Section>

      {/* Resources Section */}
      <Section id="resources" padding="xl" className="relative">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-slate-100 mb-4">
            Resources & Tools
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto">
            Everything you need to build amazing enterprise applications
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Resource List */}
          <div className="space-y-6">
            {[
              {
                title: "Component Library",
                description: "Pre-built components with consistent styling and behavior",
                items: ["AppShell", "Section", "GlassCard", "CTAButton", "Navbar"]
              },
              {
                title: "Design System",
                description: "Comprehensive design tokens and glassmorphism utilities",
                items: ["Color Palette", "Typography", "Spacing Scale", "Border Radius", "Shadows"]
              },
              {
                title: "Development Tools",
                description: "TypeScript types, ESLint rules, and development best practices",
                items: ["TypeScript Strict Mode", "ESLint Configuration", "Prettier Setup", "Git Hooks"]
              }
            ].map((resource, index) => (
              <GlassCard key={index}>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  {resource.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  {resource.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {resource.items.map((item, itemIndex) => (
                    <span 
                      key={itemIndex}
                      className="px-3 py-1 text-sm bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-full"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </GlassCard>
            ))}
          </div>
          
          {/* Visual Element */}
          <div className="relative">
            <GlassCard className="p-8 text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-teal-500 to-blue-600 rounded-3xl mx-auto mb-6 flex items-center justify-center">
                <span className="text-4xl text-white">🚀</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4">
                Ready to Build?
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                Start building your enterprise application with our comprehensive foundation.
              </p>
              <CTAButton href="#footer" className="w-full">
                Get Started Today
              </CTAButton>
            </GlassCard>
          </div>
        </div>
      </Section>

      {/* Footer Section */}
      <Section id="footer" padding="xl" className="relative">
        <div className="text-center max-w-4xl mx-auto">
          <GlassCard className="p-12">
            <div className="flex items-center justify-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">IG</span>
              </div>
            </div>
            
            <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-4">
              Built with Igloo Enterprise
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
              This application shell provides a solid foundation for building modern, 
              enterprise-grade applications with beautiful glassmorphism design and smooth interactions.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <CTAButton href="#hero" variant="primary">
                Back to Top
              </CTAButton>
              <CTAButton href="#features" variant="ghost">
                Explore Features
              </CTAButton>
            </div>
          </GlassCard>
          
          {/* Footer */}
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-700">
            <p className="text-slate-500 dark:text-slate-400">
              © 2024 Igloo Enterprise. Built with modern web technologies.
            </p>
          </div>
        </div>
      </Section>
    </main>
  );
}
