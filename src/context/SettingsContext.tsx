import React, { createContext, useContext, useEffect, useState } from "react";

type SettingsType = {
  darkMode: boolean;
  autoPlay: boolean;
  videoQuality: string;
  notifications: boolean;
  language: string;
};

type SettingsContextType = {
  settings: SettingsType;
  updateSetting: <K extends keyof SettingsType>(key: K, value: SettingsType[K]) => void;
};

const STORAGE_KEY = "anime-flow:settings";
const defaultSettings: SettingsType = {
  darkMode: false,
  autoPlay: true,
  videoQuality: "1080p",
  notifications: true,
  language: "en",
};

const loadSettings = (): SettingsType => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const [settings, setSettings] = useState<SettingsType>(loadSettings);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", settings.darkMode);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const updateSetting = <K extends keyof SettingsType>(key: K, value: SettingsType[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSetting }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettingsContext = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettingsContext must be used inside SettingsProvider");
  return ctx;
};
