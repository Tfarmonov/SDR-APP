import type { Metadata } from 'next';
import Link from 'next/link';
import { Heart, Users, Building2, DollarSign, Mic, ArrowRight, CheckCircle, Star } from 'lucide-react';

export const metadata: Metadata = { title: 'Get Involved' };

const ways = [
  {
    icon: Users,
    title: 'Volunteer',
    tag: 'Time',
    desc: 'Join our team of passionate volunteers who help facilitate events, manage logistics, and spread the HeartStrong message on campuses nationwide.',
    perks: ['Travel to universities nationwide', 'CPR & AED certification', 'Leadership development', 'HeartStrong community access'],
    cta: 'Apply to Volunteer',
    href: '/heartsrong/contact',
  },
  {
    icon: Building2,
    title: 'Partner With Us',
    tag: 'Organization',
    desc: 'Universities, athletic departments, and organizations can become official HeartStrong partners—committing to ongoing cardiac readiness for their community.',
    perks: ['Co-branded materials & recognition', 'Priority event scheduling', 'Annual readiness assessments', 'Campus AED placement guidance'],
    cta: 'Become a Partner',
    href: '/heartsrong/contact',
  },
  {
    icon: DollarSign,
    title: 'Sponsor',
    tag: 'Financial',
    desc: 'Corporate and individual sponsors make it possible for HeartStrong to deliver free events to every university that requests one—no matter the budget.',
    perks: ['Brand visibility at all events', 'Tax-deductible contribution', 'Quarterly impact reports', 'Named sponsorship opportunities'],
    cta: 'Sponsor HeartStrong',
    href: '/heartsrong/donate',
  },
  {
    icon: Mic,
    title: 'Share Your Story',
    tag: 'Advocacy',
    desc: "If you've experienced sudden cardiac arrest—or been a bystander who stepped in—your story has the power to save lives. We want to hear it.",
    perks: ['Speaking opportunities at events', 'Feature in HeartStrong media', 'Community of survivors', 'Help others feel less alone'],
    cta: 'Share Your Story',
    href: '/heartsrong/contact',
  },
];

const ambassadors = [
  { name: 'Alex Rivera', school: 'Univ. of Illinois', sport: 'Football', quote: 'Being a HeartStrong ambassador means showing up for your teammates before an emergency ever happens.' },
  { name: 'Priya Nair', school: 'Indiana University', sport: 'Track & Field', quote: 'I joined because a teammate of mine collapsed at practice. Now I make sure no team is caught unprepared.' },
  { name: 'Jordan Wu', school: 'Purdue University', sport: 'Swimming', quote: 'HeartStrong gave me the confidence to act. Every athlete deserves that confidence.' },
];

