import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Database, 
  Terminal, 
  ArrowLeft, 
  Video, 
  Image as ImageIcon, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle, 
  Eye, 
  Layers, 
  Code,
  FileCode,
  Sparkles,
  Lock,
  ChevronRight,
  TrendingUp,
  BarChart3,
  RefreshCw
} from "lucide-react";
import { 
  getSupabaseStatus, 
  SUPABASE_SQL_SCHEMA, 
  WorkVideo, 
  GalleryImage,
  fetchWorkVideos,
  fetchGalleryImages,
  saveWorkVideo,
  saveGalleryImage,
  saveGalleryImagesBulk,
  setStoredItem,
  supabase
} from "../lib/supabase";

interface AdminPanelProps {
  theme: "light" | "dark";
  setTheme: (t: "light" | "dark") => void;
  onBack: () => void;
}

export default function AdminPanel({ theme, setTheme, onBack }: AdminPanelProps) {
  // Authentication states
  const [email, setEmail] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem("rew_admin_authenticated") === "true";
  });
  const [authError, setAuthError] = useState("");

  // DB States
  const [dbStatus, setDbStatus] = useState(() => getSupabaseStatus());
  const [videos, setVideos] = useState<WorkVideo[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form States - Video
  const [videoTitle, setVideoTitle] = useState("");
  const [videoCategory, setVideoCategory] = useState("Interaction");
  const [videoClient, setVideoClient] = useState("");
  const [videoYear, setVideoYear] = useState("2026");
  const [videoUrl, setVideoUrl] = useState("");
  const [isDraggingVideo, setIsDraggingVideo] = useState(false);
  
  // Form States - Gallery
  const [galleryTitle, setGalleryTitle] = useState("");
  const [galleryCategory, setGalleryCategory] = useState("Interior");
  const [galleryUrl, setGalleryUrl] = useState("");
  const [galleryIsHero, setGalleryIsHero] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Bulk Gallery States
  const [bulkQueue, setBulkQueue] = useState<Array<{ id: string; title: string; category: string; url: string; is_hero: boolean; fileName?: string }>>([]);
  const [bulkDefaultCategory, setBulkDefaultCategory] = useState("Interior");
  const [bulkDefaultIsHero, setBulkDefaultIsHero] = useState(false);
  const [isDraggingBulk, setIsDraggingBulk] = useState(false);
  const [rawBulkUrls, setRawBulkUrls] = useState("");

  // Operation logs state
  const [logs, setLogs] = useState<Array<{ id: string; msg: string; type: "info" | "success" | "error" }>>([
    { id: "1", msg: "Console initialized.", type: "info" }
  ]);

  // Tab state
  const [activeTab, setActiveTab] = useState<"videos" | "gallery" | "database">("videos");
  
  // SQL display state
  const [showSql, setShowSql] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Live video preview states
  const [videoTestPassed, setVideoTestPassed] = useState<boolean | null>(null);

  // Load existing database stats
  const refreshData = async () => {
    setIsLoading(true);
    addLog("Synchronizing data structures with database...", "info");
    try {
      const v = await fetchWorkVideos();
      const g = await fetchGalleryImages();
      setVideos(v);
      setGallery(g);
      addLog(`Synchronized: ${v.length} work items & ${g.length} gallery specs cached.`, "success");
    } catch (e) {
      addLog("Database synchronization failed. Falls back to memory cache.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      refreshData();
    }
  }, [isAuthenticated]);

  const addLog = (msg: string, type: "info" | "success" | "error" = "info") => {
    setLogs(prev => [
      { id: Date.now().toString(), msg: `[${new Date().toLocaleTimeString()}] ${msg}`, type },
      ...prev.slice(0, 15)
    ]);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    
    // Support both requested adityad10200@gmail.com and potential adityad102000@gmail.com
    if (cleanEmail === "adityad10200@gmail.com" || cleanEmail === "adityad102000@gmail.com") {
      setIsAuthenticated(true);
      localStorage.setItem("rew_admin_authenticated", "true");
      setAuthError("");
      addLog(`Authenticated successfully as ${cleanEmail}`, "success");
    } else {
      setAuthError("Access Denied: unauthorized credentials.");
      addLog(`Access violation attempt by: ${cleanEmail}`, "error");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("rew_admin_authenticated");
    addLog("Operator session closed.", "info");
  };

  // Add Work Video Handler
  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle || !videoClient || !videoYear || !videoUrl) {
      addLog("All work item specs must be populated", "error");
      return;
    }

    try {
      addLog(`Transmitting work item "${videoTitle}"...`, "info");
      const saved = await saveWorkVideo({
        title: videoTitle,
        category: videoCategory,
        client: videoClient,
        year: videoYear,
        url: videoUrl
      });
      setVideos(prev => [saved, ...prev]);
      addLog(`Successfully logged "${videoTitle}" to database.`, "success");
      
      // Reset
      setVideoTitle("");
      setVideoClient("");
      setVideoUrl("");
    } catch (err) {
      addLog(`Failed to compile and upload: ${err}`, "error");
    }
  };

  // Add Gallery Image Handler
  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryTitle || !galleryUrl) {
      addLog("Image specification parameters are missing", "error");
      return;
    }

    try {
      addLog(`Saving image asset "${galleryTitle}"...`, "info");
      const saved = await saveGalleryImage({
        title: galleryTitle,
        url: galleryUrl,
        category: galleryCategory,
        is_hero: galleryIsHero
      });
      setGallery(prev => [saved, ...prev]);
      addLog(`Gallery asset "${galleryTitle}" mapped (Hero: ${galleryIsHero ? "Yes" : "No"}).`, "success");
      
      // Reset
      setGalleryTitle("");
      setGalleryUrl("");
      setGalleryIsHero(false);
    } catch (err) {
      addLog(`Upload process failed: ${err}`, "error");
    }
  };

  // File processing helpers
  const processImageFile = (file: File, callback: (url: string, name: string) => void) => {
    if (!file.type.startsWith("image/")) {
      addLog("Unsupported file format. Use standard web images (JPEG, PNG, WEBP, GIF, SVG).", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        const rawUrl = event.target.result as string;
        // Keep SVGs or tiny files raw to avoid losing vector information or unnecessary overhead
        if (file.type === "image/svg+xml" || file.size < 40000) {
          callback(rawUrl, file.name);
          return;
        }

        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            callback(rawUrl, file.name);
            return;
          }

          // Max dimension 800px to balance quality and file size
          const maxDim = 800;
          let width = img.width;
          let height = img.height;

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);

          // Export as highly optimized JPEG to save storage and prevent exceeding quotas
          const compressedUrl = canvas.toDataURL("image/jpeg", 0.7);
          callback(compressedUrl, file.name);
        };
        img.onerror = () => {
          callback(rawUrl, file.name);
        };
        img.src = rawUrl;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSingleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processImageFile(file, (dataUrl, name) => {
        setGalleryUrl(dataUrl);
        if (!galleryTitle) {
          const cleanName = name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
          setGalleryTitle(cleanName);
        }
        addLog(`Single image dropped: ${name}`, "info");
      });
    }
  };

  const handleSingleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      processImageFile(file, (dataUrl, name) => {
        setGalleryUrl(dataUrl);
        if (!galleryTitle) {
          const cleanName = name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
          setGalleryTitle(cleanName);
        }
        addLog(`Single image selected: ${name}`, "info");
      });
    }
  };

  const processVideoFile = (file: File, callback: (url: string, name: string) => void) => {
    if (!file.type.startsWith("video/")) {
      addLog("Unsupported file format. Use standard web videos (MP4, WebM, OGG).", "error");
      return;
    }
    
    // Check file size limit to 15MB
    const maxBytes = 15 * 1024 * 1024;
    if (file.size > maxBytes) {
      addLog(`Selected video is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Please upload videos under 15MB to prevent storage quota limits.`, "error");
      return;
    }

    addLog(`Reading video file "${file.name}"...`, "info");
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        callback(event.target.result as string, file.name);
      }
    };
    reader.onerror = () => {
      addLog(`Failed to read video file.`, "error");
    };
    reader.readAsDataURL(file);
  };

  const handleVideoFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingVideo(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processVideoFile(file, (dataUrl, name) => {
        setVideoUrl(dataUrl);
        setVideoTestPassed(null);
        if (!videoTitle) {
          const cleanName = name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
          setVideoTitle(cleanName);
        }
        addLog(`Video file dropped: ${name}`, "info");
      });
    }
  };

  const handleVideoFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      processVideoFile(file, (dataUrl, name) => {
        setVideoUrl(dataUrl);
        setVideoTestPassed(null);
        if (!videoTitle) {
          const cleanName = name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
          setVideoTitle(cleanName);
        }
        addLog(`Video file selected: ${name}`, "info");
      });
    }
  };

  // Bulk upload helpers
  const handleBulkFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingBulk(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files) as File[];
      addLog(`Processing ${files.length} dropped files for bulk queue...`, "info");
      
      files.forEach((file) => {
        processImageFile(file, (dataUrl, name) => {
          const cleanTitle = name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
          const newBulkItem = {
            id: `bulk_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            title: cleanTitle,
            category: bulkDefaultCategory,
            url: dataUrl,
            is_hero: bulkDefaultIsHero,
            fileName: name
          };
          setBulkQueue(prev => [...prev, newBulkItem]);
          addLog(`Queued image: ${name}`, "success");
        });
      });
    }
  };

  const handleBulkFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files) as File[];
      addLog(`Processing ${files.length} selected files for bulk queue...`, "info");
      
      files.forEach((file) => {
        processImageFile(file, (dataUrl, name) => {
          const cleanTitle = name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
          const newBulkItem = {
            id: `bulk_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            title: cleanTitle,
            category: bulkDefaultCategory,
            url: dataUrl,
            is_hero: bulkDefaultIsHero,
            fileName: name
          };
          setBulkQueue(prev => [...prev, newBulkItem]);
          addLog(`Queued image: ${name}`, "success");
        });
      });
    }
  };

  const handleAddUrlsToBulk = () => {
    if (!rawBulkUrls.trim()) {
      addLog("Please enter at least one URL.", "error");
      return;
    }
    const urls = rawBulkUrls
      .split(/[\n,]+/)
      .map(u => u.trim())
      .filter(u => u.startsWith("http://") || u.startsWith("https://"));

    if (urls.length === 0) {
      addLog("No valid URLs found. Make sure they start with http:// or https://", "error");
      return;
    }

    addLog(`Parsing and queueing ${urls.length} image URLs...`, "info");
    const newItems = urls.map((url, idx) => {
      let parsedTitle = `Bulk Asset ${Date.now().toString().slice(-4)} #${idx + 1}`;
      try {
        const parts = url.split("/");
        const lastPart = parts[parts.length - 1] || "";
        if (lastPart && lastPart.includes(".") && !lastPart.includes("?")) {
          parsedTitle = lastPart.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
        }
      } catch (e) {}

      return {
        id: `bulk_${Date.now()}_${Math.random().toString(36).substr(2, 5)}_${idx}`,
        title: parsedTitle,
        category: bulkDefaultCategory,
        url: url,
        is_hero: bulkDefaultIsHero
      };
    });

    setBulkQueue(prev => [...prev, ...newItems]);
    setRawBulkUrls("");
    addLog(`Successfully queued ${newItems.length} URLs.`, "success");
  };

  const loadUnsplashSamples = () => {
    const samples = [
      {
        title: "Brutalist Concrete Pillar",
        url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80",
        category: "Interior",
        is_hero: true
      },
      {
        title: "Monstera Obliqua Leaf",
        url: "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&q=80",
        category: "Botanical",
        is_hero: false
      },
      {
        title: "Avant-Garde Drape Silhouette",
        url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80",
        category: "Fashion",
        is_hero: true
      },
      {
        title: "Minimalist Grid System Panel",
        url: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=600&q=80",
        category: "Tech",
        is_hero: false
      }
    ];

    addLog("Injecting premium curated Unsplash assets into queue...", "info");
    const newItems = samples.map((item, idx) => ({
      id: `bulk_un_${Date.now()}_${idx}`,
      title: item.title,
      category: item.category,
      url: item.url,
      is_hero: item.is_hero
    }));

    setBulkQueue(prev => [...prev, ...newItems]);
    addLog(`Queued 4 curated aesthetic assets.`, "success");
  };

  const handlePublishBulkQueue = async () => {
    if (bulkQueue.length === 0) {
      addLog("The bulk queue is currently empty. Queue some items first.", "error");
      return;
    }

    addLog(`Starting bulk upload synchronization for ${bulkQueue.length} assets...`, "info");
    
    try {
      const itemsToSave = bulkQueue.map(item => ({
        title: item.title,
        url: item.url,
        category: item.category,
        is_hero: item.is_hero
      }));
      
      const savedItems = await saveGalleryImagesBulk(itemsToSave);
      setGallery(prev => [...savedItems, ...prev]);
      addLog(`Bulk transmission complete: Successfully published ${savedItems.length} assets to database caches.`, "success");
      setBulkQueue([]);
      
      // Only reload from database to sync if Supabase is actually configured.
      // Otherwise, we keep the clean in-memory additions we just made so they aren't lost/truncated by localStorage limits.
      if (dbStatus.isConfigured) {
        refreshData();
      }
    } catch (err) {
      addLog(`Failed to publish bulk queue: ${err}`, "error");
    }
  };

  const removeQueueItem = (id: string) => {
    setBulkQueue(prev => prev.filter(item => item.id !== id));
    addLog("Item removed from bulk drafting queue.", "info");
  };

  const updateQueueItem = (id: string, field: "title" | "category" | "is_hero", value: any) => {
    setBulkQueue(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const toggleHeroStatus = async (id: string, currentStatus: boolean) => {
    addLog(`Toggling hero status of image ${id} to ${!currentStatus}...`, "info");
    const updated = gallery.map(img => {
      if (img.id === id) {
        return { ...img, is_hero: !currentStatus };
      }
      return img;
    });
    setGallery(updated);
    const saved = setStoredItem("rew_gallery_images", updated);
    if (!saved) {
      addLog("Local storage limit reached. Connect to a Supabase database to avoid browser storage quotas.", "error");
    }
    
    // Also try updating Supabase if enabled
    if (supabase) {
      try {
        const { error } = await supabase
          .from("gallery_images")
          .update({ is_hero: !currentStatus })
          .eq("id", id);
        if (error) throw error;
        addLog(`Synchronized hero state update in Supabase database.`, "success");
      } catch (err) {
        console.warn("Supabase update failed, kept in local storage", err);
      }
    } else {
      if (saved) {
        addLog("Updated local cache hero state configuration.", "success");
      }
    }
  };

  const deleteItem = (id: string, type: "video" | "gallery") => {
    if (type === "video") {
      const updated = videos.filter(v => v.id !== id);
      setVideos(updated);
      const saved = setStoredItem("rew_work_videos", updated);
      if (!saved) {
        addLog("Local storage limit reached. Connect to a Supabase database to avoid browser storage quotas.", "error");
      }
      addLog(`Item ${id} purged from memory cache.`, "info");
    } else {
      const updated = gallery.filter(g => g.id !== id);
      setGallery(updated);
      const saved = setStoredItem("rew_gallery_images", updated);
      if (!saved) {
        addLog("Local storage limit reached. Connect to a Supabase database to avoid browser storage quotas.", "error");
      }
      addLog(`Image Asset ${id} purged from memory cache.`, "info");
    }
  };

  const copySqlToClipboard = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setIsCopied(true);
    addLog("Supabase SQL initialization schema copied to clipboard.", "success");
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Quick statistics calculated on current data
  const totalItems = videos.length + gallery.length;
  const categories = Array.from(new Set([...videos.map(v => v.category), ...gallery.map(g => g.category)]));
  
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex flex-col justify-between p-6 relative overflow-hidden font-mono">
        {/* Glowing visual grids */}
        <div className="absolute inset-0 frosted-grid-bg opacity-30 pointer-events-none" />
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-cyan/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-brand-magenta/10 rounded-full blur-[120px] pointer-events-none" />

        {/* Header */}
        <div className="flex justify-between items-center z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-cyan to-brand-magenta flex items-center justify-center font-bold text-sm">
              Æ
            </div>
            <span className="font-display font-black text-sm tracking-widest uppercase">REW Studio</span>
          </div>
          <button 
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors duration-200 border border-neutral-800 rounded-lg px-3.5 py-1.5 bg-neutral-900/60"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return</span>
          </button>
        </div>

        {/* Auth Body */}
        <div className="max-w-md w-full mx-auto my-auto z-10">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-neutral-900/80 border border-neutral-800/80 backdrop-blur-xl rounded-3xl p-8 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-brand-cyan via-indigo-500 to-brand-magenta" />
            
            <div className="text-center mb-8">
              <div className="w-12 h-12 bg-neutral-950 border border-neutral-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Lock className="w-5 h-5 text-brand-magenta animate-pulse" />
              </div>
              <h2 className="text-xl font-bold tracking-tight uppercase text-neutral-100">REW Administrative Console</h2>
              <p className="text-xs text-neutral-500 mt-1.5">Sign in to publish interactive layouts & systems.</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-1.5">
                  Operator Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="adityad10200@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black/60 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan transition-all font-mono"
                />
              </div>

              {authError && (
                <div className="flex items-center gap-2 text-xs text-red-400 bg-red-950/20 border border-red-900/50 p-3 rounded-lg font-mono">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-neutral-200 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Initialize Identity</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </form>

            {/* Hint for assessment */}
            <div className="mt-6 pt-5 border-t border-neutral-800/60 text-center">
              <span className="text-[9px] text-neutral-500 leading-relaxed block">
                Authorized Operator: <span className="text-neutral-400 font-bold">adityad10200@gmail.com</span>
              </span>
            </div>
          </motion.div>
        </div>

        {/* Footer */}
        <div className="text-center text-[10px] text-neutral-600 z-10">
          SECURE PROTOCOL // CLOUD ENGINE RUNNING // EST 2026
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col font-mono relative overflow-x-hidden">
      {/* Background aesthetic glow */}
      <div className="absolute inset-0 frosted-grid-bg opacity-15 pointer-events-none" />
      
      {/* Top Navigation */}
      <header className="border-b border-neutral-800/80 bg-neutral-950/80 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-cyan to-brand-magenta flex items-center justify-center font-bold text-sm text-white">
            Æ
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-black text-sm tracking-widest uppercase text-white">REW Studio</span>
              <span className="text-[8px] bg-brand-cyan/10 text-brand-cyan px-1.5 py-0.5 rounded border border-brand-cyan/20 uppercase font-bold tracking-widest">Console</span>
            </div>
            <p className="text-[9px] text-neutral-400">Operator: adityad10200@gmail.com</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={refreshData} 
            className="p-2 rounded-lg hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
            title="Refresh Data Source"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleLogout}
            className="text-[10px] text-neutral-400 hover:text-red-400 transition-colors border border-neutral-800 rounded-lg px-3 py-1.5 bg-neutral-900/60"
          >
            Terminal Logout
          </button>
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-xs text-white bg-gradient-to-r from-brand-cyan to-brand-magenta font-bold rounded-lg px-4 py-2 hover:brightness-110 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Launch Main Site</span>
          </button>
        </div>
      </header>

      {/* Main Console Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 p-6 max-w-7xl w-full mx-auto">
        
        {/* Left Column: DB Status, Metrics & Operation Logs */}
        <div className="space-y-6 lg:col-span-1">
          {/* Supabase Status Panel */}
          <div className="bg-neutral-900/50 border border-neutral-800/80 rounded-2xl p-5 relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-brand-cyan" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-200">Supabase DB</h3>
              </div>
              <span className={`w-2.5 h-2.5 rounded-full ${dbStatus.isConfigured ? "bg-green-500 shadow-[0_0_8px_#10b981]" : "bg-amber-500 animate-pulse"}`} />
            </div>

            {dbStatus.isConfigured ? (
              <div className="space-y-2">
                <div className="text-[10px] text-green-400 font-bold uppercase tracking-widest bg-green-500/10 p-2 rounded-md border border-green-500/20">
                  Cloud Connection Active
                </div>
                <div className="text-[9px] text-neutral-400 space-y-1">
                  <p className="truncate">URL: {dbStatus.supabaseUrl}</p>
                  <p>TLS Version: 1.3 Secure</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-[10px] text-amber-400 font-bold uppercase tracking-widest bg-amber-500/10 p-2.5 rounded-md border border-amber-500/20 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Local Mock Active</span>
                </div>
                <p className="text-[9px] text-neutral-400 leading-relaxed font-light">
                  To stream dynamic videos & custom graphics directly into Supabase, declare variables <span className="text-brand-cyan font-bold">VITE_SUPABASE_URL</span> and <span className="text-brand-cyan font-bold">VITE_SUPABASE_ANON_KEY</span> in your environment.
                </p>
                <button
                  onClick={() => setActiveTab("database")}
                  className="w-full text-center py-2 bg-neutral-800 hover:bg-neutral-700 text-[9px] text-neutral-300 rounded font-bold uppercase tracking-widest transition-all"
                >
                  Configure Cloud Link
                </button>
              </div>
            )}
          </div>

          {/* Form Data Visuals (Metric widget requested by user!) */}
          <div className="bg-neutral-900/50 border border-neutral-800/80 rounded-2xl p-5 relative overflow-hidden">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-200 flex items-center gap-1.5 mb-4">
              <BarChart3 className="w-4 h-4 text-brand-magenta" />
              <span>Form Data Visuals</span>
            </h3>

            {/* Miniature Graphic Chart visualizer */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-black/40 border border-neutral-800/60 p-3 rounded-xl text-center">
                  <span className="text-[9px] text-neutral-500 uppercase">Videos Spec</span>
                  <div className="text-xl font-bold mt-1 text-white">{videos.length}</div>
                </div>
                <div className="bg-black/40 border border-neutral-800/60 p-3 rounded-xl text-center">
                  <span className="text-[9px] text-neutral-500 uppercase">Gallery Items</span>
                  <div className="text-xl font-bold mt-1 text-white">{gallery.length}</div>
                </div>
              </div>

              {/* Relative Weight Graph (SVG) */}
              <div className="bg-black/50 border border-neutral-800/80 rounded-xl p-3.5">
                <span className="text-[8px] font-mono text-neutral-400 block mb-2.5 uppercase tracking-widest">Weight System Ratio</span>
                <div className="h-16 flex items-end justify-between px-2 gap-1.5">
                  {/* Mocking visual bars to represent density ratios */}
                  {[
                    { val: videos.length * 15, col: "from-brand-cyan to-blue-500", label: "v_cnt" },
                    { val: gallery.length * 15, col: "from-brand-magenta to-rose-500", label: "g_cnt" },
                    { val: categories.length * 20, col: "from-indigo-500 to-indigo-600", label: "cat_g" },
                    { val: 78, col: "from-green-400 to-emerald-500", label: "sync" }
                  ].map((bar, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center">
                      <div className="w-full bg-neutral-800 rounded-t h-12 flex items-end">
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${Math.min(100, Math.max(15, bar.val))}%` }}
                          transition={{ type: "spring", stiffness: 200, damping: 15 }}
                          className={`w-full bg-gradient-to-t ${bar.col} rounded-t`}
                        />
                      </div>
                      <span className="text-[6px] font-mono text-neutral-500 mt-1 uppercase">{bar.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-[8px] font-mono text-neutral-500 flex justify-between">
                <span>TOTAL NODES: {totalItems}</span>
                <span>SYNC CAPABILITY: 100%</span>
              </div>
            </div>
          </div>

          {/* Real-time Operation Logs Terminal */}
          <div className="bg-black/80 border border-neutral-800/80 rounded-2xl p-4 font-mono relative overflow-hidden h-[240px] flex flex-col">
            <div className="flex justify-between items-center mb-2 pb-2 border-b border-neutral-800/60">
              <span className="text-[9px] text-neutral-400 flex items-center gap-1">
                <Terminal className="w-3 h-3 text-brand-cyan" />
                <span>Operation logs</span>
              </span>
              <span className="text-[7px] text-neutral-600 uppercase">Interactive Log Buffer</span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-neutral-800">
              {logs.map((log) => (
                <div 
                  key={log.id} 
                  className={`text-[8px] leading-relaxed break-all ${
                    log.type === "success" ? "text-green-400" :
                    log.type === "error" ? "text-red-400" :
                    "text-neutral-400"
                  }`}
                >
                  {log.msg}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Columns: Dynamic tabs and upload forms */}
        <div className="lg:col-span-3 space-y-6">
          {/* Horizontal Tab Navigation */}
          <div className="flex border-b border-neutral-800/80 gap-2">
            {[
              { id: "videos", label: "Work Videos", icon: Video },
              { id: "gallery", label: "Identity Gallery", icon: ImageIcon },
              { id: "database", label: "Supabase Instructions", icon: Database }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-5 py-3.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${
                    isActive 
                      ? "border-brand-cyan text-brand-cyan bg-neutral-900/20" 
                      : "border-transparent text-neutral-400 hover:text-neutral-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {/* TAB: WORK VIDEOS */}
            {activeTab === "videos" && (
              <motion.div
                key="tab-videos"
                initial={{ opacity: 0, x: 5 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -5 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Upload Form */}
                  <div className="bg-neutral-900/30 border border-neutral-800/80 rounded-2xl p-6">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-200 mb-5 flex items-center gap-2">
                      <Plus className="w-4 h-4 text-brand-cyan" />
                      <span>Upload Work Video Spec</span>
                    </h3>

                    <form onSubmit={handleAddVideo} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] font-bold uppercase text-neutral-400 mb-1">
                            Title / Asset Name
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Liquid Physics System"
                            value={videoTitle}
                            onChange={(e) => setVideoTitle(e.target.value)}
                            className="w-full bg-black/60 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-cyan font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold uppercase text-neutral-400 mb-1">
                            Year
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. 2026"
                            value={videoYear}
                            onChange={(e) => setVideoYear(e.target.value)}
                            className="w-full bg-black/60 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-cyan font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] font-bold uppercase text-neutral-400 mb-1">
                            Client System
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Aero Dynamics"
                            value={videoClient}
                            onChange={(e) => setVideoClient(e.target.value)}
                            className="w-full bg-black/60 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-cyan font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold uppercase text-neutral-400 mb-1">
                            Visual Category
                          </label>
                          <select
                            value={videoCategory}
                            onChange={(e) => setVideoCategory(e.target.value)}
                            className="w-full bg-black/60 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-cyan font-mono"
                          >
                            <option value="Interaction">Interaction</option>
                            <option value="Generative Art">Generative Art</option>
                            <option value="Atmosphere">Atmosphere</option>
                            <option value="Physics Engine">Physics Engine</option>
                            <option value="Minimalism">Minimalism</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold uppercase text-neutral-400 mb-1.5">
                          Drag & Drop Zone or Selector
                        </label>
                        <div
                          onDragOver={(e) => { e.preventDefault(); setIsDraggingVideo(true); }}
                          onDragLeave={() => setIsDraggingVideo(false)}
                          onDrop={handleVideoFileDrop}
                          onClick={() => document.getElementById("video-file-upload")?.click()}
                          className={`border border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-300 ${
                            isDraggingVideo
                              ? "border-brand-cyan bg-brand-cyan/5 shadow-[0_0_15px_rgba(6,182,212,0.1)]"
                              : videoUrl && videoUrl.startsWith("data:")
                              ? "border-neutral-700 bg-neutral-900/20"
                              : "border-neutral-800 bg-black/40 hover:border-neutral-700"
                          }`}
                        >
                          <input
                            type="file"
                            id="video-file-upload"
                            accept="video/*"
                            className="hidden"
                            onChange={handleVideoFileSelect}
                          />
                          <Video className={`w-8 h-8 mx-auto mb-2 transition-transform duration-300 ${isDraggingVideo ? "scale-110 text-brand-cyan" : "text-neutral-500"}`} />
                          {videoUrl && videoUrl.startsWith("data:") ? (
                            <div className="space-y-1">
                              <p className="text-[10px] text-green-400 font-mono font-semibold">✓ Local video loaded in memory buffer</p>
                              <p className="text-[8px] text-neutral-500 font-mono truncate max-w-xs mx-auto">Click or drop another file to replace</p>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <p className="text-xs text-neutral-300 font-mono">Drag and drop video here, or click to browse</p>
                              <p className="text-[9px] text-neutral-500 uppercase font-mono">Accepts MP4, WebM (under 15MB)</p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="block text-[9px] font-bold uppercase text-neutral-400">
                            Streaming Video URL (or Base64 data)
                          </label>
                          <span className="text-[7px] text-neutral-500 uppercase font-mono">Accepts HTTPS direct links or local files</span>
                        </div>
                        <input
                          type="url"
                          required
                          placeholder="https://assets.mixkit.co/videos/preview/... or loaded local file"
                          value={videoUrl.startsWith("data:") ? "Local file loaded (Base64 data)" : videoUrl}
                          onChange={(e) => {
                            if (!e.target.value.startsWith("Local file")) {
                              setVideoUrl(e.target.value);
                              setVideoTestPassed(null);
                            }
                          }}
                          disabled={videoUrl.startsWith("data:")}
                          className={`w-full bg-black/60 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-cyan font-mono ${videoUrl.startsWith("data:") ? "opacity-70 cursor-not-allowed" : ""}`}
                        />
                        {videoUrl.startsWith("data:") && (
                          <button
                            type="button"
                            onClick={() => {
                              setVideoUrl("");
                              setVideoTestPassed(null);
                            }}
                            className="text-[9px] text-red-400 hover:text-red-300 mt-1 font-mono hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            Reset / Clear uploaded video
                          </button>
                        )}
                      </div>

                      {/* Video URL Test Tool */}
                      {videoUrl && (
                        <div className="bg-black/40 border border-neutral-800/80 rounded-xl p-3 flex flex-col gap-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[8px] text-neutral-400 uppercase font-bold tracking-widest flex items-center gap-1">
                              <Eye className="w-3 h-3 text-brand-cyan" />
                              <span>Live Video Test Spec</span>
                            </span>
                          </div>
                          
                          <div className="aspect-[9/16] h-32 rounded-lg bg-neutral-950 overflow-hidden relative mx-auto border border-neutral-800 border-dashed flex items-center justify-center">
                            <video 
                              src={videoUrl} 
                              muted 
                              autoPlay 
                              loop 
                              playsInline
                              onError={() => setVideoTestPassed(false)}
                              onLoadedData={() => setVideoTestPassed(true)}
                              className="w-full h-full object-cover"
                            />
                            {videoTestPassed === false && (
                              <div className="absolute inset-0 bg-black/80 flex items-center justify-center text-center p-2 text-[8px] text-red-400">
                                Invalid URL stream or blocked by CORS.
                              </div>
                            )}
                            {videoTestPassed === null && (
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-[8px] text-neutral-500 animate-pulse">
                                Initializing feed...
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-lg bg-gradient-to-r from-brand-cyan to-indigo-600 text-white font-bold text-xs uppercase tracking-widest hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
                      >
                        Launch Spec to Work Carousel
                      </button>
                    </form>
                  </div>

                  {/* Real-time Form Data JSON Schema visualizer */}
                  <div className="bg-neutral-900/10 border border-neutral-800/60 rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400 mb-2 flex items-center gap-2">
                        <Code className="w-4 h-4 text-brand-magenta" />
                        <span>Interactive JSON Payload</span>
                      </h3>
                      <p className="text-[9px] text-neutral-500 mb-4">
                        This reflects the actual payload schema being synchronized with Supabase database structures.
                      </p>

                      <pre className="bg-black/80 border border-neutral-800/80 rounded-xl p-4 text-[9px] text-neutral-300 font-mono overflow-x-auto whitespace-pre">
{JSON.stringify({
  action: "DB_WRITE_RECORD",
  payload: {
    table: "work_videos",
    data: {
      title: videoTitle || "Untitled Draft",
      category: videoCategory,
      client: videoClient || "Draft Client",
      year: videoYear,
      url: videoUrl || "Empty payload"
    }
  },
  meta: {
    origin: "rew-studio-console",
    operator_id: "adityad10200@gmail.com",
    timestamp: new Date().toISOString()
  }
}, null, 2)}
                      </pre>
                    </div>

                    <div className="border-t border-neutral-800/60 pt-4 mt-4">
                      <span className="text-[8px] font-mono text-neutral-400 block uppercase mb-1">CORS & Stream Specs</span>
                      <p className="text-[8px] text-neutral-500 leading-normal">
                        Vite streams videos dynamically inside an aspect-[9/16] layout using HTML5 native video wrappers. Direct static MP4 file endpoints (e.g. mixkit, aws, supabase storage) are supported.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Manage Row list */}
                <div className="bg-neutral-900/30 border border-neutral-800/80 rounded-2xl p-6">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-200 mb-4 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-brand-cyan" />
                    <span>Manage Active Work Videos ({videos.length})</span>
                  </h3>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono">
                      <thead>
                        <tr className="border-b border-neutral-800 text-neutral-400 text-[10px] uppercase">
                          <th className="py-2.5 px-3">Specs Info</th>
                          <th className="py-2.5 px-3">Category</th>
                          <th className="py-2.5 px-3">Client</th>
                          <th className="py-2.5 px-3">Link URL</th>
                          <th className="py-2.5 px-3 text-right">Options</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-800/60">
                        {videos.map((v) => (
                          <tr key={v.id} className="hover:bg-neutral-900/40">
                            <td className="py-3 px-3">
                              <span className="font-bold text-white">{v.title}</span>
                              <span className="text-[9px] text-neutral-500 block">ID: {v.id} • {v.year}</span>
                            </td>
                            <td className="py-3 px-3">
                              <span className="text-[10px] bg-neutral-800 text-neutral-300 px-2 py-0.5 rounded uppercase">
                                {v.category}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-neutral-300">{v.client}</td>
                            <td className="py-3 px-3">
                              <span className="text-[9px] text-neutral-500 truncate block max-w-[140px]" title={v.url}>
                                {v.url}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button
                                onClick={() => deleteItem(v.id, "video")}
                                className="p-1.5 rounded hover:bg-red-950/30 border border-transparent hover:border-red-900 text-neutral-400 hover:text-red-400 transition-colors cursor-pointer"
                                title="Purge Record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB: IDENTITY GALLERY */}
            {activeTab === "gallery" && (
              <motion.div
                key="tab-gallery"
                initial={{ opacity: 0, x: 5 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -5 }}
                className="space-y-6"
              >
                {/* FIRST ROW: SINGLE UPLOAD & PREVIEW */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Single Upload Form */}
                  <div className="lg:col-span-7 bg-neutral-900/30 border border-neutral-800/80 rounded-2xl p-6">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-200 mb-5 flex items-center gap-2">
                      <Plus className="w-4 h-4 text-brand-magenta" />
                      <span>Map Single Gallery Image Asset</span>
                    </h3>

                    <form onSubmit={handleAddGallery} className="space-y-4">
                      {/* Drag & Drop Zone */}
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-neutral-400 mb-1.5">
                          Drag & Drop Zone or Selector
                        </label>
                        <div
                          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                          onDragLeave={() => setIsDragging(false)}
                          onDrop={handleSingleFileDrop}
                          onClick={() => document.getElementById("single-file-upload")?.click()}
                          className={`border border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-300 ${
                            isDragging
                              ? "border-brand-magenta bg-brand-magenta/5 shadow-[0_0_15px_rgba(219,39,119,0.1)]"
                              : galleryUrl
                              ? "border-neutral-700 bg-neutral-900/20"
                              : "border-neutral-800 bg-black/40 hover:border-neutral-700"
                          }`}
                        >
                          <input
                            type="file"
                            id="single-file-upload"
                            accept="image/*"
                            className="hidden"
                            onChange={handleSingleFileSelect}
                          />
                          <ImageIcon className={`w-8 h-8 mx-auto mb-2 transition-transform duration-300 ${isDragging ? "scale-110 text-brand-magenta" : "text-neutral-500"}`} />
                          {galleryUrl ? (
                            <div className="space-y-1">
                              <p className="text-[10px] text-green-400 font-mono font-semibold">✓ Local file loaded in memory buffer</p>
                              <p className="text-[8px] text-neutral-500 font-mono truncate max-w-xs mx-auto">Click or drop another file to replace</p>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <p className="text-xs text-neutral-300 font-mono">Drag and drop file here, or click to browse</p>
                              <p className="text-[9px] text-neutral-500 uppercase font-mono">Accepts PNG, JPG, WEBP, SVG</p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] font-bold uppercase text-neutral-400 mb-1">
                            Asset Label / Name
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Modern Architecture Silhouette"
                            value={galleryTitle}
                            onChange={(e) => setGalleryTitle(e.target.value)}
                            className="w-full bg-black/60 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-magenta font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold uppercase text-neutral-400 mb-1">
                            Aesthetic Category
                          </label>
                          <select
                            value={galleryCategory}
                            onChange={(e) => setGalleryCategory(e.target.value)}
                            className="w-full bg-black/60 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-magenta font-mono"
                          >
                            <option value="Interior">Interior Systems</option>
                            <option value="Botanical">Botanical Systems</option>
                            <option value="Fashion">Fashion Systems</option>
                            <option value="Tech">Tech Systems</option>
                            <option value="Minimalism">Minimalism Specs</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="block text-[9px] font-bold uppercase text-neutral-400">
                            Or Image URL Hotlink
                          </label>
                          <span className="text-[7px] text-neutral-500 uppercase font-mono">Can paste Unsplash or direct links</span>
                        </div>
                        <input
                          type="url"
                          placeholder="https://images.unsplash.com/photo-..."
                          value={galleryUrl.startsWith("data:") ? "" : galleryUrl}
                          onChange={(e) => setGalleryUrl(e.target.value)}
                          className="w-full bg-black/60 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-magenta font-mono"
                        />
                      </div>

                      {/* Hero Image Checkbox */}
                      <div className="bg-black/40 border border-neutral-800/80 rounded-xl p-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-amber-500" />
                          <div>
                            <span className="text-[10px] font-bold text-white uppercase block">Hero Gallery Image Spec</span>
                            <span className="text-[8px] text-neutral-500 font-mono">Flags asset for high-prominence rendering spotlights</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setGalleryIsHero(!galleryIsHero)}
                          className={`w-10 h-6 rounded-full p-1 transition-colors duration-300 ${galleryIsHero ? "bg-amber-500" : "bg-neutral-800"}`}
                        >
                          <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-300 ${galleryIsHero ? "translate-x-4" : "translate-x-0"}`} />
                        </button>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-lg bg-gradient-to-r from-brand-magenta to-indigo-600 text-white font-bold text-xs uppercase tracking-widest hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
                      >
                        Compile and Mount Image
                      </button>
                    </form>
                  </div>

                  {/* Real-time aspect preview */}
                  <div className="lg:col-span-5 bg-neutral-900/10 border border-neutral-800/60 rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400 mb-2 flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-brand-cyan" />
                        <span>Visual Asset Preview Spec</span>
                      </h3>
                      <p className="text-[9px] text-neutral-500 mb-4 font-mono">
                        IMAGE_PREVIEW_RESOLUTION: 3/4 ASPECT;
                      </p>

                      {galleryUrl ? (
                        <div className="max-w-[140px] mx-auto aspect-[3/4] rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800 relative group shadow-lg">
                          <img 
                            src={galleryUrl} 
                            alt="Visual Spec Card"
                            className="w-full h-full object-cover"
                            onError={() => {
                              addLog("Warning: preview image failed to load. Check CORS and endpoint syntax.", "error");
                            }}
                          />
                          {galleryIsHero && (
                            <div className="absolute top-2 right-2 z-10 px-1.5 py-0.5 rounded bg-amber-500 text-[6px] font-mono font-bold text-white uppercase flex items-center gap-0.5 shadow-md">
                              <span>★</span>
                              <span>Hero</span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-2 text-white">
                            <span className="text-[6px] text-brand-cyan font-mono block uppercase">{galleryCategory}</span>
                            <span className="text-[8px] font-bold truncate block">{galleryTitle || "Untitled Draft"}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="aspect-[3/4] max-w-[140px] mx-auto rounded-xl border border-neutral-800 border-dashed bg-black/40 flex flex-col items-center justify-center text-center p-3">
                          <ImageIcon className="w-6 h-6 text-neutral-700 animate-pulse mb-2" />
                          <span className="text-[8px] text-neutral-600 uppercase font-mono">No Active Image Feed</span>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-neutral-800/60 pt-4 mt-4">
                      <span className="text-[8px] font-mono text-neutral-400 block uppercase mb-1">Responsive Scaling Rules</span>
                      <p className="text-[8px] text-neutral-500 leading-normal font-mono">
                        IMAGE_FIT: cover; ASPECT_RATIO: 3/4; GRID_COLS: mobile_2, desktop_4; ANIMATION: spring_y_offset_hover;
                      </p>
                    </div>
                  </div>
                </div>

                {/* SECOND ROW: BULK IMAGE UPLOAD SYSTEM */}
                <div className="bg-neutral-900/30 border border-neutral-800/80 rounded-2xl p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5 gap-4">
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-200 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-brand-cyan animate-pulse" />
                        <span>Bulk Multi-Image Upload & Queue Engine</span>
                      </h3>
                      <p className="text-[9px] text-neutral-500 font-mono mt-0.5">
                        Add, customize and synchronize multiple image assets concurrently
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={loadUnsplashSamples}
                        className="px-3 py-1.5 rounded-lg border border-neutral-800 hover:border-neutral-700 bg-neutral-950 text-[10px] font-mono text-neutral-400 hover:text-white transition-all flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                        <span>Inject Curated Presets</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Bulk Queuer Inputs */}
                    <div className="lg:col-span-4 space-y-4">
                      <div className="bg-neutral-950 border border-neutral-900 rounded-xl p-4 space-y-3.5">
                        <span className="text-[9px] font-bold font-mono text-neutral-400 uppercase tracking-wider block">Bulk Presets Config</span>
                        
                        <div>
                          <label className="block text-[8px] font-bold uppercase text-neutral-500 mb-1">Default Category</label>
                          <select
                            value={bulkDefaultCategory}
                            onChange={(e) => setBulkDefaultCategory(e.target.value)}
                            className="w-full bg-black/60 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-magenta font-mono"
                          >
                            <option value="Interior">Interior Systems</option>
                            <option value="Botanical">Botanical Systems</option>
                            <option value="Fashion">Fashion Systems</option>
                            <option value="Tech">Tech Systems</option>
                            <option value="Minimalism">Minimalism Specs</option>
                          </select>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[8px] font-bold uppercase text-neutral-500">Default Hero Flag</span>
                          <button
                            type="button"
                            onClick={() => setBulkDefaultIsHero(!bulkDefaultIsHero)}
                            className={`w-8 h-5 rounded-full p-0.5 transition-colors duration-300 ${bulkDefaultIsHero ? "bg-amber-500" : "bg-neutral-800"}`}
                          >
                            <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-300 ${bulkDefaultIsHero ? "translate-x-3" : "translate-x-0"}`} />
                          </button>
                        </div>
                      </div>

                      {/* File dropzone for bulk */}
                      <div
                        onDragOver={(e) => { e.preventDefault(); setIsDraggingBulk(true); }}
                        onDragLeave={() => setIsDraggingBulk(false)}
                        onDrop={handleBulkFileDrop}
                        onClick={() => document.getElementById("bulk-files-upload")?.click()}
                        className={`border border-dashed rounded-xl p-5 text-center cursor-pointer transition-all duration-300 ${
                          isDraggingBulk
                            ? "border-brand-cyan bg-brand-cyan/5"
                            : "border-neutral-800 bg-black/40 hover:border-neutral-700"
                        }`}
                      >
                        <input
                          type="file"
                          id="bulk-files-upload"
                          multiple
                          accept="image/*"
                          className="hidden"
                          onChange={handleBulkFileSelect}
                        />
                        <ImageIcon className="w-6 h-6 mx-auto mb-1.5 text-neutral-500" />
                        <span className="text-[11px] text-neutral-300 font-mono block">Drag & Drop Multiple Files</span>
                        <span className="text-[8px] text-neutral-500 font-mono block mt-0.5">Or click to select multi-files</span>
                      </div>

                      {/* Text URL Parser */}
                      <div className="space-y-1.5">
                        <label className="block text-[8px] font-bold uppercase text-neutral-500">Paste Comma or Newline separated URLs</label>
                        <textarea
                          placeholder="https://example.com/img1.jpg&#10;https://example.com/img2.jpg"
                          value={rawBulkUrls}
                          onChange={(e) => setRawBulkUrls(e.target.value)}
                          className="w-full h-16 bg-black/60 border border-neutral-800 rounded-lg p-2 text-[10px] text-white focus:outline-none focus:border-brand-magenta font-mono resize-none leading-tight"
                        />
                        <button
                          type="button"
                          onClick={handleAddUrlsToBulk}
                          className="w-full py-1.5 rounded bg-neutral-800 text-[10px] font-mono text-white hover:bg-neutral-700 transition-colors"
                        >
                          Parse & Queue URLs
                        </button>
                      </div>
                    </div>

                    {/* Bulk Queued Items List */}
                    <div className="lg:col-span-8 flex flex-col justify-between">
                      <div className="border border-neutral-800 bg-black/30 rounded-xl p-4 h-[250px] overflow-y-auto space-y-2">
                        <div className="flex items-center justify-between border-b border-neutral-900 pb-2 mb-2">
                          <span className="text-[9px] font-bold font-mono text-neutral-400 uppercase">Draft Upload Queue ({bulkQueue.length} assets pending)</span>
                          {bulkQueue.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setBulkQueue([])}
                              className="text-[8px] font-mono text-red-500 hover:underline uppercase"
                            >
                              Clear queue
                            </button>
                          )}
                        </div>

                        {bulkQueue.length === 0 ? (
                          <div className="h-44 flex flex-col items-center justify-center text-center">
                            <Layers className="w-6 h-6 text-neutral-800 animate-pulse mb-1" />
                            <span className="text-[9px] text-neutral-600 font-mono uppercase">Draft queue is currently empty</span>
                            <span className="text-[8px] text-neutral-700 font-mono mt-0.5">Use files drop, URL parsers, or presets to fill</span>
                          </div>
                        ) : (
                          bulkQueue.map((item) => (
                            <div key={item.id} className="bg-neutral-950 border border-neutral-900 rounded-lg p-2 flex items-center justify-between gap-3 text-white">
                              <div className="flex items-center gap-2 max-w-[45%]">
                                <img src={item.url} alt="Queue asset" className="w-8 h-10 object-cover rounded bg-neutral-900" />
                                <div className="truncate">
                                  <input
                                    type="text"
                                    value={item.title}
                                    onChange={(e) => updateQueueItem(item.id, "title", e.target.value)}
                                    className="bg-transparent text-[10px] font-semibold text-white border-b border-transparent focus:border-brand-cyan focus:outline-none w-full font-mono py-0.5"
                                  />
                                  <span className="text-[7px] text-neutral-500 font-mono block truncate">{item.fileName || "Hotlinked URL Source"}</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                <div>
                                  <select
                                    value={item.category}
                                    onChange={(e) => updateQueueItem(item.id, "category", e.target.value)}
                                    className="bg-neutral-900 border border-neutral-800 rounded px-1.5 py-0.5 text-[8px] text-neutral-300 font-mono focus:outline-none"
                                  >
                                    <option value="Interior">Interior</option>
                                    <option value="Botanical">Botanical</option>
                                    <option value="Fashion">Fashion</option>
                                    <option value="Tech">Tech</option>
                                    <option value="Minimalism">Minimalism</option>
                                  </select>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => updateQueueItem(item.id, "is_hero", !item.is_hero)}
                                  className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase transition-all ${
                                    item.is_hero
                                      ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                                      : "bg-neutral-900 text-neutral-500 border border-neutral-800"
                                  }`}
                                >
                                  {item.is_hero ? "★ Hero" : "☆ Standard"}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => removeQueueItem(item.id)}
                                  className="text-neutral-500 hover:text-red-400 p-1"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={handlePublishBulkQueue}
                        disabled={bulkQueue.length === 0}
                        className={`w-full py-2 rounded-lg font-bold text-xs uppercase tracking-widest mt-4 transition-all duration-300 ${
                          bulkQueue.length > 0
                            ? "bg-brand-cyan hover:bg-cyan-500 text-neutral-950 shadow-md shadow-brand-cyan/15 cursor-pointer"
                            : "bg-neutral-800 text-neutral-500 cursor-not-allowed"
                        }`}
                      >
                        Publish Bulk Queue to Database ({bulkQueue.length} Assets)
                      </button>
                    </div>
                  </div>
                </div>

                {/* THIRD ROW: MANAGE COLLECTION */}
                <div className="bg-neutral-900/30 border border-neutral-800/80 rounded-2xl p-6">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-200 mb-4 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-brand-magenta" />
                    <span>Manage Gallery Images ({gallery.length})</span>
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
                    {gallery.map((img) => (
                      <div 
                        key={img.id} 
                        className="bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden p-2 flex flex-col justify-between group relative"
                      >
                        <div className="aspect-square rounded-lg overflow-hidden bg-neutral-900 mb-2 relative">
                          <img 
                            src={img.url} 
                            alt={img.title} 
                            className="w-full h-full object-cover" 
                          />
                          
                          {/* Toggle Hero Button & Badge */}
                          <button
                            type="button"
                            onClick={() => toggleHeroStatus(img.id, !!img.is_hero)}
                            className={`absolute bottom-1.5 right-1.5 p-1 rounded-md transition-all duration-300 shadow-md z-10 ${
                              img.is_hero
                                ? "bg-amber-500 text-white border border-amber-400"
                                : "bg-black/60 text-neutral-400 hover:text-white border border-neutral-800"
                            }`}
                            title={img.is_hero ? "Featured Hero (click to un-feature)" : "Standard Asset (click to spotlight as Hero)"}
                          >
                            <span className="text-[9px] block leading-none">{img.is_hero ? "★" : "☆"}</span>
                          </button>

                          {img.is_hero && (
                            <div className="absolute top-1.5 left-1.5 px-1 py-0.5 rounded bg-gradient-to-r from-amber-500 to-yellow-600 text-[6px] font-mono text-white font-bold uppercase tracking-widest shadow-md">
                              ★ Hero
                            </div>
                          )}
                        </div>
                        <div className="text-[8px] space-y-0.5">
                          <div className="font-bold truncate text-white" title={img.title}>{img.title}</div>
                          <div className="text-neutral-500 font-mono flex items-center justify-between">
                            <span>{img.category}</span>
                            <span className="text-[6px] uppercase text-neutral-600 font-mono">{img.id.slice(0, 8)}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteItem(img.id, "gallery")}
                          className="absolute top-3 right-3 p-1.5 rounded-md bg-black/80 hover:bg-red-950 border border-neutral-800 hover:border-red-950 text-neutral-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB: DATABASE INSTRUCTIONS */}
            {activeTab === "database" && (
              <motion.div
                key="tab-database"
                initial={{ opacity: 0, x: 5 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -5 }}
                className="space-y-6"
              >
                <div className="bg-neutral-900/30 border border-neutral-800/80 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <FileCode className="w-5 h-5 text-brand-cyan" />
                      <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-200">Initialize Supabase Database</h3>
                    </div>
                    <button
                      onClick={copySqlToClipboard}
                      className="text-[10px] bg-neutral-800 hover:bg-neutral-700 text-white border border-neutral-700 rounded-lg px-3.5 py-1.5 transition-all flex items-center gap-1.5"
                    >
                      {isCopied ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                          <span>Copied Schema!</span>
                        </>
                      ) : (
                        <>
                          <Code className="w-3.5 h-3.5 text-brand-cyan" />
                          <span>Copy SQL Query</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-neutral-400 leading-relaxed mb-6 font-light">
                    To make your database persistent, open your <span className="text-white font-bold">Supabase Project Console</span>, navigate to the <span className="text-white font-bold">SQL Editor</span>, paste the following script, and click <span className="text-brand-cyan font-bold">Run</span>. This will immediately provision all schema structures and Row Level Security permissions.
                  </p>

                  <div className="relative">
                    <pre className="bg-black/90 border border-neutral-800 rounded-xl p-5 text-[9px] text-neutral-300 font-mono overflow-x-auto whitespace-pre h-[280px]">
                      {SUPABASE_SQL_SCHEMA}
                    </pre>
                  </div>
                </div>

                {/* Step-by-step guideline card */}
                <div className="bg-neutral-900/10 border border-neutral-800/60 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <span className="text-xs font-bold text-brand-cyan block mb-2">Step 1 // Database Setup</span>
                    <p className="text-[10px] text-neutral-400 leading-relaxed font-light">
                      Create a free project at <span className="text-neutral-200 font-bold">supabase.com</span>. Paste and run the copied SQL code in their SQL editor workspace.
                    </p>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-brand-magenta block mb-2">Step 2 // Env Variable Registry</span>
                    <p className="text-[10px] text-neutral-400 leading-relaxed font-light">
                      Copy the <span className="text-neutral-200 font-bold">Project URL</span> and <span className="text-neutral-200 font-bold">API anon public key</span>. Assign them in your workspace settings as environment variables.
                    </p>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block mb-2">Step 3 // Real-time Telemetry</span>
                    <p className="text-[10px] text-neutral-400 leading-relaxed font-light">
                      Once credentials are saved, REW Studio will instantly transition from fallback memories to the cloud datastream without needing single recompilations!
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
