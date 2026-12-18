import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { collection, getDocs, limit, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Layout } from "@/components/Layout";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon, Film, Tv, Star, Play, SlidersHorizontal, Loader2 } from "lucide-react";

type Result = { id:string; title:string; image:string; type:"movie"|"anime"; year?:number; rating?:number; genre?:string };
const poster=(d:any)=>d.image||d.poster||d.posterUrl||d.cover||d.images?.jpg?.large_image_url||d.images?.jpg?.image_url||"";
const name=(d:any)=>d.title||d.name||d.title_english||"Untitled";

export const Search = () => {
  const [params]=useSearchParams();
  const [term,setTerm]=useState("");
  const [kind,setKind]=useState<"all"|"movies"|"anime">(params.get("type")==="movies"?"movies":params.get("type")==="anime"?"anime":"all");
  const [catalog,setCatalog]=useState<Result[]>([]);
  const [remote,setRemote]=useState<Result[]>([]);
  const [loading,setLoading]=useState(true);
  const [searching,setSearching]=useState(false);
  const [error,setError]=useState("");

  useEffect(()=>{
    let active=true;
    const load=async()=>{
      try{
        const [movieSnap,animeSnap]=await Promise.all([
          getDocs(query(collection(db,"movies"),limit(100))).catch(()=>null),
          getDocs(query(collection(db,"animes"),limit(100))).catch(()=>null)
        ]);
        const movies=movieSnap?movieSnap.docs.map(d=>({id:d.id,title:name(d.data()),image:poster(d.data()),type:"movie" as const,year:Number(d.data().year||d.data().releaseYear||0),rating:Number(d.data().rating||0),genre:d.data().genre||"Movie"})).filter(x=>x.image):[];
        const anime=animeSnap?animeSnap.docs.map(d=>({id:d.id,title:name(d.data()),image:poster(d.data()),type:"anime" as const,year:Number(d.data().year||0),rating:Number(d.data().rating||d.data().score||0),genre:d.data().genre||d.data().category||"Anime"})).filter(x=>x.image):[];
        if(active)setCatalog([...movies,...anime]);
      }catch(e){console.error("Search catalogue error",e);if(active)setError("Some catalogue entries could not be loaded.");}
      finally{if(active)setLoading(false);}
    };
    void load();return()=>{active=false;};
  },[]);

  useEffect(()=>{
    const q=term.trim();
    if(!q){setRemote([]);setError("");return;}
    const controller=new AbortController();
    const timer=window.setTimeout(async()=>{
      setSearching(true);setError("");
      try{
        const response=await fetch("https://api.jikan.moe/v4/anime?q="+encodeURIComponent(q)+"&limit=18",{signal:controller.signal});
        if(!response.ok)throw new Error("Anime search service returned "+response.status);
        const payload=await response.json();
        const data=(payload.data||[]).map((a:any)=>({id:String(a.mal_id),title:name(a),image:poster(a),type:"anime" as const,year:Number(a.year||0),rating:Number(a.score||0),genre:a.genres?.[0]?.name||"Anime"})).filter((x:Result)=>x.image);
        setRemote(data);
      }catch(e){if(e instanceof Error&&e.name==="AbortError")return;setError("Anime search is temporarily unavailable. Local movie and anime matches are still shown.");}
      finally{if(!controller.signal.aborted)setSearching(false);}
    },450);
    return()=>{window.clearTimeout(timer);controller.abort();};
  },[term]);

  const results=useMemo(()=>{
    const q=term.trim().toLowerCase();
    const local=catalog.filter(x=>(kind==="all"||(kind==="movies"?x.type==="movie":x.type==="anime"))&&(!q||x.title.toLowerCase().includes(q)||x.genre?.toLowerCase().includes(q)));
    const extras=kind==="movies"?[]:remote.filter(x=>!local.some(y=>y.id===x.id));
    return [...local,...extras];
  },[catalog,remote,term,kind]);

  return <Layout>
    <div className="ninety-search-page">
      <div className="ninety-search-hero"><span className="ninety-eyebrow">THE 97MOVIE LIBRARY</span><h1>What are you<br/><em>in the mood for?</em></h1><p>Search movies, anime, and your next favourite story.</p>
        <div className="ninety-search-input"><SearchIcon size={20}/><Input value={term} onChange={e=>setTerm(e.target.value)} placeholder="Search titles, genres, worlds…" autoComplete="off"/>{searching&&<Loader2 size={18} className="animate-spin"/>}</div>
      </div>
      <div className="ninety-search-results">
        <div className="ninety-search-toolbar"><div className="ninety-search-tabs">
          {(["all","movies","anime"] as const).map(v=><button key={v} className={kind===v?"active":""} onClick={()=>setKind(v)}>{v==="all"?"All titles":v==="movies"?"Movies":"Anime"}</button>)}
        </div><span><SlidersHorizontal size={14}/>{results.length} titles</span></div>
        {loading?<div className="ninety-empty">Loading the 97movie library…</div>:results.length?<div className="ninety-search-grid">{results.map(item=><Link key={item.type+item.id} to={item.type==="movie"?"/movie/"+item.id:"/anime/"+item.id} className="ninety-search-card"><div className="ninety-search-poster"><img src={item.image} alt={item.title} loading="lazy"/><span>{item.type==="movie"?"FILM":"ANIME"}</span><i><Play size={18} fill="currentColor"/></i></div><div className="ninety-search-card-info"><strong>{item.title}</strong><small>{item.year||"New"} · {item.genre||item.type}</small><label><Star size={12} fill="currentColor"/>{item.rating?item.rating.toFixed(1):"New"}</label></div></Link>)}</div>:<div className="ninety-empty"><SearchIcon size={30}/><h3>No titles found</h3><p>{term?"Try a different title or genre.":"Your movie and anime collection will appear here."}</p></div>}
        {error&&<p className="ninety-search-error">{error}</p>}
      </div>
    </div>
  </Layout>;
};
