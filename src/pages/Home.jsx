import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Truck, Leaf, ChefHat, Clock, MapPin, Phone, Quote, Star } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useSettings } from '../lib/useSettings'
import { money } from '../lib/format'
import ProductCard from '../components/ProductCard'
import SectionHeading from '../components/SectionHeading'
import Rating from '../components/Rating'
import { CardSkeleton } from '../components/Loader'

export default function Home() {
  const settings = useSettings()
  const [categories, setCategories] = useState([])
  const [popular, setPopular] = useState([])
  const [featured, setFeatured] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    async function load() {
      const [cats, pop, feat, rev] = await Promise.all([
        supabase.from('categories').select('*').eq('is_active', true).order('position'),
        supabase.from('menu_items').select('*').eq('is_popular', true).eq('is_available', true).limit(4),
        supabase.from('menu_items').select('*').eq('is_featured', true).eq('is_available', true).limit(3),
        supabase.from('reviews').select('*, menu_items(name)').eq('is_published', true).gte('rating', 5).order('created_at', { ascending: false }).limit(6),
      ])
      if (!alive) return
      setCategories(cats.data || [])
      setPopular(pop.data || [])
      setFeatured(feat.data || [])
      setReviews(rev.data || [])
      setLoading(false)
    }
    load()
    return () => { alive = false }
  }, [])

  return (
    <div>
      {/* hero */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden">
        <img src="https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=2000&q=80" alt="Sushi platter"
          className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/40" />
        <div className="container-x relative z-10 pt-28 pb-20">
          <div className="max-w-2xl">
            <p className="eyebrow animate-fadeUp text-crimson-light">Tokyo discipline · Cairo kitchen</p>
            <h1 className="mt-5 animate-fadeUp font-display text-[3.1rem] leading-[0.98] text-white sm:text-7xl" style={{ animationDelay: '80ms' }}>
              Discover the<br /><span className="italic text-crimson-light">Art of Sushi</span>
            </h1>
            <p className="mt-6 max-w-md animate-fadeUp text-base leading-relaxed text-white/70" style={{ animationDelay: '160ms' }}>
              Fresh Ingredients. Authentic Flavors. Unforgettable Experience.
            </p>
            <div className="mt-9 flex animate-fadeUp flex-wrap gap-3" style={{ animationDelay: '240ms' }}>
              <Link to="/menu" className="btn-primary">Order Now <ArrowRight size={16} /></Link>
              <Link to="/menu" className="btn-light">Explore Menu</Link>
            </div>
            <div className="mt-14 flex animate-fadeUp gap-10 border-t border-white/15 pt-6" style={{ animationDelay: '320ms' }}>
              {[['Daily', 'fish delivery'], ['35 min', 'average delivery'], ['4.9', 'from 1,200 reviews']].map(([big, small]) => (
                <div key={small}>
                  <p className="font-display text-2xl text-white">{big}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.24em] text-white/45">{small}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <span className="absolute bottom-10 right-8 hidden font-display text-[11rem] leading-none text-white/5 lg:block">寿司</span>
      </section>

      {/* trust strip */}
      <section className="border-b border-ink/10 bg-washi">
        <div className="container-x grid gap-6 py-8 sm:grid-cols-3">
          {[
            [Leaf, 'Daily fish delivery', 'Cut and served the same day, never frozen twice.'],
            [Truck, 'Delivery across Cairo', 'Maadi to New Cairo, chilled all the way.'],
            [ChefHat, 'Counter-trained chefs', 'Ten years at the sushi counter, one standard.'],
          ].map(([Icon, title, text]) => (
            <div key={title} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/15 text-crimson"><Icon size={16} /></span>
              <div>
                <p className="text-sm font-medium text-ink">{title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink/50">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* collections */}
      <section className="container-x py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="The menu" title="Featured collections" subtitle="Six counters, one kitchen. Start where you like." />
          <Link to="/menu" className="link-quiet flex items-center gap-2 text-sm">See the full menu <ArrowRight size={15} /></Link>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, i) => (
            <Link key={cat.id} to={`/menu?category=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl bg-ink" style={{ minHeight: i === 0 ? 320 : 240 }}>
              <img src={cat.image_url} alt={cat.name} className="absolute inset-0 h-full w-full object-cover opacity-75 transition duration-700 group-hover:scale-105 group-hover:opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
              <div className="relative flex h-full flex-col justify-end p-6">
                <h3 className="font-display text-2xl text-white">{cat.name}</h3>
                <p className="mt-1 line-clamp-1 max-w-xs text-xs text-white/55">{cat.description}</p>
                <span className="mt-3 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-crimson-light">
                  Explore <ArrowRight size={12} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* best sellers */}
      <section className="bg-white py-20">
        <div className="container-x">
          <SectionHeading eyebrow="Loved by the city" title="Best-selling dishes" subtitle="What Cairo orders again the following week." />
          <div className="mt-10">
            {loading ? <CardSkeleton count={4} /> : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {popular.map((item) => <ProductCard key={item.id} item={item} compact />)}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* chef's recommendations */}
      <section className="container-x py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="relative">
            <img src="https://images.unsplash.com/photo-1502364271109-0a9a75a2a9df?w=1200&q=80" alt="Chef at the counter"
              className="aspect-[4/5] w-full rounded-2xl object-cover" />
            <div className="absolute -bottom-6 -right-2 max-w-[220px] rounded-xl bg-ink p-5 text-washi shadow-soft sm:right-6">
              <p className="font-display text-lg leading-snug">"Rice at body temperature. Fish colder than the room. Everything else is detail."</p>
              <p className="mt-3 text-[10px] uppercase tracking-[0.24em] text-washi/40">Head chef</p>
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Chef's table" title="Recommendations from the counter"
              subtitle="Three plates our head chef would put in front of you tonight." />
            <div className="mt-8 divide-y divide-ink/10">
              {featured.map((item) => (
                <Link key={item.id} to={`/menu/${item.slug}`} className="group flex items-center gap-4 py-4">
                  <img src={item.image_url} alt={item.name} className="h-20 w-20 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h4 className="font-display text-xl text-ink transition group-hover:text-crimson">{item.name}</h4>
                      <span className="shrink-0 text-sm font-medium text-ink/70">{money(item.price)}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink/50">{item.description}</p>
                  </div>
                </Link>
              ))}
            </div>
            <Link to="/menu" className="btn-outline mt-8">See everything <ArrowRight size={15} /></Link>
          </div>
        </div>
      </section>

      {/* offers */}
      <section className="bg-ink py-20 text-washi">
        <div className="container-x grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="eyebrow text-crimson-light">This week</p>
            <h2 className="h-serif mt-3 text-washi">Combos built for the table</h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-washi/55">
              Platters from 16 to 80 pieces, packed with ginger, wasabi and the sauces that matter. Use a code at checkout.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {[['WELCOME10', '10% off your first order'], ['SUSHI50', 'EGP 50 off over 600']].map(([code, text]) => (
                <div key={code} className="rounded-xl border border-dashed border-washi/25 px-4 py-3">
                  <p className="font-display text-lg tracking-[0.12em] text-washi">{code}</p>
                  <p className="mt-0.5 text-[11px] text-washi/45">{text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {popular.slice(0, 2).map((item) => (
              <Link key={item.id} to={`/menu/${item.slug}`} className="group overflow-hidden rounded-2xl bg-ink-soft">
                <img src={item.image_url} alt={item.name} className="aspect-square w-full object-cover transition duration-700 group-hover:scale-105" />
                <div className="p-4">
                  <p className="font-display text-lg text-washi">{item.name}</p>
                  <p className="text-xs text-washi/45">{money(item.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* reviews */}
      <section className="container-x py-20">
        <SectionHeading align="center" eyebrow="Guests" title="What the table says" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {reviews.slice(0, 3).map((r) => (
            <figure key={r.id} className="rounded-2xl border border-ink/10 bg-white p-6">
              <Quote size={20} className="text-crimson/30" />
              <blockquote className="mt-3 text-sm leading-relaxed text-ink/70">{r.comment}</blockquote>
              <figcaption className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4">
                <div>
                  <p className="text-sm font-medium text-ink">{r.author_name}</p>
                  <p className="text-[11px] text-ink/40">{r.menu_items?.name}</p>
                </div>
                <Rating value={r.rating} size={12} />
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* about + location */}
      <section className="border-t border-ink/10 bg-white py-20">
        <div className="container-x grid gap-14 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="About Sushi Lovers" title="A quiet counter in a loud city"
              subtitle="We opened with twelve seats, one rice pot and a rule: nothing leaves the counter that we would not serve at home. Six years later the room is bigger and the rule has not moved." />
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {settings.opening_hours?.map((h) => (
                <div key={h.day} className="rounded-xl border border-ink/10 p-4">
                  <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-ink/45"><Clock size={13} /> {h.day}</p>
                  <p className="mt-1.5 text-sm font-medium text-ink">{h.hours}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-3 text-sm text-ink/60">
              <p className="flex items-start gap-3"><MapPin size={16} className="mt-0.5 shrink-0 text-crimson" />{settings.address}</p>
              <p className="flex items-center gap-3"><Phone size={16} className="shrink-0 text-crimson" />{settings.phone}</p>
            </div>
            <Link to="/contact" className="btn-outline mt-8">Find us <ArrowRight size={15} /></Link>
          </div>
          <div className="overflow-hidden rounded-2xl border border-ink/10">
            <iframe
              title="Sushi Lovers location"
              src={`https://www.google.com/maps?q=${encodeURIComponent(settings.map_query || settings.address)}&output=embed`}
              className="h-full min-h-[380px] w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
      </section>
    </div>
  )
}
