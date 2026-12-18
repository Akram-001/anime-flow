import { Layout } from "@/components/Layout";
import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Play, Pause, Volume2, VolumeX, Maximize, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";

type AnimeData = { title?: string };
type EpisodeData = {
  title?: string;
  number?: number;
  season?: string;
  duration?: string;
  videoUrl?: string;
  streamUrl?: string;
  subtitleUrl?: string;
  subtitleLanguage?: string;
};

export const Watch = () => {
  const { animeId, episodeId } = useParams<{ animeId: string; episodeId: string }>();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [anime, setAnime] = useState<AnimeData | null>(null);
  const [episode, setEpisode] = useState<EpisodeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState([75]);
  const [progress, setProgress] = useState([0]);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    let active = true;
    const loadEpisode = async () => {
      if (!animeId || !episodeId) {
        setError("The episode link is incomplete.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const [animeSnap, episodeSnap] = await Promise.all([
          getDoc(doc(db, "animes", animeId)),
          getDoc(doc(db, "animes", animeId, "episodes", episodeId)),
        ]);
        if (!active) return;
        if (!animeSnap.exists()) {
          setError("The requested anime was not found.");
          return;
        }
        if (!episodeSnap.exists()) {
          setError("The requested episode was not found.");
          return;
        }
        const episodeData = episodeSnap.data() as EpisodeData;
        if (!episodeData.videoUrl && !episodeData.streamUrl) {
          setError("A valid video source has not been added for this episode yet.");
          return;
        }
        setAnime(animeSnap.data() as AnimeData);
        setEpisode(episodeData);
      } catch (err) {
        console.error("Failed to load episode:", err);
        if (active) setError("Could not load episode data. Check your connection and permissions.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadEpisode();
    return () => { active = false; };
  }, [animeId, episodeId]);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (video.paused) await video.play();
      else video.pause();
    } catch {
      setError("Could not play this video. The source URL may be invalid or unsupported.");
    }
  };

  const handleSeek = (value: number[]) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;
    video.currentTime = (value[0] / 100) * video.duration;
    setProgress(value);
  };

  const handleVolume = (value: number[]) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = value[0] / 100;
    video.muted = value[0] === 0;
    setVolume(value);
    setIsMuted(value[0] === 0);
  };

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  if (loading) {
    return <Layout><div className="container mx-auto px-4 py-16 text-center">Loading episode...</div></Layout>;
  }

  if (error || !episode) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 max-w-2xl">
          <Card className="p-6 text-center">
            <AlertCircle className="w-10 h-10 text-destructive mx-auto mb-3" />
            <h1 className="text-xl font-bold mb-2">Unable to play episode</h1>
            <p className="text-muted-foreground mb-5">{error || "Episode data is unavailable."}</p>
            <Button asChild variant="outline"><Link to={animeId ? `/anime/${animeId}` : "/"}>Back to anime details</Link></Button>
          </Card>
        </div>
      </Layout>
    );
  }

  const source = episode.videoUrl || episode.streamUrl || "";

  return (
    <Layout>
      <div className="pb-24 md:pb-8">
        <div className="relative bg-black aspect-video">
          <video
            ref={videoRef}
            src={source}
            className="w-full h-full"
            controls={false}
            playsInline
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
            onTimeUpdate={(event) => {
              const video = event.currentTarget;
              if (video.duration) setProgress([(video.currentTime / video.duration) * 100]);
            }}
            onEnded={() => {
              setIsPlaying(false);
              try {
                const saved = JSON.parse(localStorage.getItem("animeFlow.watchHistory") || "[]");
                const history = Array.isArray(saved) ? saved : [];
                if (episodeId && !history.includes(episodeId)) {
                  localStorage.setItem("animeFlow.watchHistory", JSON.stringify([...history, episodeId]));
                }
              } catch (historyError) {
                console.error("Unable to save watch history:", historyError);
              }
            }}
            onError={() => setError("Failed to load video source. Check the URL, file format, and CORS settings.")}
          >
            {episode.subtitleUrl && (
              <track
                kind="subtitles"
                src={episode.subtitleUrl}
                srcLang="en"
                label={episode.subtitleLanguage || "Subtitles"}
                default
              />
            )}
          </video>

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3 md:p-5">
            <div className="flex items-center justify-between text-white mb-3">
              <div className="min-w-0">
                <h2 className="font-semibold truncate">{anime?.title || "Anime"}</h2>
                <p className="text-xs text-white/75 truncate">
                  {episode.season ? `${episode.season} · ` : ""}Episode {episode.number ?? episodeId}: {episode.title || "Untitled"}
                </p>
              </div>
              <Button variant="ghost" size="icon" className="text-white" onClick={() => videoRef.current?.requestFullscreen()}>
                <Maximize className="w-5 h-5" />
              </Button>
            </div>
            <Slider value={progress} onValueChange={handleSeek} max={100} step={0.1} className="w-full" />
            <div className="flex justify-between text-xs text-white/80 mt-1">
              <span>{formatTime((progress[0] / 100) * duration)}</span>
              <span>{formatTime(duration)}</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="text-white" onClick={togglePlay}>
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white"
                  onClick={() => {
                    const video = videoRef.current;
                    if (!video) return;
                    video.muted = !video.muted;
                    setIsMuted(video.muted);
                  }}
                >
                  {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </Button>
                <div className="w-20 hidden sm:block">
                  <Slider value={volume} onValueChange={handleVolume} max={100} step={1} />
                </div>
              </div>
              <span className="text-xs text-white/75">Available quality depends on the source</span>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-6">
          <Card className="p-6">
            <h1 className="text-2xl font-bold">
              Episode {episode.number ?? episodeId}: {episode.title || "Untitled"}
            </h1>
            <p className="text-muted-foreground">{anime?.title || "Anime"}{episode.season ? ` · ${episode.season}` : ""}</p>
          </Card>
        </div>
      </div>
    </Layout>
  );
};
