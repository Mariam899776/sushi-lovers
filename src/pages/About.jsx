import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useSettings } from '../lib/useSettings'
import SectionHeading from '../components/SectionHeading'

export default function About() {
  const settings = useSettings()
  return (
    <div className="pt-[120px] pb-24">
      <div className="container-x">
        <p className="eyebrow">Our story</p>
        <h1 className="h-serif mt-3 max-w-2xl">A sushi counter built on one rule</h1>
        <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-ink/60">
          Sushi Lovers started with twelve seats in Maadi and a stubborn idea: that a neighbourhood restaurant
          could hold the same standard as a counter in Tokyo. The room grew. The rule did not move.
        </p>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          <img src="https://images.unsplash.com/photo-1623133894375-ce20135ee521?w=900&q=80" alt="Hands rolling sushi" className="aspect-[4/5] w-full rounded-2xl object-cover sm:col-span-2" />
          <img src="https://images.unsplash.com/photo-1602273660127-a0000560a4c1?w=900&q=80" alt="Table spread" className="aspect-[4/5] w-full rounded-2xl object-cover" />
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-3">
          {[
            ['Fish', 'Two deliveries a week, cut in house, never refrozen. If it is not good enough for the counter, it does not go in a roll.'],
            ['Rice', 'Akazu-seasoned at body temperature. We cook in small batches through service so nothing sits.'],
            ['Room', 'Low light, warm wood, and a counter you can watch. Book the counter if you want the full thing.'],
          ].map(([title, text]) => (
            <div key={title}>
              <h3 className="font-display text-2xl">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">{text}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-2xl bg-ink p-10 text-washi">
          <SectionHeading light eyebrow="Visit" title="The counter is open" subtitle={settings.address} />
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {settings.opening_hours?.map((h) => (
              <div key={h.day} className="rounded-xl border border-washi/15 p-4">
                <p className="text-[10px] uppercase tracking-[0.2em] text-washi/40">{h.day}</p>
                <p className="mt-1 text-sm text-washi/85">{h.hours}</p>
              </div>
            ))}
          </div>
          <Link to="/contact" className="btn-light mt-8">Directions <ArrowRight size={15} /></Link>
        </div>
      </div>
    </div>
  )
}
