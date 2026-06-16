// Shared application types. These mirror the database schema in
// supabase/migrations/001_initial_schema.sql but are hand-maintained so the app
// has clean, app-friendly names to work with. The generated Supabase types live
// in lib/supabase/types.ts and are used for raw query typing.

export type ShiftPattern =
  | 'rotating'
  | 'fixed_nights'
  | 'fixed_days'
  | 'fixed_evenings'
  | 'continental'
  | 'custom';

export type Chronotype = 'morning' | 'evening' | 'intermediate';

export type ShiftType = 'day' | 'evening' | 'night' | 'off' | 'rest';

export type WearableProvider = 'garmin' | 'fitbit';

export type SleepSource = 'manual' | 'garmin' | 'fitbit';

export interface Profile {
  id: string;
  display_name: string;
  job_type: string | null;
  shift_pattern: ShiftPattern;
  chronotype: Chronotype | null;
  has_wearable: boolean;
  wearable_type: WearableProvider | 'none' | null;
  phone: string | null;
  sms_reminders: boolean;
  timezone: string;
  created_at: string;
}

export interface Shift {
  id: string;
  user_id: string;
  shift_type: ShiftType;
  start_time: string; // ISO UTC
  end_time: string; // ISO UTC
  location: string | null;
  notes: string | null;
  created_at: string;
}

export interface SleepLog {
  id: string;
  user_id: string;
  sleep_start: string; // ISO UTC
  sleep_end: string; // ISO UTC
  quality_score: number | null;
  source: SleepSource;
  raw_data: Record<string, unknown> | null;
  logged_at: string;
}

export interface Prescription {
  id: string;
  user_id: string;
  week_start: string; // YYYY-MM-DD
  week_end: string; // YYYY-MM-DD
  prescription: WeeklyPrescription;
  generated_at: string;
}

export interface DailyPlan {
  id: string;
  prescription_id: string;
  user_id: string;
  plan_date: string;
  sleep_start: string | null;
  sleep_end: string | null;
  nap_start: string | null;
  nap_end: string | null;
  light_exposure_times: Record<string, unknown> | null;
  meal_times: Record<string, unknown> | null;
  notes: string | null;
}

// The JSON shape Claude returns and we persist in prescriptions.prescription.
export interface WeeklyPrescription {
  week_summary: string;
  days: PrescriptionDay[];
}

export interface PrescriptionDay {
  date: string; // YYYY-MM-DD
  shift: string;
  sleep_window: {
    start: string; // HH:MM 24hr
    end: string;
    rationale: string;
  };
  nap: {
    recommended: boolean;
    start: string | null;
    end: string | null;
    rationale: string | null;
  };
  light_exposure: {
    seek_light_at: string | null;
    avoid_light_from: string | null;
    rationale: string;
  };
  meal_timing: {
    first_meal: string;
    last_meal: string;
    rationale: string;
  };
  key_tip: string;
}
