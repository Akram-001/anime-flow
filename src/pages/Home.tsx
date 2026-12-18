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
      <div className="ninety-poster-grid">{items.slice(0, 200).map(item => <Poster key={item.id} item={item}/>)}</div>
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
    const timedFetch = async (url: string, init?: RequestInit, timeoutMs = 8000) => {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch(url, { ...init, signal: controller.signal });
        if (!response.ok) throw new Error("HTTP " + response.status + " from " + url);
        return await response.json();
      } finally { window.clearTimeout(timer); }
    };
    const normalize = (id: string, item: any, type: "anime" | "movie" | "tv"): CatalogItem | null => {
      const image = imageOf(item);
      const title = titleOf(item);
      if (!image || !title || item.deleted) return null;
      return {
        id, title, image, banner: item.banner || item.backdrop || item.background || image,
        description: item.description || item.overview || item.synopsis || "",
        rating: ratingOf(item) || Number(item.averageScore || 0) / 10,
        year: Number(item.year || item.releaseYear || item.firstAirYear || item.seasonYear || item.aired?.prop?.from?.year || String(item.releaseInfo || item.premiered || "").slice(0,4)) || 0,
        genre: item.genre || item.genres?.[0]?.name || item.genres?.[0] || item.category || (type === "tv" ? "TV Series" : type === "movie" ? "Movie" : "Anime"),
        genres: Array.isArray(item.genres) ? item.genres.map((g: any) => typeof g === "string" ? g : g?.name).filter(Boolean) : [],
        episodes: Number(item.episodes || 0), type,
        isNew: !!item.isNew, isTrending: !!item.isTrending
      };
    };
    const loadLocal = async (name: string, type: "anime" | "movie") => {
      try {
        const snap = await Promise.race([
          getDocs(query(collection(db, name === "anime" ? "animes" : "movies"), limit(60))),
          new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error("Firestore timeout")), 6500))
        ]);
        return snap.docs.map(d => normalize(d.id, d.data(), type)).filter(Boolean) as CatalogItem[];
      } catch (error) {
        console.warn("Home local catalogue unavailable:", name, error);
        return [];
      }
    };
    const loadAnime = async (): Promise<CatalogItem[]> => {
      const local = await loadLocal("anime", "anime");
      try {
        const first = await timedFetch("https://graphql.anilist.co", {
          method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({ query: "query ($page: Int) { Page(page: $page, perPage: 50) { media(type: ANIME, sort: TRENDING_DESC) { id title { romaji english } coverImage { extraLarge large } bannerImage averageScore seasonYear genres episodes description } } }", variables: { page: 1 } })
        });
        const firstItems = (first.data?.Page?.media || []).map((a: any) => normalize(String(a.id), {
          title: a.title?.english || a.title?.romaji, image: a.coverImage?.extraLarge || a.coverImage?.large,
          banner: a.bannerImage, rating: Number(a.averageScore || 0) / 10, year: a.seasonYear,
          genres: a.genres, episodes: a.episodes, description: a.description
        }, "anime")).filter(Boolean) as CatalogItem[];
        const nextPages = await Promise.all([2, 3, 4].map(async page => {
          const data = await timedFetch("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify({ query: "query ($page: Int) { Page(page: $page, perPage: 50) { media(type: ANIME, sort: TRENDING_DESC) { id title { romaji english } coverImage { extraLarge large } bannerImage averageScore seasonYear genres episodes description } } }", variables: { page } }) });
          return (data.data?.Page?.media || []).map((a: any) => normalize(String(a.id), { title: a.title?.english || a.title?.romaji, image: a.coverImage?.extraLarge || a.coverImage?.large, banner: a.bannerImage, rating: Number(a.averageScore || 0)/10, year: a.seasonYear, genres: a.genres, episodes: a.episodes, description: a.description }, "anime")).filter(Boolean) as CatalogItem[];
        }));
        return [...local, ...firstItems, ...nextPages.flat()].filter((item,index,array)=>array.findIndex(x=>x.id===item.id)===index).slice(0,200);
      } catch (error) { console.warn("AniList home fallback unavailable:", error); return local; }
    };
    const loadMovies = async (): Promise<CatalogItem[]> => {
      const local = await loadLocal("movies", "movie");
      try {
        const pages = await Promise.all([0, 100, 200].map(skip => timedFetch("https://v3-cinemeta.strem.io/catalog/movie/top.json?skip=" + skip).catch(() => ({ metas: [] }))));
        const metas = pages.flatMap((payload: any) => payload.metas || []);
        const remote = metas.map((x: any) => normalize("cm-" + x.id, {
          title: x.name, image: x.poster, banner: x.background, description: x.description,
          rating: Number(x.imdbRating || 0), year: x.releaseInfo, genres: x.genres
        }, "movie")).filter(Boolean) as CatalogItem[];
        return [...local, ...remote].filter((item,index,array)=>array.findIndex(x=>x.id===item.id)===index).slice(0,200);
      } catch (error) { console.warn("Movie catalogue unavailable:", error); return local; }
    };
    const loadSeries = async (): Promise<CatalogItem[]> => {
      try {
        const pages = await Promise.all(Array.from({length:10},(_,i)=>i+1).map(page=>timedFetch("/api/tmdb?type=tv&page="+page).catch(()=>({results:[]}))));
        const items = pages.flatMap((payload:any)=>payload.results||[]).map((x: any) => normalize(String(x.id), {
          title: x.title || x.name, image: x.poster, banner: x.backdrop, description: x.overview,
          rating: x.rating, year: x.year
        }, "tv")).filter(Boolean) as CatalogItem[];
        if (items.length) return items.slice(0,200);
      } catch (error) { console.warn("TMDB series catalogue unavailable:", error); }
      try {
        const pages = await Promise.all([0,1].map(page=>timedFetch("https://api.tvmaze.com/shows?page="+page).catch(()=>[])));
        const payload = pages.flat();
        return (payload || []).map((x: any) => normalize("tvz-" + x.id, {
          title: x.name, image: x.image?.original || x.image?.medium,
          description: String(x.summary || "").replace(/<[^>]*>/g, ""),
          rating: x.rating?.average, year: x.premiered, genres: x.genres
        }, "tv")).filter(Boolean) as CatalogItem[];
      } catch (error) { console.warn("TVMaze series fallback unavailable:", error); return []; }
    };
    const load = async () => {
      setLoading(true);
      // Independent requests: one broken provider must not blank every shelf.
      const [a, m, tv] = await Promise.all([loadAnime(), loadMovies(), loadSeries()]);
      if (alive) { setAnime(a); setMovies(m); setSeries(tv); setLoading(false); }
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
              
            </div>
            <div className="ninety-hero-stats"><span><Film size={15}/> Movies</span><i/><span><Tv size={15}/> Anime & series</span><i/><span><Sparkles size={15}/> Curated for you</span></div>
          </div>
          {featured && <div className="ninety-featured-card"><span>FEATURED PICK</span><strong>{featured.title}</strong><small>{featured.type === "movie" ? "Movie" : "Anime"} {featured.year ? `· ${featured.year}` : ""}</small></div>}
          <div className="ninety-hero-bottom-fade"/>
        </section>

        <div className="ninety-content">
          <div className="ninety-welcome-row">
            <div><span className="ninety-kicker">THE 97 COLLECTION</span><h2>Find your <span>next obsession.</span></h2><p>A handpicked universe of films and anime, refreshed for your next movie night.</p></div>
            <Link to="/search" className="ninety-search-pill"><Search size={17}/><span>Search movies, series & anime</span><kbd>↵</kbd></Link>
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
