import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { 
  Sun, 
  Moon, 
  Sparkles, 
  Compass, 
  Layers, 
  Eye, 
  X, 
  ArrowRight, 
  Send, 
  Volume2, 
  VolumeX,
  Maximize2,
  Minimize2,
  Workflow,
  MousePointerClick,
  Info
} from "lucide-react";
import IntroAnimation from "./components/ui/scroll-morph-hero";
import { WordHeroPage } from "./components/ui/scroll-hero-section";
import AdminPanel from "./components/AdminPanel";
import { 
  fetchWorkVideos, 
  fetchGalleryImages, 
  getSupabaseStatus,
  WorkVideo,
  GalleryImage 
} from "./lib/supabase";


// --- Project Types ---
interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  client: string;
  year: string;
  mainImage: string;
  cutoutImage: string;
  color: string;
  maximalistAccent: string;
  details: string[];
}

// --- Sample high-quality cutout projects ---
const PROJECTS: Project[] = [
  {
    id: "01",
    title: "Ethereal Monoliths",
    category: "Architecture & Space",
    description: "A digital sanctuary exploring weight, shadow, and minimalist geometry in brutalist concrete volumes.",
    client: "Studio Aether",
    year: "2026",
    mainImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
    cutoutImage: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&q=80", // sleek chair on minimalist floor
    color: "#fafafa",
    maximalistAccent: "bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400",
    details: [
      "Procedural light mapping for 24-hour cycle rendering.",
      "Pure geometric forms that float with low-gravity simulation.",
      "Interactive 3D spatial soundscapes using web-audio."
    ]
  },
  {
    id: "02",
    title: "Cybernetic Botany",
    category: "Biomorphic Art",
    description: "Hybrid physical-digital flora that grows procedurally from interactive, sound-reactive metal frames.",
    client: "Metropolitan Museum",
    year: "2026",
    mainImage: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80",
    cutoutImage: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=600&q=80", // plants close-up cutout style
    color: "#0a0a0a",
    maximalistAccent: "bg-gradient-to-r from-purple-600 via-pink-600 to-red-500",
    details: [
      "Algorithmic plant growth using L-systems synchronized to real-time micro-beats.",
      "Translucent leaf shaders mirroring cellular fluid dynamics.",
      "Exhibited in Tokyo, London, and San Francisco digital gardens."
    ]
  },
  {
    id: "03",
    title: "Vaporwave Editorial",
    category: "Fashion & Identity",
    description: "High-contrast editorial layouts marrying neon typographic brutality with retro-digital portrait grids.",
    client: "NEO Magazine",
    year: "2025",
    mainImage: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80",
    cutoutImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&q=80", // portrait fashion cutout
    color: "#ff007f",
    maximalistAccent: "bg-gradient-to-r from-blue-500 via-violet-500 to-fuchsia-500",
    details: [
      "Custom responsive variable fonts responding to mouse speed.",
      "Layered layout combining physical collage techniques with WebGL noise grids.",
      "Physical and web-immersive launch with custom vinyl design."
    ]
  },
  {
    id: "04",
    title: "Kinetic Typotheque",
    category: "Web Engineering",
    description: "A playground of experimental, physics-based typesetting canvases that scatter on hover and reform on drag.",
    client: "Vite Foundation",
    year: "2026",
    mainImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80",
    cutoutImage: "https://images.unsplash.com/photo-1544256718-3bcf237f3974?w=600&q=80", // computer interface elements
    color: "#00f2fe",
    maximalistAccent: "bg-gradient-to-r from-amber-400 via-orange-500 to-red-600",
    details: [
      "Matter.js integration with canvas typography bounds.",
      "Zero-latency drag-and-morph spring calculations.",
      "Custom system telemetry layout demonstrating real-time browser performance."
    ]
  }
];

