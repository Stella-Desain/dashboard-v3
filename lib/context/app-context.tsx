"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import { getSupabaseClient } from "@/lib/supabase/client";

export interface UserSettings {
  id: string;
  user_id: string;
  sidebar_collapsed: boolean;
  calendar_panel_width: number;
  projects_panel_height: number;
  notes_panel_height: number;
  theme: "light" | "dark" | "system";
  google_calendar_connected: boolean;
  created_at: string;
  updated_at: string;
}

export interface Shortcut {
  id: string;
  user_id: string;
  title: string;
  url: string;
  icon: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface AppContextType {
  // Sidebar state
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  sidebarWidth: number;
  
  // Theme state
  theme: "light" | "dark" | "system";
  setTheme: (theme: "light" | "dark" | "system") => void;
  
  // User settings
  userSettings: UserSettings | null;
  setUserSettings: (settings: UserSettings | null) => void;
  saveUserSettings: () => Promise<void>;
  isLoadingSettings: boolean;
  
  // Google Calendar
  googleCalendarConnected: boolean;
  setGoogleCalendarConnected: (connected: boolean) => void;
  
  // Navigation
  activePage: string;
  setActivePage: (page: string) => void;
  
  // Mobile menu
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;
  
  // Shortcuts
  shortcuts: Shortcut[];
  addShortcut: (shortcut: Omit<Shortcut, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateShortcut: (id: string, updates: Partial<Shortcut>) => Promise<void>;
  deleteShortcut: (id: string) => Promise<void>;
}

const defaultSettings: Partial<UserSettings> = {
  sidebar_collapsed: false,
  calendar_panel_width: 350,
  projects_panel_height: 45,
  notes_panel_height: 55,
  theme: "light",
  google_calendar_connected: false,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsedState] = useState(false);
  const [theme, setThemeState] = useState<"light" | "dark" | "system">("light");
  const [userSettings, setUserSettingsState] = useState<UserSettings | null>(null);
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  const [googleCalendarConnected, setGoogleCalendarConnectedState] = useState(false);
  const [activePage, setActivePage] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpenState] = useState(false);
  const [shortcuts, setShortcuts] = useState<Shortcut[]>([]);

  const sidebarWidth = sidebarCollapsed ? 64 : 256;

  // Load settings and shortcuts from Supabase
  useEffect(() => {
    const loadData = async () => {
      try {
        const supabase = getSupabaseClient();
        const { data: { session } } = await supabase.auth.getSession();

        if (!session?.user) {
          setIsLoadingSettings(false);
          return;
        }

        // Load user settings
        const { data: settingsData } = await supabase
          .from("user_settings")
          .select("*")
          .eq("user_id", session.user.id)
          .single();

        if (settingsData) {
          setUserSettingsState(settingsData);
          setSidebarCollapsedState(settingsData.sidebar_collapsed ?? false);
          setThemeState((settingsData.theme as "light" | "dark" | "system") || "light");
          setGoogleCalendarConnectedState(settingsData.google_calendar_connected ?? false);
        } else {
          // Create default settings
          const { data: newSettings } = await supabase
            .from("user_settings")
            .insert({
              user_id: session.user.id,
              ...defaultSettings,
            })
            .select()
            .single();

          if (newSettings) {
            setUserSettingsState(newSettings);
          }
        }

        // Load shortcuts
        const { data: shortcutsData } = await supabase
          .from("shortcuts")
          .select("*")
          .eq("user_id", session.user.id)
          .order("sort_order", { ascending: true });

        if (shortcutsData) {
          setShortcuts(shortcutsData);
        }
      } catch (error) {
        console.error("Error loading user data:", error);
      } finally {
        setIsLoadingSettings(false);
      }
    };

    loadData();
  }, []);

  // Save settings to Supabase
  const saveUserSettings = useCallback(async () => {
    if (!userSettings?.user_id) return;

    try {
      const supabase = getSupabaseClient();
      await supabase
        .from("user_settings")
        .update({
          sidebar_collapsed: sidebarCollapsed,
          theme,
          google_calendar_connected: googleCalendarConnected,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userSettings.user_id);
    } catch (error) {
      console.error("Error saving user settings:", error);
    }
  }, [userSettings, sidebarCollapsed, theme, googleCalendarConnected]);

  // Auto-save settings when they change
  useEffect(() => {
    if (!isLoadingSettings && userSettings) {
      const timer = setTimeout(() => {
        saveUserSettings();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [sidebarCollapsed, theme, googleCalendarConnected, isLoadingSettings, userSettings, saveUserSettings]);

  const setSidebarCollapsed = (collapsed: boolean) => {
    setSidebarCollapsedState(collapsed);
  };

  const toggleSidebar = () => {
    setSidebarCollapsedState((prev) => !prev);
  };

  const setTheme = (newTheme: "light" | "dark" | "system") => {
    setThemeState(newTheme);
  };

  const setUserSettings = (settings: UserSettings | null) => {
    setUserSettingsState(settings);
  };

  const setGoogleCalendarConnected = (connected: boolean) => {
    setGoogleCalendarConnectedState(connected);
  };

  const setMobileMenuOpen = (open: boolean) => {
    setMobileMenuOpenState(open);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpenState((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpenState(false);
  };

  // Shortcut CRUD operations
  const addShortcut = async (shortcut: Omit<Shortcut, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    if (!userSettings?.user_id) return;

    try {
      const supabase = getSupabaseClient();
      const newShortcut = {
        user_id: userSettings.user_id,
        ...shortcut,
      };

      const { data, error } = await supabase
        .from("shortcuts")
        .insert(newShortcut)
        .select()
        .single();

      if (error) throw error;
      if (data) {
        setShortcuts((prev) => [...prev, data]);
      }
    } catch (error) {
      console.error("Error adding shortcut:", error);
      throw error;
    }
  };

  const updateShortcut = async (id: string, updates: Partial<Shortcut>) => {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from("shortcuts")
        .update(updates)
        .eq("id", id);

      if (error) throw error;
      setShortcuts((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
      );
    } catch (error) {
      console.error("Error updating shortcut:", error);
      throw error;
    }
  };

  const deleteShortcut = async (id: string) => {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.from("shortcuts").delete().eq("id", id);

      if (error) throw error;
      setShortcuts((prev) => prev.filter((s) => s.id !== id));
    } catch (error) {
      console.error("Error deleting shortcut:", error);
      throw error;
    }
  };

  return (
    <AppContext.Provider
      value={{
        sidebarCollapsed,
        setSidebarCollapsed,
        toggleSidebar,
        sidebarWidth,
        theme,
        setTheme,
        userSettings,
        setUserSettings,
        saveUserSettings,
        isLoadingSettings,
        googleCalendarConnected,
        setGoogleCalendarConnected,
        activePage,
        setActivePage,
        mobileMenuOpen,
        setMobileMenuOpen,
        toggleMobileMenu,
        closeMobileMenu,
        shortcuts,
        addShortcut,
        updateShortcut,
        deleteShortcut,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
