import { createClient } from "@supabase/supabase-js";
import "expo-sqlite/localStorage/install";

const supabaseUrl =
  process.env.SUPABASE_URL || "https://afrnfothgfacbagdsfra.supabase.co";
const supabasePublishableKey =
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFmcm5mb3RoZ2ZhY2JhZ2RzZnJhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI4MjMyMzQsImV4cCI6MjA5ODM5OTIzNH0.bIm95u78M0SoRi2u0ncoBinvGhxPRFTLCvd6doNOPnE";
export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    storage: localStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
