// Database Types for Supabase Tables

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          user_id: string;
          full_name: string | null;
          avatar_url: string | null;
          email: string | null;
          google_calendar_connected: boolean;
          google_calendar_token: Json | null;
          google_calendar_refresh_token: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          email?: string | null;
          google_calendar_connected?: boolean;
          google_calendar_token?: Json | null;
          google_calendar_refresh_token?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          email?: string | null;
          google_calendar_connected?: boolean;
          google_calendar_token?: Json | null;
          google_calendar_refresh_token?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      shortcuts: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          url: string;
          icon: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          url: string;
          icon?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          url?: string;
          icon?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      projects: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          color: string | null;
          status: 'active' | 'completed' | 'archived' | 'on_hold';
          priority: 'low' | 'medium' | 'high' | 'urgent';
          deadline: string | null;
          google_event_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          color?: string | null;
          status?: 'active' | 'completed' | 'archived' | 'on_hold';
          priority?: 'low' | 'medium' | 'high' | 'urgent';
          deadline?: string | null;
          google_event_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          color?: string | null;
          status?: 'active' | 'completed' | 'archived' | 'on_hold';
          priority?: 'low' | 'medium' | 'high' | 'urgent';
          deadline?: string | null;
          google_event_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      notes: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          content: string;
          color: string | null;
          is_pinned: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          content: string;
          color?: string | null;
          is_pinned?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          content?: string;
          color?: string | null;
          is_pinned?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      user_settings: {
        Row: {
          id: string;
          user_id: string;
          panel_calendars_width: number;
          panel_projects_height: number;
          sidebar_collapsed: boolean;
          theme: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          panel_calendars_width?: number;
          panel_projects_height?: number;
          sidebar_collapsed?: boolean;
          theme?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          panel_calendars_width?: number;
          panel_projects_height?: number;
          sidebar_collapsed?: boolean;
          theme?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      activity_log: {
        Row: {
          id: string;
          user_id: string;
          action: string;
          entity_type: string;
          entity_id: string;
          metadata: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          action: string;
          entity_type: string;
          entity_id: string;
          metadata?: Json | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          action?: string;
          entity_type?: string;
          entity_id?: string;
          metadata?: Json | null;
          created_at?: string;
        };
      };
    };
  };
}

// Type exports
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Shortcut = Database['public']['Tables']['shortcuts']['Row'];
export type Project = Database['public']['Tables']['projects']['Row'];
export type Note = Database['public']['Tables']['notes']['Row'];
export type UserSettings = Database['public']['Tables']['user_settings']['Row'];
export type ActivityLog = Database['public']['Tables']['activity_log']['Row'];
