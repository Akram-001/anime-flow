import { Layout } from "@/components/Layout";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimeCard } from "@/components/AnimeCard";
import { useFavorites } from "@/hooks/useFavorites";
import { Link } from "react-router-dom";
import { useState } from "react";

export const Favorites = () => {
  const { favorites } = useFavorites();
  const [filter, setFilter] = useState<"all" | "recent">("all");

  const filteredFavorites = favorites.filter((anime) =>
    filter === "recent" ? Date.now() - anime.addedAt < 7 * 24 * 60 * 60 * 1000 : true
  );

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 pb-24 md:pb-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Heart className="w-8 h-8 text-primary fill-current" />
              <h1 className="text-3xl md:text-4xl font-bold gradient-text">My Favorites</h1>
            </div>
            <p className="text-muted-foreground">Your saved anime collection · {favorites.length}</p>
          </div>

          <div className="flex flex-wrap gap-3 justify-center mb-8">
            <Button variant={filter === "recent" ? "default" : "outline"} onClick={() => setFilter("recent")}>Recently Added</Button>
            <Button variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>All</Button>
          </div>

          {filteredFavorites.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredFavorites.map((anime) => <AnimeCard key={anime.id} anime={anime} />)}
            </div>
          ) : (
            <div className="text-center py-12">
              <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No favorites yet</h3>
              <p className="text-muted-foreground mb-6">Start adding anime to your favorites to see them here.</p>
              <Button asChild variant="hero"><Link to="/search">Browse Anime</Link></Button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