const MARQUEE_VIDEOS = [
  {
    id: "mv1",
    title: "Interface Synthesis",
    category: "Interaction",
    client: "Neural Labs",
    year: "2026",
    url: "https://assets.mixkit.co/videos/preview/mixkit-electronic-circuit-board-with-glowing-signals-44222-large.mp4"
  },
  {
    id: "mv2",
    title: "Spectral Laser Geometry",
    category: "Generative Art",
    client: "Prism Corp",
    year: "2026",
    url: "https://assets.mixkit.co/videos/preview/mixkit-abstract-laser-lights-background-32212-large.mp4"
  },
  {
    id: "mv3",
    title: "Volumetric Fluid Dynamics",
    category: "Atmosphere",
    client: "Hydro Studio",
    year: "2025",
    url: "https://assets.mixkit.co/videos/preview/mixkit-under-water-light-beams-40192-large.mp4"
  },
  {
    id: "mv4",
    title: "Kinetic Shorelines",
    category: "Physics Engine",
    client: "Aero Dynamics",
    year: "2026",
    url: "https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-ocean-near-a-cliff-43033-large.mp4"
  }
];

export default function App() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [designStyle, setDesignStyle] = useState<"minimal" | "maximal">("minimal");
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  // Routing & Dynamic Supabase State
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [workVideos, setWorkVideos] = useState<WorkVideo[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [isLoadingDynamicData, setIsLoadingDynamicData] = useState(true);
  const [galleryFilter, setGalleryFilter] = useState<string>("all");

  
  // Contact form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Apply dark/light theme classes to document element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  // Dynamic database loading engine
  useEffect(() => {
    async function loadData() {
      try {
        const v = await fetchWorkVideos();
        const g = await fetchGalleryImages();
        setWorkVideos(v);
        setGalleryImages(g);
      } catch (e) {
        console.error("Error loading dynamic data", e);
      } finally {
        setIsLoadingDynamicData(false);
      }
    }
    if (currentPath === "/") {
      loadData();
    }
  }, [currentPath]);

  // Routing engine for browser history and hash navigation
  useEffect(() => {
    // Monitor browser state
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener("popstate", handleLocationChange);

    // Watch hash for seamless preview iframe compatibility
    const handleHashChange = () => {
      if (window.location.hash === "#admin") {
        setCurrentPath("/admin");
      } else if (window.location.hash === "") {
        setCurrentPath(window.location.pathname);
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    
    if (window.location.hash === "#admin" || window.location.pathname === "/admin") {
      setCurrentPath("/admin");
    }

    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  // Handle active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const height = window.innerHeight;
      
      if (scrollY < height * 0.8) {
        setActiveSection("hero");
      } else if (scrollY < height * 1.8) {
        setActiveSection("services");
      } else if (scrollY < height * 2.8) {
        setActiveSection("showcase");
      } else if (scrollY < height * 3.8) {
        setActiveSection("work");
      } else {
        setActiveSection("contact");
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) return;
    
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitSuccess(true);
      setTimeout(() => {
        setSubmitSuccess(false);
        setContactName("");
        setContactEmail("");
        setContactMessage("");
      }, 4000);
    }, 1500);
  };

  if (currentPath === "/admin") {
    return (
      <AdminPanel
        theme={theme}
        setTheme={setTheme}
        onBack={() => {
          window.location.hash = "";
          setCurrentPath("/");
        }}
      />
    );
  }

  return (
    <div className={`min-h-screen ${theme === "dark" ? "dark bg-[#050505] text-gray-100" : "bg-[#f5f5f7] text-gray-900"} font-sans overflow-x-hidden relative transition-colors duration-500`}>
      
      {/* Background Maximalist Typography & Subtle Grid Overlay (Frosted Glass theme) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
        <div className="absolute inset-0 frosted-grid-bg opacity-70" />
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-[12rem] md:text-[24rem] font-black text-black/[0.015] dark:text-white/[0.02] tracking-tighter uppercase leading-none select-none font-display">
            Studio
          </h1>
        </div>
      </div>

      {/* Decorative Aura Background (only fully vivid in maximalist style) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div 
          className="absolute top-[20%] left-[10%] w-[35vw] h-[35vw] rounded-full mix-blend-screen transition-all duration-1000"
          style={{
            background: designStyle === "maximal" ? "radial-gradient(circle, rgba(59,130,246,0.18) 0%, rgba(0,0,0,0) 70%)" : "radial-gradient(circle, rgba(0,0,0,0.01) 0%, rgba(0,0,0,0) 70%)",
            filter: "blur(40px)"
          }}
        />
        <div 
          className="absolute top-[60%] right-[5%] w-[45vw] h-[45vw] rounded-full mix-blend-screen transition-all duration-1000"
          style={{
            background: designStyle === "maximal" ? "radial-gradient(circle, rgba(96,165,250,0.15) 0%, rgba(0,0,0,0) 70%)" : "radial-gradient(circle, rgba(0,0,0,0.01) 0%, rgba(0,0,0,0) 70%)",
            filter: "blur(60px)"
          }}
        />
      </div>

      {/* --- Liquid Glass Navigation Bar (21st Dev style) --- */}
      <div className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4">
        <div id="liquid-navbar" className="liquid-glass rounded-full px-4 md:px-6 py-2 flex items-center justify-between gap-6 max-w-5xl w-full">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-cyan to-brand-magenta flex items-center justify-center text-white font-bold text-sm tracking-tighter">
              Æ
            </div>
            <span className="font-display font-black text-sm tracking-widest hidden sm:inline uppercase">
              REW Studio
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1">
            {[
              { id: "hero", label: "Hero" },
              { id: "services", label: "Services" },
              { id: "work", label: "Work" },
              { id: "contact", label: "Contact" },
              { id: "admin", label: "Console" }
            ].map((section) => {
              const isActive = section.id === "admin" ? currentPath === "/admin" : (activeSection === section.id && currentPath !== "/admin");
              return (
                <button
                  key={section.id}
                  id={`nav-${section.id}`}
                  onClick={() => {
                    if (section.id === "admin") {
                      window.location.hash = "admin";
                      setCurrentPath("/admin");
                    } else {
                      window.location.hash = "";
                      setCurrentPath("/");
                      setTimeout(() => {
                        const el = document.getElementById(section.id);
                        if (el) el.scrollIntoView({ behavior: "smooth" });
                      }, 100);
                    }
                  }}
                  className={`relative px-3 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase transition-colors duration-300 ${
                    isActive ? "text-white dark:text-black z-10" : "text-gray-500 hover:text-gray-900 dark:hover:text-gray-100"
                  }`}
                >
                  {section.label}
                  {isActive && (
                    <motion.div
                      layoutId="active-nav-pill"
                      className="absolute inset-0 bg-gray-900 dark:bg-white rounded-full -z-10"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Style Controls (Theme & Style Switchers) */}
          <div className="flex items-center gap-3">
            {/* Dark Mode Switcher */}
            <button
              id="theme-toggle"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-full hover:bg-gray-200/50 dark:hover:bg-gray-800/50 transition-colors text-gray-500 dark:text-gray-400"
              aria-label="Toggle Theme"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400 hover:rotate-90 transition-transform duration-500" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-900" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* --- Section 1: Scroll Morph Hero Section --- */}
      <section id="hero" className="w-screen h-screen relative">
        <IntroAnimation />
        
        {/* Scroll Indicator Guide */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 pointer-events-none z-10">
          <span className="text-[9px] uppercase tracking-[0.4em] text-gray-400 font-bold">
            Scroll Down to Morph
          </span>
          <motion.div 
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            className="w-1 h-3 rounded-full bg-gray-400 dark:bg-gray-600"
          />
        </div>
      </section>

      {/* --- Section 2: Word-Hero Sticky Section (Our capabilities / services) --- */}
      <section id="services" className="w-full relative z-10 border-b border-gray-200/10 dark:border-gray-800/10">
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-brand-magenta animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-gray-400">Our core capabilities</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-light text-center text-gray-900 dark:text-gray-100">
            Engineered to Deliver
          </h2>
        </div>

        <WordHeroPage 
          items={[
            "innovate.", 
            "design.", 
            "prototype.", 
            "build.", 
            "engineer.", 
            "disrupt.", 
            "elevate.", 
            "scale."
          ]}
          showFooter={false}
          theme={theme}
          animate={true}
          hue={210}
          startVh={50}
          spaceVh={40}
        />
      </section>

      {/* --- Section 3: Bento Grid Brand Identity Systems Showcase --- */}
      <section id="showcase" className="w-full min-h-screen py-24 px-6 relative z-10 flex flex-col justify-center border-t border-b border-gray-200/10 dark:border-gray-800/10">
        <div className="max-w-7xl mx-auto w-full">
          
          {/* Header */}
          <div className="mb-16">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-brand-magenta" />
              <span className="text-xs font-mono uppercase tracking-[0.25em] text-gray-500">System Integration</span>
            </div>
            <div className="max-w-3xl">
              <h2 className="text-4xl md:text-6xl font-light font-display tracking-tight text-gray-900 dark:text-gray-100">
                Brand Identity <br />
                <span className="font-semibold text-gray-500">Bento Systems.</span>
              </h2>
              <p className="mt-6 text-gray-600 dark:text-gray-400 leading-relaxed font-light text-base md:text-lg">
                Explore an interactive grid detailing core visual frameworks, color specifications, architectural geometry, and typesetting specimens.
              </p>
            </div>
          </div>

          {/* Interactive Bento Grid with Rounded Corners */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[220px]">
            {/* Box 1: Core Mark Generator (Large 2x2 style span) */}
            <div className="md:col-span-2 md:row-span-2 rounded-3xl p-8 bg-white dark:bg-neutral-900 border border-gray-200/50 dark:border-neutral-800/80 shadow-md flex flex-col justify-between group overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/20 to-indigo-50/20 dark:from-[#3b82f6]/5 dark:to-[#60a5fa]/5 opacity-60 pointer-events-none" />
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-blue-500 bg-blue-500/10 px-2 py-1 rounded-md">Core Asset v1.2</span>
                  <span className="text-[10px] font-mono text-gray-400">interactive state</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-display font-semibold text-gray-900 dark:text-gray-100 tracking-tight">
                  The Aura® Brandmark
                </h3>
                <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-sm font-light">
                  Our signature adaptive logomark. Toggle render state to explore responsive dynamic behaviors.
                </p>
              </div>

              {/* Central Interactive Animation */}
              <div className="my-auto flex items-center justify-center relative h-36">
                <div className="absolute w-32 h-32 rounded-full border border-dashed border-gray-200 dark:border-neutral-800 animate-spin-slow" />
                <motion.div
                  animate={{
                    scale: [1, 1.1, 0.95, 1],
                    rotate: [0, 90, 180, 360]
                  }}
                  transition={{
                    duration: 12,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-brand-cyan to-brand-magenta flex items-center justify-center shadow-xl shadow-blue-500/15 relative z-10"
                >
                  <Sparkles className="w-8 h-8 text-white" />
                </motion.div>
                
                {/* Visual grid indicators */}
                <div className="absolute bottom-0 left-0 right-0 flex justify-between px-12 text-[9px] font-mono text-gray-400/60">
                  <span>SCALE: adaptive</span>
                  <span>RATIO: 1:1.618</span>
                </div>
              </div>

              <div className="relative z-10 flex gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
                <span className="text-xs font-mono text-gray-400">Dynamic system actively rendering</span>
              </div>
            </div>

            {/* Box 2: Typography Scale (1x2 style span) */}
            <div className="md:col-span-1 md:row-span-2 rounded-3xl p-8 bg-neutral-50 dark:bg-neutral-900/40 border border-gray-200/50 dark:border-neutral-800/50 flex flex-col justify-between overflow-hidden relative group">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 block mb-2">Typography Scale</span>
                <h3 className="text-xl font-display font-medium text-gray-900 dark:text-gray-100">Urbanist Specimen</h3>
              </div>

              {/* Dynamic Font Sizes Stack */}
              <div className="space-y-4 my-6">
                <div className="border-b border-gray-200/20 pb-2">
                  <span className="text-[10px] font-mono text-gray-400 block mb-1">Display H1 - Extra Bold</span>
                  <span className="text-3xl font-black text-gray-900 dark:text-white leading-none tracking-tight">Abcd</span>
                </div>
                <div className="border-b border-gray-200/20 pb-2">
                  <span className="text-[10px] font-mono text-gray-400 block mb-1">Sub-Header - Medium</span>
                  <span className="text-xl font-medium text-gray-800 dark:text-neutral-200 leading-none">Creative Fluidity</span>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-gray-400 block mb-1">Body - Regular</span>
                  <span className="text-xs text-gray-500 dark:text-neutral-400 leading-relaxed block">
                    Precision layouts paired with fluid variable weights.
                  </span>
                </div>
              </div>

              <div className="text-[10px] font-mono text-gray-400 pt-2 border-t border-gray-200/10">
                W-RANGES: [100 - 900]
              </div>
            </div>

            {/* Box 3: Palette Chips (1x1 style span) */}
            <div className="rounded-3xl p-6 bg-white dark:bg-neutral-900 border border-gray-200/50 dark:border-neutral-800/80 flex flex-col justify-between shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 block">Colors</span>
                  <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mt-0.5">Primary Mechanics</h4>
                </div>
                <span className="text-[9px] font-mono text-blue-500 bg-blue-500/5 px-1.5 py-0.5 rounded">RGB/HEX</span>
              </div>

              <div className="grid grid-cols-4 gap-2 my-2">
                {[
                  { hex: "#3b82f6", label: "Blue", bg: "bg-blue-500" },
                  { hex: "#60a5fa", label: "Cyan", bg: "bg-blue-400" },
                  { hex: "#10b981", label: "Emerald", bg: "bg-emerald-500" },
                  { hex: "#f43f5e", label: "Rose", bg: "bg-rose-500" }
                ].map((color) => (
                  <div key={color.hex} className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full ${color.bg} shadow-inner cursor-pointer hover:scale-110 transition-transform`} title={color.hex} />
                    <span className="text-[8px] font-mono text-gray-400 mt-1">{color.hex}</span>
                  </div>
                ))}
              </div>

              <span className="text-[9px] font-mono text-gray-400">Total System colors: 12 tones</span>
            </div>

            {/* Box 4: Geometric Matrix (1x1 style span) */}
            <div className="rounded-3xl p-6 bg-neutral-950 text-white border border-neutral-800/80 flex flex-col justify-between overflow-hidden relative group">
              <div className="absolute inset-0 bg-grid-white/[0.02] pointer-events-none" />
              <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full border border-blue-500/20 pointer-events-none group-hover:scale-110 transition-transform duration-700" />
              
              <div className="relative z-10 flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-blue-400 block">Geometry</span>
                  <h4 className="text-sm font-semibold text-gray-200 mt-0.5">Structure Rule</h4>
                </div>
                <span className="text-[9px] font-mono text-neutral-400">X / Y</span>
              </div>

              <div className="relative z-10 font-mono text-[9px] text-gray-400 space-y-1">
                <div>R_OFFSET: 0.168</div>
                <div>TAN_ANG: 34.2°</div>
                <div>GRID_ALN: true</div>
              </div>

              <div className="relative z-10 text-[9px] font-mono text-blue-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                <span>Blueprint Active</span>
              </div>
            </div>

            {/* Box 5: Architectural Tone / Personality (1x1 style span) */}
            <div className="rounded-3xl p-6 bg-white dark:bg-neutral-900 border border-gray-200/50 dark:border-neutral-800/80 flex flex-col justify-between shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 block">Identity Tone</span>
                  <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mt-0.5">Principles</h4>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 my-3">
                {["Sophisticated", "Adaptive", "Precise", "Bold"].map((tone) => (
                  <span key={tone} className="text-[10px] px-2 py-0.5 bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-neutral-300 rounded-full font-light">
                    {tone}
                  </span>
                ))}
              </div>

              <span className="text-[9px] font-mono text-gray-400">Consistency quotient: 98%</span>
            </div>
          </div>

          {/* --- Identity Gallery System --- */}
          <div className="mt-20 border-t border-gray-200/10 dark:border-neutral-800/60 pt-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
              <div>
                <span className="text-xs font-mono uppercase tracking-[0.25em] text-brand-magenta">Dynamic System Specs</span>
                <h3 className="text-2xl md:text-3xl font-display font-medium text-gray-900 dark:text-gray-100 mt-1">
                  Aesthetic Identity Gallery
                </h3>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm font-light">
                Connected directly to the REW Studio Console. Instantly configure other components and images in real-time.
              </p>
            </div>
            
            {/* Filter buttons */}
            <div className="flex flex-wrap gap-2 mb-8 border-b border-gray-200/5 dark:border-neutral-800/40 pb-6">
              {[
                { id: "all", label: "All Collection" },
                { id: "hero", label: "★ Hero Spec Assets" },
                { id: "Interior", label: "Interior Systems" },
                { id: "Botanical", label: "Botanical" },
                { id: "Fashion", label: "Fashion Systems" },
                { id: "Tech", label: "Tech Systems" },
                { id: "Minimalism", label: "Minimalism Specs" }
              ].map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => setGalleryFilter(btn.id)}
                  className={`text-[10px] font-mono uppercase tracking-wider px-3.5 py-2 rounded-xl border transition-all duration-300 ${
                    galleryFilter === btn.id
                      ? "bg-brand-magenta border-brand-magenta text-white shadow-lg shadow-brand-magenta/25 font-bold"
                      : "bg-transparent border-gray-200/10 dark:border-neutral-800/40 text-gray-500 dark:text-neutral-400 hover:border-gray-300 dark:hover:border-neutral-700 hover:text-gray-900 dark:hover:text-neutral-200"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {galleryImages
                .filter((image) => {
                  if (galleryFilter === "all") return true;
                  if (galleryFilter === "hero") return !!image.is_hero;
                  return image.category.toLowerCase() === galleryFilter.toLowerCase() || image.category === galleryFilter;
                })
                .map((image) => (
                <motion.div
                  key={image.id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  whileHover={{ scale: 1.02 }}
                  className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-900 border border-gray-200/20 dark:border-neutral-800/30 cursor-pointer shadow-sm"
                >
                  <img
                    src={image.url}
                    alt={image.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Hero Badge */}
                  {image.is_hero && (
                    <div className="absolute top-3 right-3 z-10 px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-500 to-yellow-600 text-[8px] font-mono text-white font-bold tracking-widest uppercase shadow-[0_0_8px_rgba(245,158,11,0.4)] border border-amber-400/30 flex items-center gap-1">
                      <span>★</span>
                      <span>Hero</span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-black/5 group-hover:bg-black/40 transition-all duration-300 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100" />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end text-white translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                    <span className="text-[8px] font-mono tracking-widest uppercase text-brand-cyan mb-0.5">{image.category}</span>
                    <h4 className="text-xs font-semibold tracking-tight">{image.title}</h4>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* --- Section 4: Expanded Agency Work Showcase --- */}
      <section id="work" className="w-full py-24 px-6 relative z-10 bg-gray-50/50 dark:bg-black/40">
        <div className="max-w-7xl mx-auto w-full">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-brand-magenta font-mono font-bold text-xs">///</span>
                <span className="text-xs font-mono uppercase tracking-widest text-gray-400">Selected Works Portfolio</span>
              </div>
              <h2 className="text-4xl md:text-6xl font-black font-display uppercase tracking-tight">
                Quality & Craft
              </h2>
            </div>
            <p className="text-gray-500 dark:text-gray-400 max-w-md font-light text-sm">
              We operate at the volatile intersection of technology and human aesthetic systems. Explore our autoplaying video case studies.
            </p>
          </div>

          {/* Autoplay Video Marquee Container */}
          <div className="w-full overflow-hidden relative py-4">
            {/* Gradient fades for sleek edge blending */}
            <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-gray-50/50 dark:from-[#050505] to-transparent z-20 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-gray-50/50 dark:from-[#050505] to-transparent z-20 pointer-events-none" />

            <div className="space-y-8">
              {/* Row 1: Left scrolling marquee */}
              <div className="w-full overflow-hidden flex">
                <motion.div
                  animate={{ x: [0, "-50%"] }}
                  transition={{
                    repeat: Infinity,
                    duration: 35,
                    ease: "linear"
                  }}
                  className="flex gap-6 whitespace-nowrap"
                  style={{ width: "fit-content" }}
                >
                  {/* Map dynamic dynamic videos list */}
                  {(workVideos.length > 0 ? [...workVideos, ...workVideos, ...workVideos] : [...MARQUEE_VIDEOS, ...MARQUEE_VIDEOS, ...MARQUEE_VIDEOS]).map((video, idx) => (
                    <div
                      key={`row1-${video.id}-${idx}`}
                      className="relative w-48 md:w-64 aspect-[9/16] flex-shrink-0 rounded-2xl overflow-hidden bg-gray-200 dark:bg-gray-800/50 border border-gray-200/20 dark:border-gray-800/20 group cursor-pointer shadow-lg"
                    >
                      <video
                        src={video.url}
                        muted
                        autoPlay
                        loop
                        playsInline
                        className="w-full h-full object-cover"
                      />
                      
                      {/* Dark overlay with transition */}
                      <div className="absolute inset-0 bg-black/10 group-hover:bg-black/40 transition-colors duration-300" />
                    </div>
                  ))}
                </motion.div>
              </div>

              {/* Row 2: Right scrolling marquee */}
              <div className="w-full overflow-hidden flex">
                <motion.div
                  animate={{ x: ["-50%", 0] }}
                  transition={{
                    repeat: Infinity,
                    duration: 35,
                    ease: "linear"
                  }}
                  className="flex gap-6 whitespace-nowrap"
                  style={{ width: "fit-content" }}
                >
                  {/* Reversed duplicate list */}
                  {(workVideos.length > 0 ? [...workVideos, ...workVideos, ...workVideos] : [...MARQUEE_VIDEOS, ...MARQUEE_VIDEOS, ...MARQUEE_VIDEOS]).reverse().map((video, idx) => (
                    <div
                      key={`row2-${video.id}-${idx}`}
                      className="relative w-48 md:w-64 aspect-[9/16] flex-shrink-0 rounded-2xl overflow-hidden bg-gray-200 dark:bg-gray-800/50 border border-gray-200/20 dark:border-gray-800/20 group cursor-pointer shadow-lg"
                    >
                      <video
                        src={video.url}
                        muted
                        autoPlay
                        loop
                        playsInline
                        className="w-full h-full object-cover"
                      />
                      
                      {/* Dark overlay with transition */}
                      <div className="absolute inset-0 bg-black/10 group-hover:bg-black/40 transition-colors duration-300" />
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- Section 5: Immersive Interactive Contact Form --- */}
      <section id="contact" className="w-full py-24 px-6 relative z-10 flex flex-col items-center justify-center bg-gray-900 dark:bg-[#070707] text-white overflow-hidden">
        
        {/* Subtle grid mesh background */}
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none" />

        <div className="max-w-4xl w-full text-center mb-12 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-brand-cyan text-xs font-mono uppercase tracking-widest mb-4">
            <span className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse" />
            Connect With Aether
          </div>
          
          <h2 className="text-4xl md:text-7xl font-bold uppercase tracking-tighter leading-tight mb-4">
            Let&apos;s Build the <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-cyan to-brand-magenta">Next Interface</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto font-light text-sm md:text-base">
            Have a project in mind, or want to collaborate on next-generation digital products? Send us a brief message and our design architect will coordinate a strategy.
          </p>
        </div>

        {/* Contact Form styled with sleek Liquid Glass */}
        <div className="max-w-xl w-full relative z-10">
          <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl relative">
            
            <AnimatePresence mode="wait">
              {!submitSuccess ? (
                <motion.form 
                  key="contact-form"
                  onSubmit={handleContactSubmit}
                  className="space-y-6"
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  {/* Name field */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-300 mb-2">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sterling Archer"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan transition-all"
                    />
                  </div>

                  {/* Email field */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-300 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. sterling@aether.design"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan transition-all"
                    />
                  </div>

                  {/* Message field */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-300 mb-2">
                      Project Goals
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Tell us about what you want to design, build, or disrupt..."
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan transition-all resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-cyan to-brand-magenta text-black font-black text-xs uppercase tracking-widest hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span>TRANSMITTING DIRECTIVE...</span>
                    ) : (
                      <>
                        <span>LAUNCH PROPOSAL</span>
                        <Send className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </motion.form>
              ) : (
                <motion.div 
                  key="success-message"
                  className="py-12 text-center"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 200 }}
                >
                  <div className="w-16 h-16 rounded-full bg-brand-cyan/20 text-brand-cyan flex items-center justify-center mx-auto mb-6">
                    <Sparkles className="w-8 h-8 animate-pulse" />
                  </div>
                  <h3 className="text-2xl font-black uppercase tracking-tight mb-2 text-white">
                    Directive Transmitted
                  </h3>
                  <p className="text-sm text-gray-300 max-w-sm mx-auto leading-relaxed">
                    Thank you, <span className="font-bold text-brand-cyan">{contactName}</span>. Your creative directive has been successfully encrypted and logged. We will get back to you shortly.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* --- Footer branding --- */}
      <footer className="w-full py-8 text-center text-xs text-gray-500 bg-gray-100 dark:bg-black border-t border-gray-200/5 dark:border-gray-800/5">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="font-mono text-[10px] uppercase tracking-widest text-gray-400">
            AETHER STUDIO // EST 2026 // ALL RIGHTS RESERVED
          </span>
          <div className="flex gap-4">
            <a href="#hero" className="hover:text-gray-900 dark:hover:text-white transition-colors">Back to Top</a>
            <span className="text-gray-300 dark:text-gray-800">|</span>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="hover:text-gray-900 dark:hover:text-white transition-colors">Twitter (X)</a>
          </div>
        </div>
      </footer>

      {/* --- Immersive Project Inspection modal / side drawer --- */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-50 flex justify-end">
            {/* Modal Backdrop overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal Drawer Sheet */}
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 180 }}
              className={`relative w-full max-w-2xl h-full shadow-2xl flex flex-col ${
                theme === "dark" ? "bg-[#0f0f0f] text-white" : "bg-white text-gray-900"
              } border-l border-gray-200/10 dark:border-gray-800/10`}
            >
              {/* Drawer Scroll Container */}
              <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-8">
                
                {/* Close Button & header */}
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-widest text-brand-magenta">
                    PROJECT LOGS // SPEC SHEET
                  </span>
                  <button 
                    id="close-modal-btn"
                    onClick={() => setSelectedProject(null)}
                    className="p-3 rounded-full hover:bg-gray-200/50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Cover Image Cutout Visual */}
                <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-900 border border-gray-200/10">
                  <img 
                    src={selectedProject.mainImage} 
                    alt={selectedProject.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-50" />
                  
                  {/* Absolute cutout thumbnail float overlay */}
                  <div className="absolute bottom-4 right-4 w-20 h-28 rounded-lg overflow-hidden border-2 border-white dark:border-gray-900 shadow-xl">
                    <img 
                      src={selectedProject.cutoutImage} 
                      alt="cutout miniature"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>

                {/* Category & Title */}
                <div>
                  <span className="text-xs font-mono uppercase tracking-[0.2em] text-gray-400 block mb-2">
                    {selectedProject.category}
                  </span>
                  <h3 className="text-3xl md:text-5xl font-black tracking-tight uppercase">
                    {selectedProject.title}
                  </h3>
                </div>

                {/* Metadata Table */}
                <div className="grid grid-cols-3 gap-4 py-6 border-t border-b border-gray-200/10 dark:border-gray-800/10">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block">Client</span>
                    <span className="text-sm font-semibold">{selectedProject.client}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block">Year</span>
                    <span className="text-sm font-semibold font-mono">{selectedProject.year}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block">Aesthetic</span>
                    <span className="text-sm font-semibold capitalize">{designStyle} mode</span>
                  </div>
                </div>

                {/* Summary Description */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">Concept Details</h4>
                  <p className="text-sm md:text-base text-gray-600 dark:text-gray-300 leading-relaxed font-light">
                    {selectedProject.description}
                  </p>
                </div>

                {/* Highlights and engineering specs */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">Tactical Specifications</h4>
                  <ul className="space-y-3">
                    {selectedProject.details.map((spec, i) => (
                      <li key={i} className="flex gap-3 text-sm text-gray-500 dark:text-gray-400 font-light items-start">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan mt-1.5 flex-shrink-0" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Let's book details */}
                <div className="pt-6 border-t border-gray-200/10 dark:border-gray-800/10 flex flex-col sm:flex-row gap-4 justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Info className="w-5 h-5 text-brand-magenta" />
                    <span className="text-xs text-gray-400">This project is fully engineered using React & Vite.</span>
                  </div>
                  <button 
                    onClick={() => {
                      setSelectedProject(null);
                      const el = document.getElementById("contact");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="px-6 py-3 bg-white dark:bg-white text-black font-black text-xs uppercase tracking-widest rounded-xl hover:brightness-110 active:scale-95 transition-all w-full sm:w-auto"
                  >
                    Discuss Case Study
                  </button>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
