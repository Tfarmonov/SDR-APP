import Link from 'next/link';
import {
  Heart, Activity, Users, Building2, Calendar, ChevronRight,
  ArrowRight, CheckCircle, Star, Quote
} from 'lucide-react';

const stats = [
  { value: '50+', label: 'Universities Reached' },
  { value: '10K+', label: 'People Trained' },
  { value: '100%', label: 'Free Events' },
  { value: '5+', label: 'Lives Impacted' },
];

const programs = [
  {
    icon: Activity,
    title: 'Cardiac Awareness Events',
    desc: 'Live, high-energy events delivered directly to your campus or organization—at no cost.',
  },
  {
    icon: Heart,
    title: 'CPR Confidence Training',
    desc: 'Hands-on CPR awareness sessions that turn bystanders into first responders.',
  },
  {
    icon: CheckCircle,
    title: 'AED Readiness',
    desc: 'Demystifying the defibrillator so anyone can use one confidently in an emergency.',
  },
];

const testimonials = [
  {
    quote: 'HeartStrong came to our campus and completely changed how our team thinks about cardiac safety. We now have AEDs at every practice and everyone knows how to use them.',
    author: 'Coach Marcus T.',
    role: 'Division I Football Coach',
  },
  {
    quote: 'After attending a HeartStrong event, I performed CPR on a teammate who collapsed at practice. The training I received literally saved his life.',
    author: 'Jenna R.',
    role: 'Division I Soccer Player',
  },
  {
    quote: "This isn't just training—it's a movement. HeartStrong is doing what no one else is doing for college athletics.",
    author: 'Dr. Patricia M.',
    role: 'Athletic Director',
  },
];

const upcomingEvents = [
  { date: 'Jul 15', year: '2026', title: 'University of Illinois Cardiac Readiness Day', location: 'Champaign, IL', spots: 12 },
  { date: 'Aug 2', year: '2026', title: 'Indiana University Athletics Workshop', location: 'Bloomington, IN', spots: 8 },
  { date: 'Aug 20', year: '2026', title: 'Purdue Athletics CPR Awareness Event', location: 'West Lafayette, IN', spots: 15 },
];

const partners = [
  'University of Illinois', 'Indiana University', 'Purdue University',
  'Northwestern University', 'Ohio State', 'Penn State',
];

