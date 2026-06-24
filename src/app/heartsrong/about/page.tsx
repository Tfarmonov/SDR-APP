import type { Metadata } from 'next';
import Link from 'next/link';
import { Heart, CheckCircle, ArrowRight, Users, Award, Target } from 'lucide-react';

export const metadata: Metadata = { title: 'About Us' };

const timeline = [
  { year: '2019', title: 'The Incident', desc: "Colin Blandford, a Division I athlete, survives sudden cardiac arrest after teammates perform CPR and deploy an AED on the field." },
  { year: '2020', title: 'HeartStrong Is Born', desc: "Colin and fellow athletes found The HeartStrong Foundation with a simple mission: no athlete should die because bystanders weren't ready." },
  { year: '2021', title: 'First Campus Events', desc: "HeartStrong delivers its first wave of free cardiac awareness events to universities in Illinois and Indiana." },
  { year: '2022', title: 'Midwest Expansion', desc: "The foundation expands to 20+ universities across the Midwest, training thousands of athletes, coaches, and parents." },
  { year: '2023', title: 'National Recognition', desc: "HeartStrong is recognized by the NCAA and featured in national media for its impact on collegiate cardiac readiness." },
  { year: '2024+', title: 'Going National', desc: "With 50+ university partnerships, HeartStrong sets its sights on reaching every collegiate athletic program in America." },
];

const team = [
  { name: 'Colin Blandford', role: 'Founder & Executive Director', bio: 'Survived sudden cardiac arrest in 2019 and channeled that experience into founding HeartStrong to protect other athletes.' },
  { name: 'Dr. Sarah Chen', role: 'Medical Director', bio: 'Emergency medicine physician and cardiac resuscitation specialist who shapes HeartStrong\'s clinical training standards.' },
  { name: 'Marcus Williams', role: 'Director of Programs', bio: 'Former Division I wide receiver turned advocate who designs and delivers HeartStrong\'s campus events nationwide.' },
  { name: 'Emily Torres', role: 'Director of Partnerships', bio: 'Builds relationships with universities, athletic departments, and corporate sponsors to expand HeartStrong\'s reach.' },
];

