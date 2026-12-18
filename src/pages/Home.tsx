import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Search, Play, ChevronRight, Star, Film, Tv, Sparkles, Clock3, Flame, ArrowUpRight } from "lucide-react";

type CatalogItem = {
  id: string; title: string; image: string; banner?: string; description?: string;
  rating?: number; year?: number; genre?: string; genres?: string[];
  episodes?: number; type: "anime" | "movie" | "tv"; isNew?: boolean; isTrending?: boolean;
};

const imageOf = (item: any) => item.image || item.poster || item.posterUrl || item.cover || item.thumbnail || item.images?.jpg?.large_image_url || item.images?.jpg?.image_url || "";
const titleOf = (item: any) => item.title || item.name || item.title_english || "Untitled";
const ratingOf = (item: any) => Number(item.rating ?? item.score ?? 0);
const routeOf = (item: CatalogItem) => item.type === "movie" ? `/movie/${item.id}` : item.type === "tv" ? `/tv/${item.id}` : `/anime/${item.id}`;

function Poster({ item, featured = false }: { item: CatalogItem; featured?: boolean }) {
  return (
    <Link to={routeOf(item)} className={`ninety-poster ${featured ? "ninety-poster-featured" : ""}`}>
      <div className="ninety-poster-image">
        <img src={item.image} alt={item.title} loading="lazy" />
        <div className="ninety-poster-shade" />
        <span className="ninety-poster-type">{item.type === "movie" ? "FILM" : item.type === "tv" ? "SERIES" : "ANIME"}</span>
        <span className="ninety-poster-play"><Play size={19} fill="currentColor" /></span>
        <div className="ninety-poster-meta">
          <div className="ninety-poster-rating"><Star size={13} fill="currentColor" /> {item.rating ? item.rating.toFixed(1) : "NEW"}</div>
          <h3>{item.title}</h3>
          <p>{item.year || "Now streaming"}{item.genre ? ` · ${item.genre}` : ""}</p>
        </div>
      </div>
    </Link>
  );
}

function Shelf({ title, subtitle, icon, items, href }: { title: string; subtitle: string; icon: React.ReactNode; items: CatalogItem[]; href?: string }) {
  if (!items.length) return null;
  return (
    <section className="ninety-shelf">
      <div className="ninety-shelf-heading">
        <div className="ninety-shelf-title"><span className="ninety-shelf-icon">{icon}</span><div><h2>{title}</h2><p>{subtitle}</p></div></div>
        {href && <Link className="ninety-see-all" to={href}>Explore all <ArrowUpRight size={15}/></Link>}
      </div>
      <div className="ninety-poster-grid">{items.slice(0, 8).map(item => <Poster key={item.id} item={item}/>)}</div>
    </section>
  );
}

