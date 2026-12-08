// Public Supabase settings for the browser (the URL and anon key are designed to be public;
// all access is limited by row-level security). Reads whichever names the Vercel integration set.
module.exports = (req, res) => {
  const e = process.env;
  const url = e.SUPABASE_URL || e.NEXT_PUBLIC_SUPABASE_URL || e.VITE_SUPABASE_URL || '';
  const anonKey = e.SUPABASE_ANON_KEY || e.NEXT_PUBLIC_SUPABASE_ANON_KEY || e.VITE_SUPABASE_ANON_KEY || '';
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.status(200).json(url && anonKey ? { url, anonKey } : { url: '', anonKey: '' });
};
