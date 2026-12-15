import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// Settings are read once and kept in memory. `inflight` holds the request that is
// already running, so ten components asking at the same moment still make one call.
let cache = null
let inflight = null

// What the site shows if the settings table cannot be reached, so a network problem
// never leaves a blank page.
export const FALLBACK_SETTINGS = {
  id: 1,
  name: 'Sushi Lovers',
  tagline: 'Discover the Art of Sushi',
  phone: '+20 100 000 0000',
  email: 'hello@sushilovers.eg',
  address: '12 Road 9, Maadi, Cairo, Egypt',
  map_query: 'Road 9, Maadi, Cairo, Egypt',
  opening_hours: [
    { day: 'Saturday – Thursday', hours: '12:00 PM – 12:00 AM' },
    { day: 'Friday', hours: '1:00 PM – 1:00 AM' },
  ],
  delivery_fee: 35,
  free_delivery_threshold: 500,
  min_order: 150,
  prep_time: 35,
  delivery_zones: [
    { name: 'Maadi', fee: 25 },
    { name: 'Zamalek', fee: 35 },
    { name: 'New Cairo', fee: 45 },
    { name: 'Nasr City', fee: 40 },
    { name: '6th of October', fee: 50 },
  ],
  payment_cod: true,
  payment_card: false,
  announcement: 'Free delivery on orders over EGP 500 · Fresh fish delivered daily',
  whatsapp: '+201000000000',
  instagram: 'https://instagram.com',
  facebook: 'https://facebook.com',
}

// Returns the cached copy if there is one, the running request if there is one, and
// otherwise starts the read. A failure falls back to the defaults above.
export function fetchSettings() {
  if (cache) return Promise.resolve(cache)
  if (!inflight) {
    inflight = supabase.from('restaurant_settings').select('*').eq('id', 1).maybeSingle()
      .then(({ data }) => {
        cache = { ...FALLBACK_SETTINGS, ...(data || {}) }
        inflight = null
        return cache
      })
      .catch(() => { inflight = null; cache = FALLBACK_SETTINGS; return cache })
  }
  return inflight
}

export function clearSettingsCache() { cache = null }

export function useSettings() {
  const [settings, setSettings] = useState(cache || FALLBACK_SETTINGS)
  useEffect(() => {
    let alive = true
    fetchSettings().then((s) => { if (alive) setSettings(s) })
    return () => { alive = false }
  }, [])
  return settings
}