export const Home = () => {
  const [anime, setAnime] = useState<CatalogItem[]>([]);
  const [movies, setMovies] = useState<CatalogItem[]>([]);
  const [series, setSeries] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"all" | "anime" | "movies" | "series">("all");

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const mapDoc = (id: string, data: any, type: "anime" | "movie"): CatalogItem | null => {
        const image = imageOf(data);
        if (!image || !titleOf(data) || data.deleted) return null;
        return { id, title: titleOf(data), image, banner: data.banner || data.backdrop || image,
          description: data.description || data.synopsis || "", rating: ratingOf(data),
          year: Number(data.year || data.releaseYear || data.aired?.prop?.from?.year || 0),
          genre: data.genre || data.genres?.[0]?.name || data.category || "",
          genres: data.genres?.map?.((g: any) => typeof g === "string" ? g : g.name) || [],
          episodes: data.episodes || 0, type, isNew: !!data.isNew, isTrending: !!data.isTrending };
      };
      try {
        const [animeSnap, movieSnap] = await Promise.all([
          getDocs(query(collection(db, "animes"), orderBy("createdAt", "desc"), limit(60))),
          getDocs(query(collection(db, "movies"), orderBy("createdAt", "desc"), limit(40))).catch(() => null)
        ]);
        let animeList = animeSnap.docs.map(d => mapDoc(d.id, d.data(), "anime")).filter(Boolean) as CatalogItem[];
        let movieList = movieSnap ? movieSnap.docs.map(d => mapDoc(d.id, d.data(), "movie")).filter(Boolean) as CatalogItem[] : [];
        let seriesList: CatalogItem[] = [];
        try {
          const tvResponse = await fetch("/api/tmdb?type=tv");
          if (tvResponse.ok) {
            const tvPayload = await tvResponse.json();
            seriesList = (tvPayload.results || []).map((item: any) => ({
              id: String(item.id), title: item.title || item.name || "Untitled series",
              image: item.poster || "", banner: item.backdrop || item.poster || "",
              description: item.overview || "", rating: Number(item.rating || 0),
              year: Number(item.year || 0), genre: "TV Series", type: "tv" as const
            })).filter((item: CatalogItem) => item.image);
          }
        } catch (error) { console.warn("TMDB series catalogue unavailable", error); }
        if (!seriesList.length) {
          try {
            const tvmazeResponse = await fetch("https://api.tvmaze.com/shows?page=0");
            if (tvmazeResponse.ok) {
              const tvmazePayload = await tvmazeResponse.json();
              seriesList = (tvmazePayload || []).slice(0, 24).map((show: any) => ({
                id: "tvz-" + show.id, title: show.name || "Untitled series",
                image: show.image?.original || show.image?.medium || "",
                banner: show.image?.original || show.image?.medium || "",
                description: (show.summary || "").replace(/<[^>]*>/g, ""),
                rating: Number(show.rating?.average || 0),
                year: Number(String(show.premiered || "").slice(0, 4)) || 0,
                genre: show.genres?.[0] || "TV Series", type: "tv" as const
              })).filter((item: CatalogItem) => item.image);
            }
          } catch (tvmazeError) { console.warn("TVMaze fallback unavailable", tvmazeError); }
        }
        try {
          const response = await fetch("/api/tmdb?type=trending");
          if (response.ok) {
            const payload = await response.json();
            const remoteMovies = (payload.results || [])
              .filter((item: any) => item.media_type === "movie")
              .map((item: any) => ({
                id: String(item.id), title: item.title || item.name || "Untitled",
                image: item.poster || "", banner: item.backdrop || item.poster || "",
                description: item.overview || "", rating: Number(item.rating || 0),
                year: Number(item.year || 0), genre: "Movie", type: "movie" as const
              })).filter((item: CatalogItem) => item.image);
            if (remoteMovies.length) movieList = remoteMovies;
          }
        } catch (error) { console.warn("TMDB movie catalogue unavailable", error); }
        if (!movieList.length) {
          try {
            const response = await fetch("https://v3-cinemeta.strem.io/catalog/movie/top.json");
            if (response.ok) {
              const payload = await response.json();
              movieList = (payload.metas || []).map((item: any) => ({
                id: "cm-" + item.id, title: item.name || "Untitled movie",
                image: item.poster || "", banner: item.background || item.poster || "",
                description: item.description || "", rating: Number(item.imdbRating || 0),
                year: Number(String(item.releaseInfo || "").slice(0, 4)) || 0,
                genre: item.genres?.[0] || "Movie", type: "movie" as const
              })).filter((item: CatalogItem) => item.image);
            }
          } catch (fallbackError) { console.warn("Cinemeta movie catalogue fallback unavailable", fallbackError); }
        }
        if (!animeList.length) {
          try {
            const response = await fetch("https://graphql.anilist.co", {
              method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
              body: JSON.stringify({ query: `query { Page(perPage: 24) { media(type: ANIME, sort: TRENDING_DESC) { id title { romaji english } coverImage { extraLarge large } bannerImage averageScore seasonYear genres episodes description } } }` })
            });
            if (response.ok) {
              const payload = await response.json();
              animeList = (payload.data?.Page?.media || []).map((a: any) => ({
                id: String(a.id), title: a.title?.english || a.title?.romaji || "Untitled anime",
                image: a.coverImage?.extraLarge || a.coverImage?.large || "", banner: a.bannerImage || "",
                description: a.description || "", rating: Number(a.averageScore || 0) / 10,
                year: Number(a.seasonYear || 0), genre: a.genres?.[0] || "Anime",
                genres: a.genres || [], episodes: Number(a.episodes || 0), type: "anime" as const
              })).filter((a: CatalogItem) => a.image);
            }          } catch (e) { console.warn("Anime catalogue fallback unavailable", e); }
        }
        if (alive) { setAnime(animeList); setMovies(movieList); setSeries(seriesList); }
      } catch (error) {
        console.error("97movie catalogue error:", error);
        try {
          const response = await fetch("https://graphql.anilist.co", {
            method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify({ query: `query { Page(perPage: 24) { media(type: ANIME, sort: TRENDING_DESC) { id title { romaji english } coverImage { extraLarge large } bannerImage averageScore seasonYear genres episodes description } } }` })
          });
          const payload = await response.json();
          if (alive) setAnime((payload.data?.Page?.media || []).map((a: any) => ({
            id: String(a.id), title: a.title?.english || a.title?.romaji || "Untitled anime",
            image: a.coverImage?.extraLarge || a.coverImage?.large || "", banner: a.bannerImage || "",
            description: a.description || "", rating: Number(a.averageScore || 0) / 10,
            year: Number(a.seasonYear || 0), genre: a.genres?.[0] || "Anime",
            genres: a.genres || [], episodes: Number(a.episodes || 0), type: "anime" as const
          })).filter((a: CatalogItem) => a.image));        } catch (fallbackError) { console.error(fallbackError); }
      } finally { if (alive) setLoading(false); }
    };
    void load();
    return () => { alive = false; };
  }, []);

  const all = useMemo(() => [...movies, ...series, ...anime], [movies, series, anime]);
  const featured = all.find(item => item.banner) || all[0];
  const visible = activeTab === "anime" ? anime : activeTab === "movies" ? movies : activeTab === "series" ? series : all;

  return (
    <Layout>
      <div className="ninety-home">
        <section className="ninety-hero">
          {featured && <img className="ninety-hero-backdrop" src={featured.banner || featured.image} alt="" />}
          <div className="ninety-hero-overlay"/>
          <div className="ninety-hero-content">
            <div className="ninety-eyebrow"><span className="ninety-live-dot"/> YOUR NEXT WATCH STARTS HERE</div>
            <div className="ninety-brand-lockup"><span className="ninety-brand-number">97</span><span className="ninety-brand-word">MOVIE</span></div>
            <h1>Stories worth<br/><em>staying up for.</em></h1>
            <p>Discover movies, anime, and the stories everyone will be talking about. One destination. Endless worlds.</p>
            <div className="ninety-hero-actions">
              <Button asChild className="ninety-primary-button"><Link to={featured ? routeOf(featured) : "/search"}><Play size={17} fill="currentColor"/> Explore featured</Link></Button>
              <Button asChild variant="outline" className="ninety-glass-button"><Link to="/search"><Search size={17}/> Discover titles</Link></Button>
            </div>
            <div className="ninety-hero-stats"><span><Film size={15}/> Movies</span><i/><span><Tv size={15}/> Anime & series</span><i/><span><Sparkles size={15}/> Curated for you</span></div>
          </div>
          {featured && <div className="ninety-featured-card"><span>FEATURED PICK</span><strong>{featured.title}</strong><small>{featured.type === "movie" ? "Movie" : "Anime"} {featured.year ? `· ${featured.year}` : ""}</small></div>}
          <div className="ninety-hero-bottom-fade"/>
        </section>

        <div className="ninety-content">
          <div className="ninety-welcome-row">
            <div><span className="ninety-kicker">THE 97 COLLECTION</span><h2>Find your <span>next obsession.</span></h2><p>A handpicked universe of films and anime, refreshed for your next movie night.</p></div>
            <Link to="/search" className="ninety-search-pill"><Search size={17}/><span>Search movies & anime</span><kbd>↵</kbd></Link>
          </div>

          <div className="ninety-filter-tabs" role="tablist" aria-label="Catalog type">
            {(["all", "movies", "series", "anime"] as const).map(tab => <button key={tab} role="tab" aria-selected={activeTab === tab} className={activeTab === tab ? "active" : ""} onClick={() => setActiveTab(tab)}>{tab === "all" ? "Everything" : tab === "movies" ? "Movies" : tab === "series" ? "Series" : "Anime"}<span>{tab === "all" ? all.length : tab === "movies" ? movies.length : tab === "series" ? series.length : anime.length}</span></button>)}
          </div>

          {loading ? <div className="ninety-loading-grid">{Array.from({length:8}).map((_,i)=><div className="ninety-skeleton" key={i}/>)}</div> : (
            <>
              {activeTab === "all" && <Shelf title="Popular movies" subtitle="Big-screen stories worth your time" icon={<Film size={19}/>} items={movies}/>}
              {activeTab === "all" && <Shelf title="Popular series" subtitle="Binge-worthy stories and returning favourites" icon={<Tv size={19}/>} items={series}/>}
              {activeTab === "all" && <Shelf title="Anime universe" subtitle="Explore worlds beyond imagination" icon={<Tv size={19}/>} items={anime}/>}
              {activeTab !== "all" && <Shelf title={activeTab === "movies" ? "All movies" : activeTab === "series" ? "All series" : "All anime"} subtitle={`${visible.length} titles to discover`} icon={activeTab === "movies" ? <Film size={19}/> : <Tv size={19}/>} items={visible}/>}
              {activeTab === "all" && <Shelf title="Trending right now" subtitle="What viewers are exploring" icon={<Flame size={19}/>} items={all.filter(x => x.isTrending).length ? all.filter(x => x.isTrending) : all.slice(0,8)}/>}
              {!all.length && <div className="ninety-empty"><Clock3 size={30}/><h3>Your catalogue is getting ready</h3><p>Add movies to the Firestore <code>movies</code> collection and anime to <code>animes</code> to populate 97movie.</p><Button asChild className="ninety-primary-button"><Link to="/search">Discover anime</Link></Button></div>}
            </>
          )}
        </div>
      </div>
    </Layout>
  );
};