const values = [
  { icon: Heart, title: 'Life Above All', desc: 'Every decision we make is anchored in the belief that human life is the highest priority.' },
  { icon: Users, title: 'Community First', desc: 'We succeed only when the communities we serve are empowered to protect each other.' },
  { icon: Target, title: 'Action-Driven', desc: 'Awareness without action is insufficient. We train people to act, not just to know.' },
  { icon: Award, title: 'Excellence in Training', desc: 'We hold our educational standards to the highest bar—clinically grounded and continuously refined.' },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-red-950 via-red-800 to-slate-900 text-white py-28 overflow-hidden">
        <div
          className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '28px 28px' }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-red-300 text-xs font-bold uppercase tracking-widest">About HeartStrong</span>
          <h1 className="mt-4 text-5xl sm:text-6xl font-extrabold leading-tight">
            Who We Are &<br />
            <span className="text-red-300">Why We Exist</span>
          </h1>
          <p className="mt-6 text-xl text-red-100 max-w-2xl mx-auto leading-relaxed">
            A nonprofit born from survival, driven by purpose, and committed to ensuring
            no athlete's life is cut short by sudden cardiac arrest.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-red-700 text-xs font-bold uppercase tracking-widest">Our Origin Story</span>
              <h2 className="mt-3 text-4xl font-extrabold text-slate-900 leading-tight">
                One Heartbeat Changed Everything
              </h2>
              <p className="mt-6 text-slate-600 text-lg leading-relaxed">
                On a fall afternoon in 2019, Colin Blandford—a Division I college athlete in the
                prime of his health—collapsed on the practice field from sudden cardiac arrest.
                He was 20 years old.
              </p>
              <p className="mt-4 text-slate-600 leading-relaxed">
                What followed was a matter of seconds: teammates who happened to know CPR began
                compressions. A trainer grabbed the AED on the sideline and delivered the shock
                that restarted Colin's heart. By the time paramedics arrived, Colin was alive.
              </p>
              <p className="mt-4 text-slate-600 leading-relaxed">
                The sobering reality was this: had those teammates not acted, Colin would have
                died. And for most athletic programs across the country, that training didn't
                exist. HeartStrong was founded to change that—permanently.
              </p>
              <blockquote className="mt-8 border-l-4 border-red-700 pl-5">
                <p className="text-slate-700 italic text-lg">
                  "I didn't survive by luck. I survived because my teammates were prepared.
                  HeartStrong exists to make sure every team has that preparation."
                </p>
                <footer className="mt-3 text-red-700 font-semibold text-sm">— Colin Blandford, Founder</footer>
              </blockquote>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="aspect-square bg-gradient-to-br from-red-800 to-red-600 rounded-2xl flex items-center justify-center shadow-lg">
                <div className="text-center text-white p-6">
                  <div className="text-5xl font-extrabold">2019</div>
                  <div className="text-red-200 text-sm mt-2">Year Founded</div>
                </div>
              </div>
              <div className="aspect-square bg-slate-100 rounded-2xl flex items-center justify-center">
                <div className="text-center p-6">
                  <div className="text-5xl font-extrabold text-slate-900">50+</div>
                  <div className="text-slate-500 text-sm mt-2">Universities Served</div>
                </div>
              </div>
              <div className="aspect-square bg-slate-100 rounded-2xl flex items-center justify-center">
                <div className="text-center p-6">
                  <div className="text-5xl font-extrabold text-slate-900">10K+</div>
                  <div className="text-slate-500 text-sm mt-2">People Trained</div>
                </div>
              </div>
              <div className="aspect-square bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl flex items-center justify-center shadow-lg">
                <div className="text-center text-white p-6">
                  <div className="text-5xl font-extrabold">$0</div>
                  <div className="text-slate-300 text-sm mt-2">Cost to Attend Events</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission / Vision / Values */}
      <section className="bg-red-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {[
              { label: 'Mission', text: 'To advance cardiac readiness in athletics by delivering free, high-impact awareness events that empower athletes, coaches, and bystanders to act in cardiac emergencies.' },
              { label: 'Vision', text: 'A world where sudden cardiac arrest is never a death sentence in athletics—because every bystander is ready to respond.' },
              { label: 'Promise', text: 'Every HeartStrong event is free, evidence-based, and delivered with the urgency of someone whose life once depended on a bystander being prepared.' },
            ].map((item) => (
              <div key={item.label} className="bg-white rounded-2xl p-8 shadow-sm border border-red-100">
                <div className="text-red-700 text-xs font-bold uppercase tracking-widest mb-3">{item.label}</div>
                <p className="text-slate-700 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900">Our Core Values</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white rounded-2xl p-7 border border-red-100 shadow-sm text-center hover:border-red-300 transition-colors">
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-red-700" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-red-700 text-xs font-bold uppercase tracking-widest">The People Behind It</span>
            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">Our Leadership Team</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member) => (
              <div key={member.name} className="text-center group">
                <div className="w-28 h-28 mx-auto mb-4 rounded-full bg-gradient-to-br from-red-200 to-red-100 flex items-center justify-center ring-4 ring-white shadow-md group-hover:ring-red-200 transition-all">
                  <span className="text-3xl font-extrabold text-red-700">
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-base">{member.name}</h3>
                <p className="text-red-700 text-xs font-semibold mt-1 mb-3">{member.role}</p>
                <p className="text-slate-600 text-sm leading-relaxed px-2">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-slate-900 py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-red-400 text-xs font-bold uppercase tracking-widest">Our Journey</span>
            <h2 className="mt-3 text-4xl font-extrabold text-white">The HeartStrong Timeline</h2>
          </div>

          <div className="relative">
            <div className="absolute left-8 top-0 bottom-0 w-px bg-red-700/30" />
            <div className="space-y-10">
              {timeline.map((item, i) => (
                <div key={item.year} className="relative flex gap-8 items-start">
                  <div className="shrink-0 w-16 h-16 rounded-full bg-red-700 border-4 border-slate-900 flex items-center justify-center shadow-lg z-10">
                    <span className="text-white font-extrabold text-xs text-center leading-tight">{item.year}</span>
                  </div>
                  <div className="pt-3 pb-4">
                    <h3 className="text-white font-bold text-lg">{item.title}</h3>
                    <p className="text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-red-700 py-16 text-center text-white">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-extrabold mb-4">Join the HeartStrong Movement</h2>
          <p className="text-red-200 mb-8">
            Whether you want to host an event, volunteer, or donate—your support saves lives.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/heartsrong/get-involved" className="bg-white text-red-700 hover:bg-red-50 px-8 py-3.5 rounded-full font-bold transition-colors">
              Get Involved
            </Link>
            <Link href="/heartsrong/donate" className="border-2 border-white/50 hover:bg-white/10 text-white px-8 py-3.5 rounded-full font-semibold transition-colors">
              Donate Today
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
