export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      exercises: {
        Row: {
          id: string;
          user_id: string | null;
          name: string;
          category: string;
          type: "weighted" | "bodyweight" | "bodyweight_weighted" | "cardio";
          primary_muscle: string;
          secondary_muscles: string[];
          instructions: string | null;
          is_custom: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          name: string;
          category: string;
          type: "weighted" | "bodyweight" | "bodyweight_weighted" | "cardio";
          primary_muscle: string;
          secondary_muscles?: string[];
          instructions?: string | null;
          is_custom?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          name?: string;
          category?: string;
          type?: "weighted" | "bodyweight" | "bodyweight_weighted" | "cardio";
          primary_muscle?: string;
          secondary_muscles?: string[];
          instructions?: string | null;
          is_custom?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      routines: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          name: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      routine_exercises: {
        Row: {
          id: string;
          routine_id: string;
          exercise_id: string;
          display_order: number;
          default_sets: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          routine_id: string;
          exercise_id: string;
          display_order: number;
          default_sets?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          routine_id?: string;
          exercise_id?: string;
          display_order?: number;
          default_sets?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      workouts: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          duration_minutes: number | null;
          notes: string | null;
          body_weight_kg: number | null;
          post_workout_photo_url: string | null;
          overall_effort: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          date?: string;
          duration_minutes?: number | null;
          notes?: string | null;
          body_weight_kg?: number | null;
          post_workout_photo_url?: string | null;
          overall_effort?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          date?: string;
          duration_minutes?: number | null;
          notes?: string | null;
          body_weight_kg?: number | null;
          post_workout_photo_url?: string | null;
          overall_effort?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      workout_exercises: {
        Row: {
          id: string;
          workout_id: string;
          exercise_id: string;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          workout_id: string;
          exercise_id: string;
          display_order: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          workout_id?: string;
          exercise_id?: string;
          display_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      sets: {
        Row: {
          id: string;
          workout_exercise_id: string;
          set_number: number;
          reps: number;
          weight_kg: number | null;
          effort: number | null;
          is_completed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          workout_exercise_id: string;
          set_number: number;
          reps: number;
          weight_kg?: number | null;
          effort?: number | null;
          is_completed?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          workout_exercise_id?: string;
          set_number?: number;
          reps?: number;
          weight_kg?: number | null;
          effort?: number | null;
          is_completed?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      body_measurements: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          weight_kg: number;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          date?: string;
          weight_kg: number;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          date?: string;
          weight_kg?: number;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      personal_records: {
        Row: {
          id: string;
          user_id: string;
          exercise_id: string | null;
          record_type: string;
          value: number;
          achieved_at: string;
          workout_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          exercise_id?: string | null;
          record_type: string;
          value: number;
          achieved_at: string;
          workout_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          exercise_id?: string | null;
          record_type?: string;
          value?: number;
          achieved_at?: string;
          workout_id?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