export default function GetInvolvedPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-red-950 via-red-800 to-slate-900 text-white py-28 overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-red-300 text-xs font-bold uppercase tracking-widest">Join the Movement</span>
          <h1 className="mt-4 text-5xl sm:text-6xl font-extrabold leading-tight">
            Every Role Matters.<br />
            <span className="text-red-300">Yours Does Too.</span>
          </h1>
          <p className="mt-6 text-xl text-red-100 max-w-2xl mx-auto leading-relaxed">
            Whether you give your time, your voice, your resources, or your story—
            you are part of what keeps athletes alive.
          </p>
        </div>
      </section>

      {/* 4 Ways */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-red-700 text-xs font-bold uppercase tracking-widest">How You Can Help</span>
            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">Four Ways to Get Involved</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {ways.map(({ icon: Icon, title, tag, desc, perks, cta, href }) => (
              <div key={title} className="border border-slate-200 rounded-2xl p-8 hover:border-red-300 hover:shadow-md transition-all group">
                <div className="flex items-start justify-between mb-5">
                  <div className="w-12 h-12 bg-red-100 group-hover:bg-red-700 rounded-xl flex items-center justify-center transition-colors">
                    <Icon className="w-6 h-6 text-red-700 group-hover:text-white transition-colors" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-400 border border-slate-200 px-3 py-1 rounded-full">
                    {tag}
                  </span>
                </div>
                <h3 className="text-2xl font-extrabold text-slate-900 mb-3">{title}</h3>
                <p className="text-slate-600 leading-relaxed mb-6">{desc}</p>
                <ul className="space-y-2.5 mb-8">
                  {perks.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-sm text-slate-700">
                      <CheckCircle className="w-4 h-4 text-red-700 shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
                <Link
                  href={href}
                  className="inline-flex items-center gap-2 bg-red-700 hover:bg-red-800 text-white px-6 py-2.5 rounded-full text-sm font-bold transition-colors"
                >
                  {cta} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ambassador Program */}
      <section className="bg-slate-900 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div>
              <span className="text-red-400 text-xs font-bold uppercase tracking-widest">Athletes Leading Athletes</span>
              <h2 className="mt-3 text-4xl font-extrabold text-white">The HeartStrong Ambassador Program</h2>
              <p className="mt-5 text-slate-400 text-lg leading-relaxed">
                Our ambassadors are student-athletes who carry the HeartStrong message
                inside their locker rooms, on their practice fields, and throughout their campuses.
              </p>
              <p className="mt-4 text-slate-400 leading-relaxed">
                Because when an athlete tells another athlete "this could save your life"—they listen.
              </p>
              <div className="mt-8 grid grid-cols-2 gap-4">
                {[
                  { value: '200+', label: 'Active Ambassadors' },
                  { value: '40+', label: 'Campuses Represented' },
                  { value: '15', label: 'Sports Represented' },
                  { value: '100%', label: 'Athlete-Led' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-slate-800 rounded-xl p-5 border border-slate-700">
                    <div className="text-3xl font-extrabold text-white">{stat.value}</div>
                    <div className="text-slate-400 text-sm mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>
              <Link
                href="/heartsrong/contact"
                className="mt-8 inline-flex items-center gap-2 bg-red-700 hover:bg-red-800 text-white px-7 py-3 rounded-full font-bold transition-colors"
              >
                Apply to Be an Ambassador <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="space-y-5">
              {ambassadors.map((a) => (
                <div key={a.name} className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-red-500 fill-red-500" />
                    ))}
                  </div>
                  <p className="text-slate-300 italic mb-4 leading-relaxed">"{a.quote}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-red-700 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {a.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="text-white font-bold text-sm">{a.name}</div>
                      <div className="text-slate-400 text-xs">{a.sport} · {a.school}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Corporate Sponsors */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-red-700 text-xs font-bold uppercase tracking-widest">Corporate Partnership</span>
            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">Sponsorship Tiers</h2>
            <p className="mt-4 text-slate-600 max-w-xl mx-auto">
              Your sponsorship directly funds free events for universities that could never afford this training on their own.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                tier: 'Supporter',
                amount: '$1,000+/yr',
                color: 'border-slate-200',
                badge: 'bg-slate-100 text-slate-600',
                perks: ['Logo on event materials', 'Social media mention', 'Impact report'],
              },
              {
                tier: 'Champion',
                amount: '$5,000+/yr',
                color: 'border-red-300',
                badge: 'bg-red-100 text-red-700',
                featured: true,
                perks: ['All Supporter benefits', 'Named event sponsorship', 'On-site presence at events', 'Quarterly impact calls'],
              },
              {
                tier: 'Lifesaver',
                amount: '$15,000+/yr',
                color: 'border-slate-800',
                badge: 'bg-slate-900 text-white',
                perks: ['All Champion benefits', 'Lead sponsor across all events', 'Co-branded content series', 'Board advisory access', 'Annual gala recognition'],
              },
            ].map((tier) => (
              <div
                key={tier.tier}
                className={`rounded-2xl border-2 p-8 ${tier.color} ${tier.featured ? 'shadow-xl scale-[1.02]' : ''} relative`}
              >
                {tier.featured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-red-700 text-white text-xs font-bold px-4 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <div className={`inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-4 ${tier.badge}`}>
                  {tier.tier}
                </div>
                <div className="text-3xl font-extrabold text-slate-900 mb-6">{tier.amount}</div>
                <ul className="space-y-3">
                  {tier.perks.map((p) => (
                    <li key={p} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                      {p}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/heartsrong/contact"
                  className={`mt-8 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-colors ${
                    tier.featured
                      ? 'bg-red-700 hover:bg-red-800 text-white'
                      : 'border-2 border-slate-200 hover:border-red-300 text-slate-700 hover:text-red-700'
                  }`}
                >
                  Get Started <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-red-700 py-16 text-center text-white">
        <div className="max-w-2xl mx-auto px-4">
          <Heart className="w-12 h-12 fill-white/20 stroke-white mx-auto mb-5" />
          <h2 className="text-3xl font-extrabold mb-4">Ready to Make a Difference?</h2>
          <p className="text-red-200 mb-8">
            No matter how you get involved, you become part of a movement that is genuinely saving lives.
          </p>
          <Link
            href="/heartsrong/contact"
            className="inline-flex items-center gap-2 bg-white text-red-700 hover:bg-red-50 px-9 py-4 rounded-full font-bold text-base transition-colors shadow-lg"
          >
            Contact Us to Get Started <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
