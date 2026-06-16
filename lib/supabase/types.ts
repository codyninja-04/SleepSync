// Database types. In a live project these are generated with:
//   npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/supabase/types.ts
// They are committed here by hand so the typed client compiles before you have
// run the generator against your own project.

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
          display_name: string;
          job_type: string | null;
          shift_pattern: string;
          chronotype: string | null;
          has_wearable: boolean;
          wearable_type: string | null;
          phone: string | null;
          sms_reminders: boolean;
          timezone: string;
          created_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          job_type?: string | null;
          shift_pattern?: string;
          chronotype?: string | null;
          has_wearable?: boolean;
          wearable_type?: string | null;
          phone?: string | null;
          sms_reminders?: boolean;
          timezone?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      shifts: {
        Row: {
          id: string;
          user_id: string;
          shift_type: string;
          start_time: string;
          end_time: string;
          location: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          shift_type: string;
          start_time: string;
          end_time: string;
          location?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['shifts']['Insert']>;
        Relationships: [];
      };
      prescriptions: {
        Row: {
          id: string;
          user_id: string;
          week_start: string;
          week_end: string;
          prescription: Json;
          generated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          week_start: string;
          week_end: string;
          prescription: Json;
          generated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['prescriptions']['Insert']>;
        Relationships: [];
      };
      daily_plans: {
        Row: {
          id: string;
          prescription_id: string;
          user_id: string;
          plan_date: string;
          sleep_start: string | null;
          sleep_end: string | null;
          nap_start: string | null;
          nap_end: string | null;
          light_exposure_times: Json | null;
          meal_times: Json | null;
          notes: string | null;
        };
        Insert: {
          id?: string;
          prescription_id: string;
          user_id: string;
          plan_date: string;
          sleep_start?: string | null;
          sleep_end?: string | null;
          nap_start?: string | null;
          nap_end?: string | null;
          light_exposure_times?: Json | null;
          meal_times?: Json | null;
          notes?: string | null;
        };
        Update: Partial<Database['public']['Tables']['daily_plans']['Insert']>;
        Relationships: [];
      };
      sleep_logs: {
        Row: {
          id: string;
          user_id: string;
          sleep_start: string;
          sleep_end: string;
          quality_score: number | null;
          source: string;
          raw_data: Json | null;
          logged_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          sleep_start: string;
          sleep_end: string;
          quality_score?: number | null;
          source?: string;
          raw_data?: Json | null;
          logged_at?: string;
        };
        Update: Partial<Database['public']['Tables']['sleep_logs']['Insert']>;
        Relationships: [];
      };
      wearable_tokens: {
        Row: {
          id: string;
          user_id: string;
          provider: string;
          access_token: string;
          refresh_token: string | null;
          expires_at: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          provider: string;
          access_token: string;
          refresh_token?: string | null;
          expires_at?: string | null;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['wearable_tokens']['Insert']>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}
