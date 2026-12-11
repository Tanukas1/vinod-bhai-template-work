'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  GRAPHIC_TEMPLATES,
  INITIAL_SAVED_PROJECTS,
  TEMPLATE_COLLECTIONS,
  VIDEO_TEMPLATES,
  type GraphicTemplate,
  type SavedProject,
  type TemplateCollection,
  type VideoTemplate,
} from '@/data/platformData';

const STORAGE_KEYS = {
  projects: 'aurel_saved_projects_v1',
  favorites: 'aurel_favorite_templates_v1',
  adminGraphic: 'aurel_admin_graphic_v1',
  adminVideo: 'aurel_admin_video_v1',
  collections: 'aurel_collections_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota exceeded gracefully in demo client mode
  }
}

export function usePlatformStore() {
  const [hydrated, setHydrated] = useState(false);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>(INITIAL_SAVED_PROJECTS);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([
    'g-maison-nocturne',
    'v-villa-golden-reel',
  ]);
  const [customGraphicTemplates, setCustomGraphicTemplates] = useState<GraphicTemplate[]>([]);
  const [customVideoTemplates, setCustomVideoTemplates] = useState<VideoTemplate[]>([]);
  const [collections, setCollections] = useState<TemplateCollection[]>(TEMPLATE_COLLECTIONS);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setSavedProjects(readStorage(STORAGE_KEYS.projects, INITIAL_SAVED_PROJECTS));
      setFavoriteIds(readStorage(STORAGE_KEYS.favorites, ['g-maison-nocturne', 'v-villa-golden-reel']));
      setCustomGraphicTemplates(readStorage(STORAGE_KEYS.adminGraphic, []));
      setCustomVideoTemplates(readStorage(STORAGE_KEYS.adminVideo, []));
      setCollections(readStorage(STORAGE_KEYS.collections, TEMPLATE_COLLECTIONS));
      setHydrated(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  // Merge custom admin overrides with built-in templates cleanly
  const allGraphicTemplates = (() => {
    const map = new Map<string, GraphicTemplate>();
    for (const tpl of GRAPHIC_TEMPLATES) map.set(tpl.id, tpl);
    for (const custom of customGraphicTemplates) map.set(custom.id, custom);
    return Array.from(map.values());
  })();

  const allVideoTemplates = (() => {
    const map = new Map<string, VideoTemplate>();
    for (const tpl of VIDEO_TEMPLATES) map.set(tpl.id, tpl);
    for (const custom of customVideoTemplates) map.set(custom.id, custom);
    return Array.from(map.values());
  })();

  const publishedGraphicTemplates = allGraphicTemplates.filter((t) => t.published);
  const publishedVideoTemplates = allVideoTemplates.filter((t) => t.published);

  const toggleFavorite = useCallback((id: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      writeStorage(STORAGE_KEYS.favorites, next);
      return next;
    });
  }, []);

  const saveProject = useCallback((project: SavedProject) => {
    setSavedProjects((prev) => {
      const exists = prev.some((p) => p.id === project.id);
      const next = exists
        ? prev.map((p) => (p.id === project.id ? project : p))
        : [project, ...prev];
      writeStorage(STORAGE_KEYS.projects, next);
      return next;
    });
  }, []);

  const deleteProject = useCallback((id: string) => {
    setSavedProjects((prev) => {
      const next = prev.filter((p) => p.id !== id);
      writeStorage(STORAGE_KEYS.projects, next);
      return next;
    });
  }, []);

  const upsertGraphicTemplate = useCallback((tpl: GraphicTemplate) => {
    setCustomGraphicTemplates((prev) => {
      const exists = prev.some((t) => t.id === tpl.id);
      const next = exists ? prev.map((t) => (t.id === tpl.id ? tpl : t)) : [tpl, ...prev];
      writeStorage(STORAGE_KEYS.adminGraphic, next);
      return next;
    });
  }, []);

  const upsertVideoTemplate = useCallback((tpl: VideoTemplate) => {
    setCustomVideoTemplates((prev) => {
      const exists = prev.some((t) => t.id === tpl.id);
      const next = exists ? prev.map((t) => (t.id === tpl.id ? tpl : t)) : [tpl, ...prev];
      writeStorage(STORAGE_KEYS.adminVideo, next);
      return next;
    });
  }, []);

  const deleteCustomTemplate = useCallback((kind: 'graphic' | 'video', id: string) => {
    if (kind === 'graphic') {
      setCustomGraphicTemplates((prev) => {
        const next = prev.filter((t) => t.id !== id);
        writeStorage(STORAGE_KEYS.adminGraphic, next);
        return next;
      });
    } else {
      setCustomVideoTemplates((prev) => {
        const next = prev.filter((t) => t.id !== id);
        writeStorage(STORAGE_KEYS.adminVideo, next);
        return next;
      });
    }
  }, []);

  const addCollection = useCallback((col: TemplateCollection) => {
    setCollections((prev) => {
      const next = [col, ...prev];
      writeStorage(STORAGE_KEYS.collections, next);
      return next;
    });
  }, []);

  return {
    hydrated,
    savedProjects,
    favoriteIds,
    allGraphicTemplates,
    allVideoTemplates,
    publishedGraphicTemplates,
    publishedVideoTemplates,
    collections,
    toggleFavorite,
    saveProject,
    deleteProject,
    upsertGraphicTemplate,
    upsertVideoTemplate,
    deleteCustomTemplate,
    addCollection,
  };
}
