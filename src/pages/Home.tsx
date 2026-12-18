import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { AnimeCard } from "@/components/AnimeCard";
import { HeroSection } from "@/components/HeroSection";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, TrendingUp, Star, Clock } from "lucide-react";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface Anime {
  id: string;
  title: string;
  image: string;
  rating?: number;
  genre?: string;
  episodes?: number;
  year?: number;
  isTrending?: boolean;
  isNew?: boolean;
  createdAt?: any;
  deleted?: boolean;
}

interface SectionProps {
  title: string;
  icon: React.ReactNode;
  anime: Anime[];
  className?: string;
  loading?: boolean;
}

const AnimeSection = ({ title, icon, anime, className = "", loading }: SectionProps) => {
  const [scrollPosition, setScrollPosition] = useState(0);

  const scroll = (direction: "left" | "right") => {
    const container = document.getElementById(`scroll-${title.replace(/\s+/g, "")}`);
    if (container) {
      const scrollAmount = 320;
      const newPosition =
        direction === "left"
          ? Math.max(0, scrollPosition - scrollAmount)
          : Math.min(container.scrollWidth - container.clientWidth, scrollPosition + scrollAmount);
      container.scrollTo({ left: newPosition, behavior: "smooth" });
      setScrollPosition(newPosition);
    }
  };

  useEffect(() => {
    const container = document.getElementById(`scroll-${title.replace(/\s+/g, "")}`);
    if (!container) return;
    const handleScroll = () => setScrollPosition(container.scrollLeft);
    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [title]);

  return (
    <section className={`py-12 ${className}`}>
      <div className="container mx-auto px-6">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            {icon}
            <h2 className="text-3xl font-bold gradient-text">{title}</h2>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => scroll("left")}
              disabled={scrollPosition === 0}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => scroll("right")}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="flex gap-6 overflow-x-auto">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex-none w-80 h-56 bg-gray-800 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div
            id={`scroll-${title.replace(/\s+/g, "")}`}
            className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {anime
              .filter((item) => item.image && item.title)
              .map((item, index) => (
                <div
                  key={item.id}
                  className="flex-none w-80 animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <AnimeCard anime={{ ...item, image: item.image || "/fallback.jpg", rating: item.rating ?? 0, genre: item.genre ?? "Unknown", year: item.year ?? 0 }} />
                </div>
              ))}
          </div>
        )}
      </div>
    </section>
  );
};

export const Home = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [animes, setAnimes] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setIsLoaded(true);

    const fetchAnimes = async () => {
      try {
        const q = query(collection(db, "animes"), orderBy("createdAt", "desc"), limit(100));
        const querySnapshot = await getDocs(q);

        const list: Anime[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          if (data && data.title && data.image && !data.deleted) {
            list.push({ id: doc.id, ...data } as Anime);
          }
        });

        if (list.length === 0) {
          const response = await fetch("https://api.jikan.moe/v4/top/anime?limit=24");
          if (response.ok) {
            const payload = await response.json();
            const popular = Array.isArray(payload.data) ? payload.data : [];
            setAnimes(popular.map((item: any) => ({
              id: String(item.mal_id),
              title: item.title || item.title_english || "Untitled anime",
              image: item.images?.jpg?.large_image_url || item.images?.jpg?.image_url || "",
              rating: item.score ?? 0,
              genre: item.genres?.[0]?.name || "Unknown",
              episodes: item.episodes ?? 0,
              year: item.year ?? 0,
              isTrending: true,
              isNew: false,
            })).filter((item: Anime) => item.image && item.title));
          } else {
            setAnimes(list);
          }
        } else {
          setAnimes(list);
        }
      } catch (error) {
        console.error("Error fetching animes:", error);
        try {
          const response = await fetch("https://api.jikan.moe/v4/top/anime?limit=24");
          if (response.ok) {
            const payload = await response.json();
            const popular = Array.isArray(payload.data) ? payload.data : [];
            setAnimes(popular.map((item: any) => ({
              id: String(item.mal_id),
              title: item.title || item.title_english || "Untitled anime",
              image: item.images?.jpg?.large_image_url || item.images?.jpg?.image_url || "",
              rating: item.score ?? 0,
              genre: item.genres?.[0]?.name || "Unknown",
              episodes: item.episodes ?? 0,
              year: item.year ?? 0,
              isTrending: true,
              isNew: false,
            })).filter((item: Anime) => item.image && item.title));
          }
        } catch (fallbackError) {
          console.error("Anime API fallback failed:", fallbackError);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAnimes();
  }, []);

  const validAnimes = animes.filter((a) => a.image && a.title);
  const latestAnime = validAnimes.length > 0 ? validAnimes[0] : null;

  const trendingAnime = validAnimes.filter((anime) => anime.isTrending);
  const newAnime = validAnimes.filter((anime) => anime.isNew);
  const allAnime = validAnimes;

  return (
    <Layout>
      <div
        className={`min-h-screen bg-gradient-hero transition-opacity duration-1000 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Hero Section */}
        {latestAnime && <HeroSection anime={latestAnime} />}

        <div className="relative z-10 bg-background/95 backdrop-blur-sm">
          <AnimeSection
            title="Trending Now"
            icon={<TrendingUp className="w-8 h-8 text-warning" />}
            anime={trendingAnime}
            loading={loading}
            className="border-t border-white/10"
          />

          <AnimeSection
            title="New Releases"
            icon={<Star className="w-8 h-8 text-primary" />}
            anime={newAnime}
            loading={loading}
          />

          <AnimeSection
            title="Recently Added"
            icon={<Clock className="w-8 h-8 text-secondary" />}
            anime={allAnime.slice(0, 4)}
            loading={loading}
          />

          {!loading && validAnimes.length === 0 && (
            <div className="container mx-auto px-6 py-16 text-center">
              <h2 className="text-xl font-semibold mb-2">No anime available right now</h2>
              <p className="text-muted-foreground">The catalogue could not be loaded. Please try again shortly.</p>
            </div>
          )}

          <AnimeSection
            title="All Anime"
            icon={<Star className="w-8 h-8 text-accent" />}
            anime={allAnime}
            loading={loading}
          />
        </div>

        <div className="h-32 md:h-16" />
      </div>
    </Layout>
  );
};