const SUPABASE_URL = "TU_PROYECTO_URL";
const SUPABASE_KEY = "TU_ANON_KEY";

const db = supabase.crateClient(
    SUPABASE_URL,
    SUPABASE_KEY
);