export default function HomePage() {
  return (
    <>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-red-950 via-red-800 to-slate-900 text-white min-h-[92vh] flex items-center">
        {/* Dot pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        {/* ECG decoration */}
        <div className="absolute bottom-0 inset-x-0 h-32 opacity-10">
          <svg viewBox="0 0 1200 100" preserveAspectRatio="none" className="w-full h-full">
            <polyline
              points="0,60 150,60 200,60 220,10 240,95 260,40 280,75 300,60 500,60 520,60 540,15 560,90 580,35 600,70 620,60 900,60 920,60 940,20 960,85 980,45 1000,65 1020,60 1200,60"
              fill="none"
              stroke="white"
              strokeWidth="3"
            />
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-red-200 text-xs font-semibold uppercase tracking-widest px-4 py-2 rounded-full mb-8">
            <Activity className="w-3.5 h-3.5" />
            Cardiac Readiness in Athletics
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight mb-6">
            Every Heartbeat
            <br />
            <span className="text-red-300">Deserves a</span>
            <br />
            Fighting Chance
          </h1>

          <p className="text-lg sm:text-xl text-red-100 max-w-2xl mx-auto mb-10 leading-relaxed">
            We deliver free, high-impact cardiac awareness events to universities and
            organizations nationwide—training athletes, coaches, and bystanders to act
            when every second counts.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/heartsrong/events"
              className="inline-flex items-center gap-2 bg-white text-red-700 hover:bg-red-50 px-8 py-4 rounded-full text-base font-bold transition-colors shadow-lg shadow-black/20"
            >
              Host a Free Event
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/heartsrong/about"
              className="inline-flex items-center gap-2 border border-white/30 hover:bg-white/10 text-white px-8 py-4 rounded-full text-base font-semibold transition-colors"
            >
              Our Story
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Scroll hint */}
          <div className="mt-20 flex justify-center">
            <div className="w-6 h-10 rounded-full border-2 border-white/30 flex items-start justify-center pt-1.5">
              <div className="w-1 h-2.5 bg-white/60 rounded-full animate-bounce" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="bg-red-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-4xl font-extrabold text-white mb-1">{s.value}</div>
                <div className="text-red-200 text-sm font-medium">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Mission ── */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <span className="text-red-700 text-xs font-bold uppercase tracking-widest">Our Mission</span>
            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">
              Turning Bystanders Into Lifesavers
            </h2>
            <p className="mt-5 text-lg text-slate-600 leading-relaxed">
              Every 12 minutes, sudden cardiac arrest claims a life—many of them young athletes
              in the prime of their health. HeartStrong exists to close the gap between
              collapse and survival by putting awareness, confidence, and training in the hands
              of every person on the field, in the stands, and on the sidelines.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: '👁️', title: 'Awareness', desc: 'Understanding the signs and risk factors of sudden cardiac arrest before an emergency happens.' },
              { icon: '💪', title: 'Confidence', desc: 'Eliminating the hesitation that costs lives by building real confidence in CPR and AED use.' },
              { icon: '⚡', title: 'Action', desc: 'Equipping every bystander with the readiness to step in and become the difference between life and death.' },
            ].map((item) => (
              <div key={item.title} className="text-center p-8 rounded-2xl bg-slate-50 hover:bg-red-50 transition-colors group">
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-red-700 transition-colors">{item.title}</h3>
                <p className="text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Programs ── */}
      <section className="bg-slate-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-red-700 text-xs font-bold uppercase tracking-widest">What We Do</span>
            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">Our Programs</h2>
            <p className="mt-4 text-slate-600 text-lg">
              Three powerful pillars that build a cardiac-ready culture in every athletic program we serve.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {programs.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md border border-slate-100 hover:border-red-200 transition-all group">
                <div className="w-12 h-12 bg-red-100 group-hover:bg-red-700 rounded-xl flex items-center justify-center mb-5 transition-colors">
                  <Icon className="w-6 h-6 text-red-700 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
                <p className="text-slate-600 leading-relaxed mb-4">{desc}</p>
                <Link
                  href="/heartsrong/programs"
                  className="inline-flex items-center gap-1 text-red-700 text-sm font-semibold hover:gap-2 transition-all"
                >
                  Learn more <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/heartsrong/programs"
              className="inline-flex items-center gap-2 bg-red-700 hover:bg-red-800 text-white px-8 py-3.5 rounded-full font-semibold transition-colors"
            >
              Explore All Programs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Story ── */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Visual */}
            <div className="relative">
              <div className="aspect-square rounded-3xl bg-gradient-to-br from-red-900 to-red-700 flex items-center justify-center shadow-2xl shadow-red-200">
                <div className="text-center text-white px-10">
                  <Heart className="w-20 h-20 fill-white/20 stroke-white mx-auto mb-6" />
                  <p className="text-2xl font-bold leading-tight">
                    "My teammates saved my life. Now we train others to do the same."
                  </p>
                  <p className="mt-4 text-red-200 font-medium">— Colin Blandford, Founder</p>
                </div>
              </div>
              {/* Floating card */}
              <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl shadow-xl p-5 border border-red-100 max-w-[200px]">
                <div className="text-red-700 font-extrabold text-3xl">2019</div>
                <div className="text-slate-600 text-sm mt-1">Founded after Colin's survival from sudden cardiac arrest</div>
              </div>
            </div>

            {/* Text */}
            <div>
              <span className="text-red-700 text-xs font-bold uppercase tracking-widest">Our Story</span>
              <h2 className="mt-3 text-4xl font-extrabold text-slate-900 leading-tight">
                It Started with One Heartbeat
              </h2>
              <p className="mt-6 text-slate-600 text-lg leading-relaxed">
                In 2019, Division I athlete Colin Blandford collapsed on the field from sudden
                cardiac arrest. He survived because his teammates acted—performing CPR and
                deploying an AED in the critical minutes before paramedics arrived.
              </p>
              <p className="mt-4 text-slate-600 leading-relaxed">
                That experience revealed a terrifying truth: most people aren't prepared.
                HeartStrong was born to change that—one campus, one team, one heartbeat at a time.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  'Founded by Division I athletes who lived the experience',
                  'Led by coaches, staff, and parents affected by cardiac events',
                  'Partnered with medical professionals and AED manufacturers',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-red-700 mt-0.5 shrink-0" />
                    <span className="text-slate-700">{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/heartsrong/about"
                className="inline-flex items-center gap-2 mt-8 bg-red-700 hover:bg-red-800 text-white px-7 py-3 rounded-full font-semibold transition-colors"
              >
                Read Our Full Story <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Upcoming Events ── */}
      <section className="bg-slate-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <span className="text-red-700 text-xs font-bold uppercase tracking-widest">On the Road</span>
              <h2 className="mt-3 text-4xl font-extrabold text-slate-900">Upcoming Events</h2>
            </div>
            <Link
              href="/heartsrong/events"
              className="hidden sm:inline-flex items-center gap-1.5 text-red-700 font-semibold hover:text-red-800 transition-colors"
            >
              View all events <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {upcomingEvents.map((event) => (
              <div key={event.title} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow">
                <div className="bg-red-700 px-6 py-4 flex items-center gap-4">
                  <div className="text-center">
                    <div className="text-red-200 text-xs font-semibold uppercase">{event.year}</div>
                    <div className="text-white text-2xl font-extrabold leading-none">{event.date}</div>
                  </div>
                  <div className="w-px h-10 bg-red-600" />
                  <Calendar className="w-5 h-5 text-red-200" />
                </div>
                <div className="p-6">
                  <h3 className="font-bold text-slate-900 text-base mb-2">{event.title}</h3>
                  <p className="text-slate-500 text-sm mb-4">{event.location}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs bg-green-50 text-green-700 border border-green-200 px-2.5 py-1 rounded-full font-medium">
                      {event.spots} spots open
                    </span>
                    <Link
                      href="/heartsrong/events"
                      className="text-red-700 text-sm font-semibold hover:text-red-800 inline-flex items-center gap-1"
                    >
                      Register <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Link href="/heartsrong/events" className="text-red-700 font-semibold">
              View all events →
            </Link>
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="bg-slate-900 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-red-400 text-xs font-bold uppercase tracking-widest">Testimonials</span>
            <h2 className="mt-3 text-4xl font-extrabold text-white">Stories That Drive Us</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.author} className="bg-slate-800 rounded-2xl p-7 border border-slate-700 hover:border-red-700/50 transition-colors">
                <Quote className="w-8 h-8 text-red-500 mb-4 opacity-80" />
                <p className="text-slate-300 leading-relaxed mb-6 italic">{t.quote}</p>
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-red-500 fill-red-500" />
                  ))}
                </div>
                <div>
                  <div className="text-white font-bold text-sm">{t.author}</div>
                  <div className="text-slate-400 text-xs mt-0.5">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Partners ── */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-slate-400 text-sm font-semibold uppercase tracking-widest mb-10">
            Trusted by universities & athletic programs nationwide
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-5">
            {partners.map((p) => (
              <span key={p} className="text-slate-400 font-semibold text-base hover:text-slate-600 transition-colors">
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="bg-gradient-to-br from-red-900 to-red-700 py-24 text-white text-center">
        <div className="max-w-3xl mx-auto px-4">
          <Heart className="w-14 h-14 fill-white/20 stroke-white mx-auto mb-6" />
          <h2 className="text-4xl font-extrabold mb-5">
            Ready to Make Your Campus Cardiac-Ready?
          </h2>
          <p className="text-red-200 text-lg mb-10 leading-relaxed">
            Our events are completely free. We come to you. All we ask is that you show up ready to learn.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/heartsrong/events"
              className="bg-white text-red-700 hover:bg-red-50 px-9 py-4 rounded-full text-base font-bold transition-colors shadow-lg"
            >
              Request a Free Event
            </Link>
            <Link
              href="/heartsrong/donate"
              className="border-2 border-white/40 hover:bg-white/10 text-white px-9 py-4 rounded-full text-base font-semibold transition-colors"
            >
              Support Our Mission
            </Link>
          </div>
        </div>
      </section>

      {/* ── Newsletter ── */}
      <section className="bg-slate-50 py-16">
        <div className="max-w-xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Stay Connected</h2>
          <p className="text-slate-600 mb-7">
            Get updates on upcoming events, cardiac health resources, and HeartStrong news.
          </p>
          <form className="flex gap-3">
            <input
              type="email"
              placeholder="Enter your email address"
              className="flex-1 border border-slate-300 rounded-full px-5 py-3 text-sm text-slate-900 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            />
            <button
              type="submit"
              className="bg-red-700 hover:bg-red-800 text-white px-6 py-3 rounded-full text-sm font-semibold transition-colors shrink-0"
            >
              Subscribe
            </button>
          </form>
          <p className="text-slate-400 text-xs mt-3">No spam. Unsubscribe anytime.</p>
        </div>
      </section>
    </>
  );
}
