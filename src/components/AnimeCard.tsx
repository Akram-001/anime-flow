import { useState } from "react";
import { useFavorites } from "@/hooks/useFavorites";
import { Heart, Play, Star } from "lucide-react";
import { Link } from "react-router-dom";

interface Anime {
  id: string; title: string; image: string; rating: number; genre: string; year: number;
  episodes?: number; isNew?: boolean; isTrending?: boolean;
}
export const AnimeCard = ({ anime }: { anime: Anime }) => {
  const [hovered,setHovered]=useState(false);
  const {isFavorite,toggleFavorite}=useFavorites();
  const favorite=isFavorite(String(anime.id));
  return <article className="ninety-catalog-card" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}>
    <Link to={"/anime/"+anime.id} className="ninety-catalog-poster">
      <img src={anime.image} alt={anime.title} loading="lazy"/>
      <span className="ninety-catalog-label">{anime.isNew?"NEW":anime.isTrending?"TRENDING":"ANIME"}</span>
      <span className={"ninety-catalog-play "+(hovered?"visible":"")}><Play size={18} fill="currentColor"/></span>
    </Link>
    <button className={"ninety-catalog-fav "+(favorite?"saved":"")} aria-label={favorite?"Remove from My List":"Add to My List"} onClick={()=>toggleFavorite({id:String(anime.id),title:anime.title,image:anime.image,rating:anime.rating,genre:anime.genre,year:anime.year,episodes:anime.episodes,type:"anime"})}><Heart size={16} fill={favorite?"currentColor":"none"}/></button>
    <div className="ninety-catalog-info">
      <div className="ninety-catalog-title-row"><Link to={"/anime/"+anime.id}>{anime.title}</Link><span><Star size={12} fill="currentColor"/>{anime.rating||"—"}</span></div>
      <p>{anime.genre||"Anime"}{anime.year?" · "+anime.year:""}{anime.episodes?" · "+anime.episodes+" eps":""}</p>
    </div>
  </article>;
};
