import type { Metadata } from 'next';
import Link from 'next/link';
import { Heart, CheckCircle, ArrowRight, Shield, Users, Activity, DollarSign } from 'lucide-react';

export const metadata: Metadata = { title: 'Donate' };

const tiers = [
  { amount: '$25', label: 'First Responder', color: 'border-slate-200', impact: 'Covers training materials for one participant at a HeartStrong event.' },
  { amount: '$50', label: 'Heartbeat', color: 'border-slate-200', impact: 'Funds CPR mannequin rental for a full team training session.' },
  { amount: '$100', label: 'Lifesaver', color: 'border-red-300', featured: true, impact: 'Sponsors one complete HeartStrong mini-event for a student athlete group.' },
  { amount: '$250', label: 'Champion', color: 'border-slate-200', impact: 'Covers travel costs to bring HeartStrong to a remote university campus.' },
  { amount: '$500', label: 'Guardian', color: 'border-slate-200', impact: 'Funds an entire full-length HeartStrong cardiac awareness event.' },
  { amount: '$1,000+', label: 'Founding Heart', color: 'border-slate-200', impact: 'Named sponsorship of a flagship university event with 300+ attendees.' },
];

const impact = [
  { icon: Users, stat: '10K+', label: 'People trained through donor-funded events' },
  { icon: Activity, stat: '50+', label: 'Universities served at zero cost' },
  { icon: Shield, stat: '$0', label: 'Cost to any university we serve' },
  { icon: Heart, stat: '5+', label: 'Lives directly impacted by our training' },
];

const otherWays = [
  { title: 'Monthly Giving', desc: 'Set up a recurring monthly donation and become a HeartStrong sustainer—providing predictable funding that helps us plan ahead.' },
  { title: 'Employer Match', desc: 'Many employers match charitable donations dollar-for-dollar. Check with your HR department to double your impact at no extra cost.' },
  { title: 'Stock Gifts', desc: 'Donating appreciated stock can be more tax-efficient than cash. Contact us for wire transfer and brokerage details.' },
  { title: 'Planned Giving', desc: 'Leave a legacy by including HeartStrong in your estate plan. Contact us for language you can use in your will or trust.' },
  { title: 'Fundraise for Us', desc: 'Run a fundraiser—birthday, marathon, or online campaign—and designate HeartStrong as the beneficiary.' },
  { title: 'In-Kind Gifts', desc: 'Donate AED equipment, CPR mannequins, event supplies, or professional services. Email us to discuss what you can offer.' },
];

