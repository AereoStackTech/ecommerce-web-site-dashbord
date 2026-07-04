import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://hqbkieqgdbjzfgunvfdg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhxYmtpZXFnZGJqemZndW52ZmRnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1Mzc2NTcsImV4cCI6MjA5NTExMzY1N30.xt9ZIndAwN7XJJydmmCOqIyd4MZ3eev1t-aqXLAUen0';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
