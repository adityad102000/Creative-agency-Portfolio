import { createClient } from "@supabase/supabase-js";

// Types for our database objects
export interface WorkVideo {
  id: string;
  title: string;
  category: string;
  client: string;
  year: string;
  url: string;
  created_at?: string;
}

export interface GalleryImage {
  id: string;
  title: string;
  url: string;
  category: string;
  is_hero?: boolean;
  created_at?: string;
}

// Check for Supabase environment variables
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

// Only initialize Supabase if credentials are provided and valid
const isConfigured = !!(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== "https://your-supabase-project.supabase.co" &&
  supabaseAnonKey !== "your-anon-public-key"
);

export const supabase = isConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null;

// Initial state for fallback local storage
const DEFAULT_VIDEOS: WorkVideo[] = [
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

const DEFAULT_GALLERY: GalleryImage[] = [
  {
    id: "g1",
    title: "Sleek Chair in Aether",
    url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&q=80",
    category: "Interior",
    is_hero: true
  },
  {
    id: "g2",
    title: "Cybernetic Flora",
    url: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=600&q=80",
    category: "Botanical",
    is_hero: false
  },
  {
    id: "g3",
    title: "Vaporwave Portrait",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&q=80",
    category: "Fashion",
    is_hero: false
  },
  {
    id: "g4",
    title: "Matter UI Interface",
    url: "https://images.unsplash.com/photo-1544256718-3bcf237f3974?w=600&q=80",
    category: "Tech",
    is_hero: true
  }
];

// Helper to initialize local storage
export function getStoredItem<T extends { id: string }>(key: string, defaults: T[]): T[] {
  try {
    const data = localStorage.getItem(key);
    let items: T[] = data ? JSON.parse(data) : defaults;
    
    // Auto-heal duplicate or missing IDs
    const seen = new Set<string>();
    let changed = false;
    items = items.map((item) => {
      if (!item.id || seen.has(item.id)) {
        changed = true;
        const prefix = key.includes("video") ? "mv" : "g";
        return {
          ...item,
          id: `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
        };
      }
      seen.add(item.id);
      return item;
    });

    if (changed || !data) {
      try {
        localStorage.setItem(key, JSON.stringify(items));
      } catch (e) {
        console.error("Failed to save auto-healed items", e);
      }
    }
    return items;
  } catch (e) {
    return defaults;
  }
}

export function setStoredItem<T>(key: string, items: T[]): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    return true;
  } catch (e) {
    console.error("Failed to save to local storage", e);
    return false;
  }
}

// High-level API for Fetching Work Videos
export async function fetchWorkVideos(): Promise<WorkVideo[]> {
  if (supabase) {
    try {
      // 1. Try to fetch from the JSON assets table (json_assets) first
      try {
        const { data: jsonData, error: jsonError } = await supabase
          .from("json_assets")
          .select("*")
          .eq("type", "video")
          .order("created_at", { ascending: false });

        if (!jsonError && jsonData && jsonData.length > 0) {
          return jsonData.map(item => ({
            id: item.id,
            title: item.asset_data?.title || "",
            category: item.asset_data?.category || "",
            client: item.asset_data?.client || "",
            year: item.asset_data?.year || "",
            url: item.asset_data?.url || "",
            created_at: item.created_at
          })) as WorkVideo[];
        }
      } catch (e) {
        console.warn("json_assets video fetch failed, trying relational table...", e);
      }

      // 2. Fallback to relational work_videos table
      const { data, error } = await supabase
        .from("work_videos")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (data && data.length > 0) {
        return data as WorkVideo[];
      }
    } catch (err) {
      console.warn("Supabase fetch failed, falling back to localStorage", err);
    }
  }
  return getStoredItem<WorkVideo>("rew_work_videos", DEFAULT_VIDEOS);
}

// High-level API for Fetching Gallery Images
export async function fetchGalleryImages(): Promise<GalleryImage[]> {
  if (supabase) {
    try {
      // 1. Try to fetch from the JSON assets table (json_assets) first
      try {
        const { data: jsonData, error: jsonError } = await supabase
          .from("json_assets")
          .select("*")
          .eq("type", "image")
          .order("created_at", { ascending: false });

        if (!jsonError && jsonData && jsonData.length > 0) {
          return jsonData.map(item => ({
            id: item.id,
            title: item.asset_data?.title || "",
            url: item.asset_data?.url || "",
            category: item.asset_data?.category || "",
            is_hero: !!item.asset_data?.is_hero,
            created_at: item.created_at
          })) as GalleryImage[];
        }
      } catch (e) {
        console.warn("json_assets image fetch failed, trying relational table...", e);
      }

      // 2. Fallback to relational gallery_images table
      const { data, error } = await supabase
        .from("gallery_images")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (data && data.length > 0) {
        return data as GalleryImage[];
      }
    } catch (err) {
      console.warn("Supabase fetch failed, falling back to localStorage", err);
    }
  }
  return getStoredItem<GalleryImage>("rew_gallery_images", DEFAULT_GALLERY);
}

// High-level API for Uploading/Saving Work Video
export async function saveWorkVideo(video: Omit<WorkVideo, "id">): Promise<WorkVideo> {
  const newVideo: WorkVideo = {
    ...video,
    id: `mv_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    created_at: new Date().toISOString()
  };

  if (supabase) {
    let savedToSupabase = false;
    
    // 1. Try to insert into json_assets table (JSON format)
    try {
      const { error: jsonError } = await supabase
        .from("json_assets")
        .insert([{
          id: newVideo.id,
          type: "video",
          asset_data: {
            title: video.title,
            category: video.category,
            client: video.client,
            year: video.year,
            url: video.url
          }
        }]);
      if (!jsonError) {
        savedToSupabase = true;
      }
    } catch (e) {
      console.warn("Failed to insert into json_assets table, trying work_videos...", e);
    }

    // 2. Try to insert into standard work_videos table as well
    try {
      const { data, error } = await supabase
        .from("work_videos")
        .insert([{
          title: video.title,
          category: video.category,
          client: video.client,
          year: video.year,
          url: video.url
        }])
        .select();

      if (!error && data && data[0]) {
        savedToSupabase = true;
        newVideo.id = data[0].id;
        newVideo.created_at = data[0].created_at;
      }
    } catch (err) {
      console.warn("Failed to insert into work_videos table", err);
    }

    if (savedToSupabase) {
      return newVideo;
    }
  }

  const existing = getStoredItem<WorkVideo>("rew_work_videos", DEFAULT_VIDEOS);
  const updated = [newVideo, ...existing];
  setStoredItem("rew_work_videos", updated);
  return newVideo;
}

// High-level API for Uploading/Saving Gallery Image
export async function saveGalleryImage(image: Omit<GalleryImage, "id">): Promise<GalleryImage> {
  const newImage: GalleryImage = {
    ...image,
    id: `g_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    created_at: new Date().toISOString()
  };

  if (supabase) {
    let savedToSupabase = false;

    // 1. Try to insert into json_assets table (JSON format)
    try {
      const { error: jsonError } = await supabase
        .from("json_assets")
        .insert([{
          id: newImage.id,
          type: "image",
          asset_data: {
            title: image.title,
            url: image.url,
            category: image.category,
            is_hero: !!image.is_hero
          }
        }]);
      if (!jsonError) {
        savedToSupabase = true;
      }
    } catch (e) {
      console.warn("Failed to insert into json_assets table, trying gallery_images...", e);
    }

    // 2. Try to insert into standard gallery_images table
    try {
      const { data, error } = await supabase
        .from("gallery_images")
        .insert([{
          title: image.title,
          url: image.url,
          category: image.category,
          is_hero: !!image.is_hero
        }])
        .select();

      if (!error && data && data[0]) {
        savedToSupabase = true;
        newImage.id = data[0].id;
        newImage.created_at = data[0].created_at;
      }
    } catch (err) {
      console.warn("Failed to insert into gallery_images table", err);
    }

    if (savedToSupabase) {
      return newImage;
    }
  }

  const existing = getStoredItem<GalleryImage>("rew_gallery_images", DEFAULT_GALLERY);
  const updated = [newImage, ...existing];
  setStoredItem("rew_gallery_images", updated);
  return newImage;
}

// High-level API for Saving Multiple Gallery Images (Bulk)
export async function saveGalleryImagesBulk(images: Omit<GalleryImage, "id">[]): Promise<GalleryImage[]> {
  const newImages: GalleryImage[] = images.map((image, idx) => ({
    ...image,
    id: `g_${Date.now()}_${idx}_${Math.random().toString(36).substring(2, 9)}`,
    created_at: new Date().toISOString()
  }));

  if (supabase) {
    let savedToSupabase = false;

    // 1. Try to insert bulk into json_assets table
    try {
      const jsonRecords = newImages.map(img => ({
        id: img.id,
        type: "image",
        asset_data: {
          title: img.title,
          url: img.url,
          category: img.category,
          is_hero: !!img.is_hero
        }
      }));
      const { error: jsonError } = await supabase
        .from("json_assets")
        .insert(jsonRecords);
      if (!jsonError) {
        savedToSupabase = true;
      }
    } catch (e) {
      console.warn("Failed bulk insert into json_assets, trying gallery_images...", e);
    }

    // 2. Try to insert bulk into standard gallery_images table
    try {
      const { data, error } = await supabase
        .from("gallery_images")
        .insert(images.map(image => ({
          title: image.title,
          url: image.url,
          category: image.category,
          is_hero: !!image.is_hero
        })))
        .select();

      if (!error && data && data.length > 0) {
        savedToSupabase = true;
        return data as GalleryImage[];
      }
    } catch (err) {
      console.warn("Failed bulk insert into gallery_images table", err);
    }

    if (savedToSupabase) {
      return newImages;
    }
  }

  const existing = getStoredItem<GalleryImage>("rew_gallery_images", DEFAULT_GALLERY);
  const updated = [...newImages, ...existing];
  setStoredItem("rew_gallery_images", updated);
  return newImages;
}

// SQL helper for manual schema creation in Supabase Console
export const SUPABASE_SQL_SCHEMA = `-- Execute this SQL script in your Supabase SQL Editor to initialize tables:

-- Create the json_assets table to store rich media JSON objects
CREATE TABLE IF NOT EXISTS json_assets (
  id VARCHAR(255) PRIMARY KEY,
  type VARCHAR(50) NOT NULL, -- 'image' or 'video'
  asset_data JSONB NOT NULL, -- stores the full asset details in JSON format
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create the work_videos table
CREATE TABLE IF NOT EXISTS work_videos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  client TEXT NOT NULL,
  year TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create the gallery_images table
CREATE TABLE IF NOT EXISTS gallery_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  category TEXT NOT NULL,
  is_hero BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable row-level security (optional, can adjust for public read/write or authenticated)
ALTER TABLE json_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;

-- Allow public read-write for demo app
CREATE POLICY "Allow public read-write for demo app" 
ON json_assets FOR ALL 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow public read-write for demo app" 
ON work_videos FOR ALL 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow public read-write for demo app" 
ON gallery_images FOR ALL 
USING (true) 
WITH CHECK (true);
`;

export function getSupabaseStatus() {
  return {
    isConfigured,
    supabaseUrl: supabaseUrl || "Not set",
    hasAnonKey: !!supabaseAnonKey
  };
}