export default function DonatePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-red-950 via-red-800 to-slate-900 text-white py-28 overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Heart className="w-14 h-14 fill-white/15 stroke-white mx-auto mb-6" />
          <span className="text-red-300 text-xs font-bold uppercase tracking-widest">Support Our Mission</span>
          <h1 className="mt-4 text-5xl sm:text-6xl font-extrabold leading-tight">
            Your Gift Keeps<br />
            <span className="text-red-300">Hearts Beating</span>
          </h1>
          <p className="mt-6 text-xl text-red-100 max-w-2xl mx-auto leading-relaxed">
            HeartStrong events are free because donors like you make them possible.
            Every dollar goes directly to training that saves lives.
          </p>
          <div className="mt-8 inline-flex items-center gap-2 bg-white/10 border border-white/20 text-red-200 text-sm px-5 py-2.5 rounded-full">
            <Shield className="w-4 h-4" />
            501(c)(3) nonprofit · Tax-deductible donations · EIN: 33-3225635
          </div>
        </div>
      </section>

      {/* Impact stats */}
      <section className="bg-red-700 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {impact.map(({ icon: Icon, stat, label }) => (
              <div key={label} className="text-center">
                <Icon className="w-7 h-7 text-red-200 mx-auto mb-3" />
                <div className="text-4xl font-extrabold text-white mb-1">{stat}</div>
                <div className="text-red-200 text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Donation tiers */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-red-700 text-xs font-bold uppercase tracking-widest">Choose Your Impact</span>
            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">Giving Levels</h2>
            <p className="mt-4 text-slate-600 max-w-xl mx-auto">
              Every amount—no matter the size—directly funds free training events for athletes nationwide.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
            {tiers.map((tier) => (
              <div
                key={tier.amount}
                className={`rounded-2xl border-2 p-7 relative ${tier.color} ${tier.featured ? 'shadow-xl ring-2 ring-red-500/20' : ''}`}
              >
                {tier.featured && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-red-700 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow">
                    Most Impactful
                  </div>
                )}
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-4xl font-extrabold text-slate-900">{tier.amount}</span>
                </div>
                <div className={`text-xs font-bold uppercase tracking-widest mb-4 ${tier.featured ? 'text-red-700' : 'text-slate-500'}`}>
                  {tier.label}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-7 min-h-[3.5rem]">{tier.impact}</p>
                <button
                  className={`w-full py-3 rounded-xl font-bold text-sm transition-colors ${
                    tier.featured
                      ? 'bg-red-700 hover:bg-red-800 text-white'
                      : 'border-2 border-slate-200 hover:border-red-300 hover:text-red-700 text-slate-700'
                  }`}
                >
                  Donate {tier.amount}
                </button>
              </div>
            ))}
          </div>

          {/* Custom amount form */}
          <div className="max-w-2xl mx-auto bg-slate-50 rounded-2xl border border-slate-200 p-8">
            <h3 className="text-xl font-extrabold text-slate-900 mb-2 text-center">Enter a Custom Amount</h3>
            <p className="text-slate-500 text-sm text-center mb-6">All gifts are tax-deductible. You'll receive a receipt by email.</p>
            <form className="space-y-4">
              <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="number"
                  min="1"
                  placeholder="Enter amount"
                  className="w-full border border-slate-300 rounded-xl pl-10 pr-4 py-3.5 text-xl font-bold focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Giving Frequency</label>
                <div className="grid grid-cols-2 gap-3">
                  {['One-Time Gift', 'Monthly Gift'].map((opt) => (
                    <label key={opt} className="flex items-center gap-3 border border-slate-300 rounded-xl px-4 py-3 cursor-pointer hover:border-red-400 has-[:checked]:border-red-600 has-[:checked]:bg-red-50 transition-colors">
                      <input type="radio" name="frequency" defaultChecked={opt === 'One-Time Gift'} className="accent-red-700" />
                      <span className="text-sm font-medium text-slate-700">{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">First Name</label>
                  <input type="text" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500" placeholder="Jane" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Last Name</label>
                  <input type="text" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500" placeholder="Smith" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Email</label>
                <input type="email" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500" placeholder="jane@example.com" />
              </div>
              <button
                type="submit"
                className="w-full bg-red-700 hover:bg-red-800 text-white py-4 rounded-xl font-bold text-base transition-colors flex items-center justify-center gap-2 shadow-md shadow-red-200"
              >
                <Heart className="w-5 h-5 fill-white" />
                Complete Donation
              </button>
              <div className="flex items-center justify-center gap-2 text-slate-400 text-xs">
                <Shield className="w-3.5 h-3.5" />
                Secure, encrypted payment processing
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Transparency */}
      <section className="bg-red-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div>
              <span className="text-red-700 text-xs font-bold uppercase tracking-widest">Financial Transparency</span>
              <h2 className="mt-3 text-4xl font-extrabold text-slate-900">Your Dollars at Work</h2>
              <p className="mt-5 text-slate-600 leading-relaxed">
                We are committed to maximum transparency. HeartStrong publishes annual reports
                and maintains a strict cost-efficiency model to ensure as much of your donation
                as possible reaches the athletes we serve.
              </p>
              <div className="mt-8 space-y-4">
                {[
                  { pct: '82%', label: 'Program delivery & events', color: 'bg-red-700' },
                  { pct: '11%', label: 'Fundraising & development', color: 'bg-red-400' },
                  { pct: '7%', label: 'General & administrative', color: 'bg-red-200' },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm font-medium text-slate-700 mb-1.5">
                      <span>{item.label}</span>
                      <span className="font-bold text-slate-900">{item.pct}</span>
                    </div>
                    <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: item.pct }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex gap-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-red-700" />
                  <span className="text-sm text-slate-600">Charity Navigator rated</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-red-700" />
                  <span className="text-sm text-slate-600">GuideStar verified</span>
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 mb-6">Other Ways to Give</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {otherWays.map((w) => (
                  <div key={w.title} className="bg-white rounded-xl border border-red-100 p-5 hover:border-red-300 transition-colors">
                    <h4 className="font-bold text-slate-900 text-sm mb-1.5">{w.title}</h4>
                    <p className="text-slate-600 text-xs leading-relaxed">{w.desc}</p>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-slate-500 text-sm">
                Questions about giving?{' '}
                <Link href="/heartsrong/contact" className="text-red-700 font-semibold hover:text-red-800">
                  Contact us →
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final message */}
      <section className="bg-slate-900 py-20 text-center">
        <div className="max-w-2xl mx-auto px-4">
          <Heart className="w-12 h-12 fill-red-700/30 stroke-red-500 mx-auto mb-6" />
          <blockquote className="text-2xl font-bold text-white leading-tight mb-5">
            "Every dollar you give is a vote that athletes' lives are worth protecting."
          </blockquote>
          <p className="text-slate-400 mb-8">— Colin Blandford, Founder</p>
          <Link
            href="/heartsrong/about"
            className="inline-flex items-center gap-2 text-red-400 hover:text-red-300 font-semibold transition-colors"
          >
            Read Colin's story <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
