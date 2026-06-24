import type { Metadata } from 'next';
import Link from 'next/link';
import { Activity, Heart, CheckCircle, ArrowRight, Users, Building2, Shield, Zap } from 'lucide-react';

export const metadata: Metadata = { title: 'Programs' };

const programs = [
  {
    icon: Activity,
    color: 'red',
    number: '01',
    title: 'Cardiac Awareness Events',
    subtitle: 'Live events. Real stories. Life-changing impact.',
    desc: 'Our flagship program brings a powerful 90-minute live event directly to your campus or organization—completely free. Featuring personal testimonials from survivors and first responders, our events create the emotional urgency that turns passive awareness into active preparation.',
    features: [
      'Survivor testimony from athletes who experienced SCA',
      'Q&A with medical professionals and first responders',
      'Interactive demonstrations and group activities',
      'Customizable for athletic departments, student groups, or the whole campus',
      'Available virtually or in-person nationwide',
    ],
    audience: ['Athletes & teams', 'Coaching staff', 'Athletic trainers', 'University administration'],
  },
  {
    icon: Heart,
    color: 'rose',
    number: '02',
    title: 'CPR Confidence Training',
    subtitle: "Hands-on training that builds the confidence to act.",
    desc: 'Knowing CPR and being confident enough to use it are very different things. Our CPR Confidence sessions are designed to close that gap—turning hesitation into instinct through hands-on practice, repetition, and peer coaching.',
    features: [
      'Hands-on chest compression practice with mannequins',
      'Proper technique coaching from certified instructors',
      'Bystander psychology and overcoming hesitation',
      'Compression-only CPR for non-certified individuals',
      'Team-based scenarios for athletic environments',
    ],
    audience: ['Athletes', 'Coaches & trainers', 'Parents & family members', 'Campus community members'],
  },
  {
    icon: Zap,
    color: 'amber',
    number: '03',
    title: 'AED Readiness',
    subtitle: 'Demystifying the device that saves lives in 60 seconds.',
    desc: 'Most people have never touched an AED. Our AED Readiness sessions change that—putting the device in participants\' hands and walking them through exactly what to do when those critical seconds matter most.',
    features: [
      'Hands-on AED demonstration and practice',
      'Location mapping of AEDs on campus/facility',
      'AED maintenance and inspection basics',
      'Integration with CPR for a complete response protocol',
      'Guidance on advocating for more AED placement',
    ],
    audience: ['Athletic departments', 'Coaching staff', 'Campus security', 'Facilities management'],
  },
];

const process = [
  { step: '01', title: 'Request an Event', desc: 'Fill out our simple request form. Tell us about your organization and what you need.' },
  { step: '02', title: 'We Plan Together', desc: 'Our team connects with you to customize the event format and logistics for your group.' },
  { step: '03', title: 'We Come to You', desc: 'HeartStrong facilitators travel to your campus or join virtually—at zero cost to you.' },
  { step: '04', title: 'Your Team Is Ready', desc: 'Leave the event with concrete skills, renewed confidence, and a plan for ongoing readiness.' },
];

