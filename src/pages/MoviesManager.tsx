import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { addDoc, collection, deleteDoc, doc, getDocs, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Film, Plus, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

type Movie={id:string;title:string;image:string;year?:number;genre?:string;videoUrl?:string};
export default function MoviesManager(){
 const {user}=useAuth();
 const [allowed,setAllowed]=useState(false);
 const [checking,setChecking]=useState(true);
 const [movies,setMovies]=useState<Movie[]>([]);
 const [loading,setLoading]=useState(false);
 const [title,setTitle]=useState("");
 const [image,setImage]=useState("");
 const [banner,setBanner]=useState("");
 const [description,setDescription]=useState("");
 const [genre,setGenre]=useState("");
 const [year,setYear]=useState("");
 const [rating,setRating]=useState("");
 const [duration,setDuration]=useState("");
 const [videoUrl,setVideoUrl]=useState("");

 const load=async()=>{try{const snap=await getDocs(collection(db,"movies"));setMovies(snap.docs.map(d=>({id:d.id,...d.data()} as Movie)));}catch(e){console.error(e);toast.error("Could not load movies. Check Firestore permissions.");}};
 useEffect(()=>{let active=true;const check=async()=>{if(!user){setAllowed(false);setChecking(false);return;}try{const snap=await getDocs(collection(db,"users"));const mine=snap.docs.find(d=>d.id===user.uid);const role=mine?.data()?.role||((user.email||"").toLowerCase()==="akramgourri2007@gmail.com"?"owner":"user");if(active)setAllowed(["owner","founder","admin"].includes(role));}catch(e){if(active)setAllowed((user.email||"").toLowerCase()==="akramgourri2007@gmail.com");}finally{if(active)setChecking(false);}};void check();void load();return()=>{active=false;};},[user]);
 const save=async(e:React.FormEvent)=>{e.preventDefault();if(!title.trim()||!image.trim()){toast.error("Movie title and poster URL are required.");return;}setLoading(true);try{await addDoc(collection(db,"movies"),{title:title.trim(),image:image.trim(),poster:image.trim(),banner:banner.trim()||image.trim(),description:description.trim(),genre:genre.trim(),year:year?Number(year):null,rating:rating?Number(rating):null,duration:duration.trim(),videoUrl:videoUrl.trim(),type:"movie",createdAt:serverTimestamp(),deleted:false});toast.success("Movie added to 97movie.");setTitle("");setImage("");setBanner("");setDescription("");setGenre("");setYear("");setRating("");setDuration("");setVideoUrl("");await load();}catch(e){console.error(e);toast.error("Could not save the movie. Check Firestore write rules.");}finally{setLoading(false);}};
 const remove=async(id:string)=>{if(!window.confirm("Delete this movie from the catalogue?"))return;try{await deleteDoc(doc(db,"movies",id));setMovies(v=>v.filter(m=>m.id!==id));toast.success("Movie removed.");}catch(e){console.error(e);toast.error("Could not delete movie.");}};
 if(checking)return <Layout><div className="ninety-empty">Checking administrator access…</div></Layout>;
 if(!allowed)return <Layout><div className="ninety-empty"><h2>Administrator access required</h2><p>Only owner, founder, and admin accounts can manage the movie catalogue.</p><Button asChild className="ninety-primary-button"><Link to="/dashboard">Back to dashboard</Link></Button></div></Layout>;
 return <Layout><div className="ninety-manager">
  <Link to="/dashboard" className="ninety-back-link"><ArrowLeft size={16}/> Admin dashboard</Link>
  <div className="ninety-manager-heading"><span className="ninety-eyebrow">97MOVIE CONTENT STUDIO</span><h1>Movie <em>library.</em></h1><p>Add films, posters, metadata, and playable video sources.</p></div>
  <form className="ninety-manager-form" onSubmit={save}>
   <h2><Plus size={18}/> Add a movie</h2>
   <div className="ninety-manager-grid">
    <label>Movie title<Input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Interstellar" required/></label>
    <label>Poster image URL<Input value={image} onChange={e=>setImage(e.target.value)} placeholder="https://…" required/></label>
    <label>Backdrop image URL<Input value={banner} onChange={e=>setBanner(e.target.value)} placeholder="Optional — defaults to poster"/></label>
    <label>Genre<Input value={genre} onChange={e=>setGenre(e.target.value)} placeholder="Sci-Fi, Drama…"/></label>
    <label>Release year<Input type="number" value={year} onChange={e=>setYear(e.target.value)} placeholder="2025"/></label>
    <label>Rating / 10<Input type="number" min="0" max="10" step="0.1" value={rating} onChange={e=>setRating(e.target.value)} placeholder="8.5"/></label>
    <label>Runtime<Input value={duration} onChange={e=>setDuration(e.target.value)} placeholder="2h 10m"/></label>
    <label>Video source URL<Input value={videoUrl} onChange={e=>setVideoUrl(e.target.value)} placeholder="MP4 / HLS source URL"/></label>
    <label className="wide">Synopsis<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Short movie description…"/></label>
   </div>
   <Button type="submit" className="ninety-primary-button" disabled={loading}>{loading?<Loader2 size={16} className="animate-spin"/>:<Plus size={16}/>} Save movie</Button>
  </form>
  <section className="ninety-manager-list"><div><h2>Published movies</h2><p>{movies.length} titles in the catalogue</p></div>
   {movies.length===0?<p className="ninety-source-note">No movies added yet.</p>:<div className="ninety-manager-items">{movies.map(m=><div className="ninety-manager-item" key={m.id}><img src={m.image} alt=""/><div><strong>{m.title}</strong><small>{m.year||"Year not set"} · {m.genre||"Genre not set"}</small></div><button onClick={()=>remove(m.id)} aria-label={"Delete "+m.title}><Trash2 size={16}/></button></div>)}</div>}
  </section>
 </div></Layout>;
}
