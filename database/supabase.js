const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.SUPABASE_URL || 'https://hcuxncrfuzufjztflsly.supabase.co'
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhjdXhuY3JmdXp1Zmp6dGZsc2x5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU0MTYzMzQsImV4cCI6MjA3MDk5MjMzNH0.zRwOb8AI0HU7n558dATg-0PGdhHBKMmLaLNSkV7ds'

const supabase = createClient(supabaseUrl, supabaseKey)

module.exports = supabase;