export default function ProgramsPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-red-950 via-red-800 to-slate-900 text-white py-28 overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-red-300 text-xs font-bold uppercase tracking-widest">What We Deliver</span>
          <h1 className="mt-4 text-5xl sm:text-6xl font-extrabold leading-tight">
            Programs Built to<br />
            <span className="text-red-300">Save Lives</span>
          </h1>
          <p className="mt-6 text-xl text-red-100 max-w-2xl mx-auto leading-relaxed">
            Three evidence-informed programs. One mission: make every athlete, coach,
            and bystander ready to respond to sudden cardiac arrest.
          </p>
        </div>
      </section>

      {/* Program cards */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
          {programs.map((p, i) => {
            const Icon = p.icon;
            const reverse = i % 2 === 1;
            return (
              <div
                key={p.title}
                className={`grid grid-cols-1 lg:grid-cols-2 gap-14 items-start ${reverse ? 'lg:flex lg:flex-row-reverse' : ''}`}
              >
                {/* Text */}
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-red-200 text-6xl font-black leading-none select-none">{p.number}</span>
                    <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                      <Icon className="w-6 h-6 text-red-700" />
                    </div>
                  </div>
                  <h2 className="text-3xl font-extrabold text-slate-900 mb-2">{p.title}</h2>
                  <p className="text-red-700 font-semibold mb-4">{p.subtitle}</p>
                  <p className="text-slate-600 leading-relaxed mb-6">{p.desc}</p>

                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">What's Included</h3>
                  <ul className="space-y-2.5 mb-8">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <CheckCircle className="w-4 h-4 text-red-700 mt-0.5 shrink-0" />
                        <span className="text-slate-700 text-sm">{f}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/heartsrong/events"
                    className="inline-flex items-center gap-2 bg-red-700 hover:bg-red-800 text-white px-7 py-3 rounded-full font-semibold transition-colors text-sm"
                  >
                    Request This Program <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Visual */}
                <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100">
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-5">Best For</h3>
                  <div className="grid grid-cols-2 gap-3 mb-8">
                    {p.audience.map((a) => (
                      <div key={a} className="bg-white rounded-xl p-4 border border-slate-200 text-center shadow-sm">
                        <Users className="w-5 h-5 text-red-700 mx-auto mb-2" />
                        <span className="text-slate-700 text-sm font-medium">{a}</span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-red-700 rounded-2xl p-6 text-white text-center">
                    <div className="text-3xl font-extrabold mb-1">$0</div>
                    <div className="text-red-200 text-sm">Cost to your organization</div>
                    <div className="mt-4 text-red-100 text-xs leading-relaxed">
                      All HeartStrong programs are completely free. We are donor-funded so you never have to pay.
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-slate-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-red-700 text-xs font-bold uppercase tracking-widest">The Process</span>
            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">How It Works</h2>
            <p className="mt-4 text-slate-600 max-w-xl mx-auto">
              Getting a HeartStrong event to your campus is simple—we handle the heavy lifting.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {process.map((step) => (
              <div key={step.step} className="relative bg-white rounded-2xl p-7 border border-slate-100 shadow-sm">
                <div className="text-red-100 text-7xl font-black absolute top-4 right-5 select-none leading-none">{step.step}</div>
                <div className="relative">
                  <div className="text-red-700 font-bold text-sm mb-2">Step {step.step}</div>
                  <h3 className="text-slate-900 font-bold text-lg mb-2">{step.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who we serve */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div>
              <span className="text-red-700 text-xs font-bold uppercase tracking-widest">Who We Serve</span>
              <h2 className="mt-3 text-4xl font-extrabold text-slate-900">Built for the Entire Athletic Ecosystem</h2>
              <p className="mt-5 text-slate-600 leading-relaxed text-lg">
                Sudden cardiac arrest doesn't discriminate. Our programs are designed for
                everyone who might be present when it happens.
              </p>
              <div className="mt-8 space-y-4">
                {[
                  { icon: Users, title: 'Athletes & Teams', desc: 'Student-athletes who train and compete together—the most likely bystanders to be present.' },
                  { icon: Shield, title: 'Coaches & Athletic Staff', desc: 'The leaders who set the safety culture and are often first on scene.' },
                  { icon: Building2, title: 'Universities & Organizations', desc: 'Athletic departments and organizations that want to build a culture of cardiac readiness.' },
                  { icon: Heart, title: 'Parents & Families', desc: 'The people in the stands who may need to act before anyone else can reach the scene.' },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex gap-4 p-5 rounded-xl hover:bg-red-50 transition-colors">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-red-700" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{title}</h3>
                      <p className="text-slate-600 text-sm mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-red-900 to-slate-900 rounded-3xl p-10 text-white">
              <h3 className="text-2xl font-extrabold mb-2">Ready to Get Started?</h3>
              <p className="text-red-200 mb-8 leading-relaxed">
                Request a free HeartStrong event for your campus or organization today.
                Our team typically responds within 48 hours.
              </p>
              <div className="space-y-4">
                {['No cost. Ever.', 'We travel to you.', 'Customized to your group.', 'Medically accurate & evidence-based.', 'Available virtually or in-person.'].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-red-400 shrink-0" />
                    <span className="text-slate-200">{item}</span>
                  </div>
                ))}
              </div>
              <Link
                href="/heartsrong/events"
                className="mt-10 flex items-center justify-center gap-2 bg-white text-red-700 hover:bg-red-50 px-7 py-3.5 rounded-full font-bold transition-colors"
              >
                Request a Free Event <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
