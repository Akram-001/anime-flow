import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

const Home = lazy(() => import("./pages/Home").then((m) => ({ default: m.Home })));
const Search = lazy(() => import("./pages/Search").then((m) => ({ default: m.Search })));
const Favorites = lazy(() => import("./pages/Favorites").then((m) => ({ default: m.Favorites })));
const Profile = lazy(() => import("./pages/Profile").then((m) => ({ default: m.Profile })));
const Settings = lazy(() => import("./pages/Settings").then((m) => ({ default: m.Settings })));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const AnimeDetails = lazy(() => import("./pages/AnimeDetails").then((m) => ({ default: m.AnimeDetails })));
const MovieDetails = lazy(() => import("./pages/MovieDetails"));
const Watch = lazy(() => import("./pages/Watch").then((m) => ({ default: m.Watch })));
const NotFound = lazy(() => import("./pages/NotFound"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const MoviesManager = lazy(() => import("./pages/MoviesManager"));
const VIP = lazy(() => import("./pages/VIP"));
const AccountSettings = lazy(() => import("./pages/AccountSettings"));
const Payment = lazy(() => import("./pages/Payment"));

import { AuthProvider } from "./context/AuthContext";
import { SettingsProvider } from "./context/SettingsContext";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <SettingsProvider>
          <BrowserRouter>
            <Suspense fallback={<div className="min-h-screen grid place-items-center bg-background text-muted-foreground">Loading Anime Flow...</div>}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/search" element={<Search />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/anime/:id" element={<AnimeDetails />} />
                <Route path="/movie/:id" element={<MovieDetails />} />
                <Route path="/tv/:id" element={<MovieDetails />} />
                <Route path="/anime/:animeId/watch/:episodeId" element={<Watch />} />
                <Route path="/payment" element={<Payment />} />
                <Route path="/account-settings" element={<AccountSettings />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/dashboard/movies" element={<MoviesManager />} />
                <Route path="/vip" element={<VIP />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </SettingsProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
