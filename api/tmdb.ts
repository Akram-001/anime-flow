type ApiRequest = {
  method?: string;
  query: Record<string, string | string[] | undefined>;
};
type ApiResponse = {
  status: (code: number) => ApiResponse;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
};

const IMAGE_BASE = "https://image.tmdb.org/t/p";

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "TMDB_API_KEY is not configured in Vercel." });

  const type = String(req.query.type || "trending");
  const id = String(req.query.id || "");
  const queryText = String(req.query.query || "");
  const page = Math.min(20, Math.max(1, Number(req.query.page || 1)));

  let path = "";
  if (type === "trending") path = "/trending/all/week";
  else if (type === "movies") path = "/movie/popular";
  else if (type === "tv") path = "/tv/popular";
  else if (type === "search") {
    if (!queryText.trim()) return res.status(400).json({ error: "Search query is required." });
    path = "/search/multi";
  } else if (type === "movie" && /^\d+$/.test(id)) path = `/movie/${id}`;
  else if (type === "tv-detail" && /^\d+$/.test(id)) path = `/tv/${id}`;
  else return res.status(400).json({ error: "Unsupported TMDB request." });

  const url = new URL(`https://api.themoviedb.org/3${path}`);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("language", "en-US");
  if (type === "search") {
    url.searchParams.set("query", queryText);
    url.searchParams.set("include_adult", "false");
  }
  if (type !== "movie" && type !== "tv-detail") url.searchParams.set("page", String(page));

  try {
    const response = await fetch(url.toString());
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data?.status_message || "TMDB request failed." });
    }
    const normalize = (item: any) => ({
      ...item,
      title: item.title || item.name || item.original_title || item.original_name,
      media_type: item.media_type || (item.first_air_date ? "tv" : "movie"),
      poster: item.poster_path ? `${IMAGE_BASE}/w500${item.poster_path}` : "",
      backdrop: item.backdrop_path ? `${IMAGE_BASE}/w1280${item.backdrop_path}` : "",
      rating: Number(item.vote_average || 0),
      year: Number(String(item.release_date || item.first_air_date || "").slice(0, 4)) || null,
    });
    if (Array.isArray(data.results)) data.results = data.results.map(normalize).filter((x: any) => x.media_type !== "person");
    else if (data.id) Object.assign(data, normalize(data));
    return res.status(200).json(data);
  } catch {
    return res.status(502).json({ error: "Could not reach TMDB. Please try again." });
  }
}
