import { Play, Star, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import heroImage from "@/assets/anime-hero.jpg";

interface HeroAnime {
  id: string;
  title: string;
  description?: string;
  image?: string;
  rating?: number;
  year?: number;
  episodes?: number;
  genre?: string;
  status?: string;
}

export const HeroSection = ({ anime }: { anime: HeroAnime }) => {
  const image = anime.image || heroImage;

  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        <img src={image} alt={anime.title} className="w-full h-full object-cover scale-105 animate-fade-in" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/20" />
      </div>

      <div className="relative container mx-auto px-6 py-20 grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-7 animate-fade-in">
          <div className="flex items-center gap-4">
            <span className="bg-gradient-primary text-primary-foreground text-sm font-semibold px-4 py-2 rounded-full">Featured Series</span>
            {typeof anime.rating === "number" && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Star className="w-4 h-4 fill-warning text-warning" />
                <span className="font-semibold text-foreground">{anime.rating.toFixed(1)}</span>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h1 className="text-5xl lg:text-7xl font-bold gradient-text leading-tight">{anime.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              {anime.genre && <span className="font-medium text-primary">{anime.genre}</span>}
              {anime.year ? <span>{anime.year}</span> : null}
              {anime.episodes ? (
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{anime.episodes} Episodes</span>
                </div>
              ) : null}
              {anime.status && <span className="bg-success/20 text-success px-2 py-1 rounded-md text-xs font-medium">{anime.status}</span>}
            </div>
          </div>

          {anime.description && (
            <p className="text-lg text-muted-foreground leading-relaxed max-w-xl line-clamp-4">{anime.description}</p>
          )}

          <div className="flex items-center gap-4">
            <Button asChild variant="hero" size="xl" className="shadow-float">
              <Link to={`/anime/${anime.id}`}>
                <Play className="w-6 h-6" />
                View Anime
              </Link>
            </Button>
          </div>
        </div>

        <div className="relative animate-scale-in">
          <div className="relative aspect-[2/3] max-w-md mx-auto">
            <div className="glass rounded-3xl overflow-hidden shadow-float hover:shadow-glow transition-all duration-500 hover:scale-105">
              <img src={image} alt={anime.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <div className="glass rounded-xl p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-primary-foreground font-medium">{anime.title}</span>
                    <span className="text-primary-foreground/80">{anime.year || "Anime"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute top-20 left-10 w-4 h-4 bg-primary/30 rounded-full blur-sm animate-float" />
      <div className="absolute top-40 right-20 w-6 h-6 bg-secondary/20 rounded-full blur-sm animate-float" style={{ animationDelay: "1s" }} />
      <div className="absolute bottom-40 left-1/4 w-3 h-3 bg-accent/40 rounded-full blur-sm animate-float" style={{ animationDelay: "2s" }} />
    </section>
  );
};
