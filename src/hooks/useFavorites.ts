import { useCallback, useEffect, useState } from "react";

export type FavoriteAnime = {
  id: string;
  title: string;
  image: string;
  rating: number;
  genre: string;
  year: number;
  episodes?: number;
  type?: "anime" | "movie" | "tv";
  addedAt: number;
};

const STORAGE_KEY = "anime-flow:favorites";
const CHANGE_EVENT = "anime-flow:favorites-changed";

const readFavorites = (): FavoriteAnime[] => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (!value) return [];
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is FavoriteAnime =>
      item && typeof item.id === "string" && typeof item.title === "string"
    );
  } catch {
    return [];
  }
};

const writeFavorites = (favorites: FavoriteAnime[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<FavoriteAnime[]>([]);

  useEffect(() => {
    const refresh = () => setFavorites(readFavorites());
    refresh();
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const isFavorite = useCallback((id: string) => favorites.some((item) => item.id === id), [favorites]);

  const toggleFavorite = useCallback((anime: Omit<FavoriteAnime, "addedAt">) => {
    const current = readFavorites();
    const exists = current.some((item) => item.id === anime.id);
    const next = exists
      ? current.filter((item) => item.id !== anime.id)
      : [...current, { ...anime, addedAt: Date.now() }];
    writeFavorites(next);
    setFavorites(next);
    return !exists;
  }, []);

  const removeFavorite = useCallback((id: string) => {
    const next = readFavorites().filter((item) => item.id !== id);
    writeFavorites(next);
    setFavorites(next);
  }, []);

  return { favorites, isFavorite, toggleFavorite, removeFavorite };
};
