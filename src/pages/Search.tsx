import { Layout } from "@/components/Layout";
import { useEffect, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AnimeCard } from "@/components/AnimeCard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Anime = {
  mal_id: number;
  title: string;
  images: { jpg: { image_url: string } };
  score: number | null;
  year?: number | null;
  genres: { name: string }[];
};

export const Search = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<Anime[]>([]);
  const [genre, setGenre] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("searchResults");
    if (!saved) return;
    try {
      const parsed: Anime[] = JSON.parse(saved);
      if (Array.isArray(parsed)) setResults(parsed);
    } catch {
      localStorage.removeItem("searchResults");
    }
  }, []);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!query) {
      setResults([]);
      setError("");
      localStorage.removeItem("searchResults");
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(
          `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=20`,
          { signal: controller.signal }
        );
        if (!response.ok) throw new Error(`Search service returned ${response.status}`);
        const payload = await response.json();
        const animes: Anime[] = Array.isArray(payload.data) ? payload.data : [];
        const filtered = genre === "all"
          ? animes
          : animes.filter((anime) =>
              anime.genres?.some((item) => item.name.toLowerCase() === genre.toLowerCase())
            );
        setResults(filtered);
        localStorage.setItem("searchResults", JSON.stringify(filtered));
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setError("تعذر تحميل نتائج البحث. حاول مرة أخرى بعد قليل.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 450);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [searchQuery, genre]);

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold gradient-text mb-4">Search Anime</h1>
            <p className="text-muted-foreground">Discover your next favorite anime</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                type="search"
                placeholder="Search for anime..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 glass border-primary/20"
              />
            </div>
            <Select value={genre} onValueChange={setGenre}>
              <SelectTrigger className="h-12 w-full sm:w-40">
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Genres</SelectItem>
                <SelectItem value="Action">Action</SelectItem>
                <SelectItem value="Adventure">Adventure</SelectItem>
                <SelectItem value="Comedy">Comedy</SelectItem>
                <SelectItem value="Drama">Drama</SelectItem>
                <SelectItem value="Fantasy">Fantasy</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                {searchQuery ? `Results for "${searchQuery}"` : "Search Anime"}
              </h2>
              <span className="text-muted-foreground">{results.length} results</span>
            </div>

            {loading && <p className="text-center text-muted-foreground">Loading...</p>}
            {error && <p role="alert" className="text-center text-destructive">{error}</p>}

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {results.map((anime) => (
                <AnimeCard
                  key={anime.mal_id}
                  anime={{
                    id: String(anime.mal_id),
                    title: anime.title,
                    image: anime.images?.jpg?.image_url || "",
                    rating: anime.score ?? 0,
                    year: anime.year ?? 0,
                    genre: anime.genres?.[0]?.name || "Unknown",
                  }}
                />
              ))}
            </div>

            {!loading && !error && searchQuery.trim() && results.length === 0 && (
              <div className="text-center py-12">
                <SearchIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No results found</h3>
                <p className="text-muted-foreground">Try adjusting your search terms</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};
