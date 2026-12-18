import { useEffect, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Play, Star, CalendarDays, Clock3, Film, BookmarkPlus } from "lucide-react";
import { useFavorites } from "@/hooks/useFavorites";

type Movie = {
  title?: string; name?: string; description?: string; synopsis?: string;
  image?: string; poster?: string; posterUrl?: string; banner?: string; backdrop?: string;
  rating?: number; year?: number; releaseYear?: number; genre?: string; genres?: string[];
  duration?: string; runtime?: string; videoUrl?: string; streamUrl?: string; number_of_seasons?: number; number_of_episodes?: number;
};

export default function MovieDetails() {
  const { id } = useParams<{id:string}>();
  const isSeries = useLocation().pathname.startsWith("/tv/");
  const [movie,setMovie] = useState<Movie|null>(null);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [playing,setPlaying] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    let active=true;
    const load=async()=>{
      if(!id){setError("Movie not found.");setLoading(false);return;}
      try{
        const snap=await getDoc(doc(db,isSeries?"series":"movies",id)).catch(()=>null);
        if(!active)return;
        if(snap?.exists()) setMovie(snap.data() as Movie);
        else {
          const isTvMaze = isSeries && id.startsWith("tvz-");
          const isCinemeta = !isSeries && id.startsWith("cm-");
          let data: any;
          if (isTvMaze) {
            const response = await fetch(`https://api.tvmaze.com/shows/${encodeURIComponent(id.slice(4))}?embed=episodes`);
            if (!response.ok) throw new Error("TVMaze details unavailable");
            data = await response.json();
          } else if (isCinemeta) {
            const response = await fetch(`https://v3-cinemeta.strem.io/meta/movie/${encodeURIComponent(id.slice(3))}.json`);
            if (!response.ok) throw new Error("Cinemeta movie details unavailable");
            data = (await response.json()).meta;
            if (!data) throw new Error("Movie metadata not found");
          } else {
            const response = await fetch(`/api/tmdb?type=${isSeries?"tv-detail":"movie"}&id=${encodeURIComponent(id)}`);
            if (!response.ok) throw new Error("TMDB details unavailable");
            data = await response.json();
          }
          const tvMazeImage = data.image?.original || data.image?.medium || "";
          setMovie({
            title: data.title || data.name, description: isTvMaze ? (data.summary || "").replace(/<[^>]*>/g, "") : data.description || data.overview || "",
            image: isTvMaze ? tvMazeImage : data.poster || "", poster: isTvMaze ? tvMazeImage : data.poster || "", banner: isTvMaze ? tvMazeImage : data.background || data.backdrop || data.poster || "",
            rating: Number(isTvMaze ? data.rating?.average || 0 : isCinemeta ? data.imdbRating || 0 : data.rating || 0),
            year: Number(isTvMaze ? String(data.premiered || "").slice(0,4) : isCinemeta ? String(data.releaseInfo || "").slice(0,4) : data.year || 0),
            genres: isTvMaze || isCinemeta ? (data.genres || []) : Array.isArray(data.genres) ? data.genres.map((g:any)=>g.name) : [],
            duration: isSeries ? (isTvMaze ? (data.runtime ? data.runtime + " min/episode" : "") : (Array.isArray(data.episode_run_time) && data.episode_run_time[0] ? data.episode_run_time[0] + " min/episode" : "")) : (data.runtime ? data.runtime + " min" : ""),
            number_of_seasons: data.number_of_seasons, number_of_episodes: isTvMaze ? data._embedded?.episodes?.length : data.number_of_episodes
          });
        }
      }catch(e){console.error("Movie details load failed",e);if(active)setError("Could not load this movie. Check your connection and Firestore access.");}
      finally{if(active)setLoading(false);}
    };
    void load();
    return()=>{active=false;};
  },[id,isSeries]);

  const title=movie?.title||movie?.name||(isSeries?"Untitled series":"Untitled movie");
  const image=movie?.posterUrl||movie?.poster||movie?.image||"";
  const banner=movie?.banner||movie?.backdrop||image;
  const genres=movie?.genres|| (movie?.genre?[movie.genre]:[]);
  const favorite=!!id&&isFavorite(id);

  return <Layout>
    <div className="ninety-detail-page">
      {loading ? <div className="ninety-empty">Loading movie details…</div> : error ? <div className="ninety-empty"><Film size={32}/><h2>Title unavailable</h2><p>{error}</p><Button asChild className="ninety-primary-button"><Link to="/">Back to 97movie</Link></Button></div> : movie ? <>
        <div className="ninety-detail-backdrop" style={{backgroundImage:"linear-gradient(90deg,#08090d 0%,rgba(8,9,13,.72) 60%,rgba(8,9,13,.25)),linear-gradient(0deg,#08090d,transparent 60%),url(\"" + banner + "\")"}}/>
        <div className="ninety-detail-content">
          <Link to="/" className="ninety-back-link"><ArrowLeft size={16}/> Back to explore</Link>
          <div className="ninety-detail-layout">
            <div className="ninety-detail-poster"><img src={image} alt={title}/></div>
            <div className="ninety-detail-copy">
              <span className="ninety-eyebrow">97MOVIE ORIGINAL CATALOGUE · {isSeries ? "TV SERIES" : "FILM"}</span>
              <h1>{title}</h1>
              <div className="ninety-detail-facts">
                {movie.rating!==undefined&&<span><Star size={15} fill="currentColor"/> {Number(movie.rating).toFixed(1)}</span>}
                {(movie.year||movie.releaseYear)&&<span><CalendarDays size={15}/>{movie.year||movie.releaseYear}</span>}{isSeries&&movie.number_of_seasons&&<span><Film size={15}/>{movie.number_of_seasons} seasons</span>}{isSeries&&movie.number_of_episodes&&<span>{movie.number_of_episodes} episodes</span>}
                {(movie.duration||movie.runtime)&&<span><Clock3 size={15}/>{movie.duration||movie.runtime}</span>}
              </div>
              <div className="ninety-detail-genres">{genres.map(g=><span key={g}>{g}</span>)}</div>
              <p className="ninety-detail-description">{movie.description||movie.synopsis||"No description has been added for this title yet."}</p>
              <div className="ninety-detail-actions">
                {movie.videoUrl||movie.streamUrl ? <Button className="ninety-primary-button" onClick={()=>setPlaying(v=>!v)}><Play size={17} fill="currentColor"/>{playing?"Hide player":isSeries?"Watch series":"Watch movie"}</Button> : <span className="ninety-source-note">Video source has not been added yet.</span>}
                <Button variant="outline" className="ninety-glass-button" onClick={()=>toggleFavorite({id:String(id),title,image,rating:Number(movie.rating||0),genre:genres[0]||"Movie",year:Number(movie.year||movie.releaseYear||0),type:isSeries?"tv":"movie"})}><BookmarkPlus size={17}/>{favorite?"Saved to My List":"Add to My List"}</Button>
              </div>
            </div>
          </div>
          {playing&&(movie.videoUrl||movie.streamUrl)&&<div className="ninety-movie-player"><video src={movie.videoUrl||movie.streamUrl} controls autoPlay playsInline className="w-full"/></div>}
        </div>
      </> : null}
    </div>
  </Layout>;
}
