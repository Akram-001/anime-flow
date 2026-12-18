import { Layout } from "@/components/Layout";
import { Heart, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFavorites } from "@/hooks/useFavorites";
import { Link } from "react-router-dom";
import { useState } from "react";

export const Favorites = () => {
  const { favorites, removeFavorite } = useFavorites();
  const [filter, setFilter] = useState<"all" | "recent">("all");
  const visible = favorites.filter(item => filter === "all" || Date.now() - item.addedAt < 7 * 24 * 60 * 60 * 1000);
  const kindFor = (item: typeof favorites[number]) => item.type || (item.id.startsWith("cm-") ? "movie" : item.id.startsWith("tvz-") ? "tv" : "anime");
  const routeFor = (item: typeof favorites[number]) => kindFor(item) === "movie" ? `/movie/${item.id}` : kindFor(item) === "tv" ? `/tv/${item.id}` : `/anime/${item.id}`;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Heart className="w-8 h-8 text-primary fill-current" />
              <h1 className="text-3xl md:text-4xl font-bold gradient-text">My List</h1>
            </div>
            <p className="text-muted-foreground">Your saved movies, series, and anime · {favorites.length}</p>
          </div>
          <div className="flex flex-wrap gap-3 justify-center mb-8">
            <Button variant={filter === "recent" ? "default" : "outline"} onClick={() => setFilter("recent")}>Recently Added</Button>
            <Button variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>All Saved</Button>
          </div>
          {visible.length ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {visible.map(item => (
                <article key={(item.type || "anime") + item.id} className="ninety-catalog-card relative">
                  <Link to={routeFor(item)} className="ninety-catalog-poster">
                    {item.image ? <img src={item.image} alt={item.title} loading="lazy" /> : <div className="w-full aspect-[2/3] bg-muted grid place-items-center"><Play/></div>}
                    <span className="ninety-catalog-label">{kindFor(item) === "movie" ? "FILM" : kindFor(item) === "tv" ? "SERIES" : "ANIME"}</span>
                  </Link>
                  <button type="button" className="ninety-catalog-fav saved" aria-label={`Remove ${item.title} from My List`} onClick={() => removeFavorite(item.id)}><Heart size={16} fill="currentColor"/></button>
                  <div className="ninety-catalog-info">
                    <div className="ninety-catalog-title-row"><Link to={routeFor(item)}>{item.title}</Link><span>{item.rating ? item.rating.toFixed(1) : "—"}</span></div>
                    <p>{item.genre || "Saved title"}{item.year ? ` · ${item.year}` : ""}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Your list is empty</h3>
              <p className="text-muted-foreground mb-6">Save movies, series, and anime to find them here.</p>
              <Button asChild variant="hero"><Link to="/search">Discover titles</Link></Button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
