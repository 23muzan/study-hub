import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Faltan variables de entorno de Supabase");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  profiles: {
    id: string;
    email: string | null;
    full_name: string | null;
    avatar_url: string | null;
    created_at: string;
  };
  tests: {
    id: string;
    user_id: string;
    title: string;
    subject: string;
    score: number;
    total_questions: number;
    created_at: string;
  };
  test_questions: {
    id: string;
    test_id: string;
    question: string;
    options: string[];
    correct_answer: number;
    user_answer: number | null;
    is_correct: boolean | null;
    explanation: string | null;
    created_at: string;
  };
  failed_questions: {
    id: string;
    user_id: string;
    question: string;
    options: string[];
    correct_answer: number;
    user_answer: number | null;
    explanation: string | null;
    subject: string | null;
    reviewed: boolean;
    created_at: string;
  };
};
