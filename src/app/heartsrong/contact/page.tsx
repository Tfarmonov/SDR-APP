import type { Metadata } from 'next';
import { Mail, MapPin, Phone, Instagram, Twitter, Facebook, Youtube, ArrowRight, Clock } from 'lucide-react';

export const metadata: Metadata = { title: 'Contact Us' };

const faqs = [
  { q: 'Are HeartStrong events really free?', a: 'Yes—100% free. We are donor-funded and committed to never charging universities or organizations to attend our events.' },
  { q: 'How far in advance should we request an event?', a: 'We recommend requesting at least 6–8 weeks in advance, though we will do our best to accommodate last-minute requests based on availability.' },
  { q: 'Can you come to a high school or community organization?', a: 'Yes! While our primary focus is collegiate athletics, we regularly partner with high schools, community organizations, and corporate groups.' },
  { q: 'Do you offer virtual events?', a: 'Absolutely. Our virtual events are just as impactful as in-person, and they allow us to reach groups anywhere in the country.' },
  { q: 'How do I become a volunteer or ambassador?', a: 'Fill out the contact form on this page and select "Volunteer / Ambassador" as your inquiry type. Our team will follow up within 48 hours.' },
  { q: 'Can we donate AEDs to campuses through HeartStrong?', a: 'We work with AED manufacturers and donors to facilitate equipment placement. Contact us to learn about our AED partnership program.' },
];

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-red-950 via-red-800 to-slate-900 text-white py-28 overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-red-300 text-xs font-bold uppercase tracking-widest">Let's Connect</span>
          <h1 className="mt-4 text-5xl sm:text-6xl font-extrabold leading-tight">
            We'd Love to<br />
            <span className="text-red-300">Hear From You</span>
          </h1>
          <p className="mt-6 text-xl text-red-100 max-w-xl mx-auto leading-relaxed">
            Whether you're requesting an event, looking to volunteer, or just have a question—we're here and we respond fast.
          </p>
        </div>
      </section>

      {/* Contact form + info */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-14">

            {/* Form — wider */}
            <div className="lg:col-span-3">
              <h2 className="text-2xl font-extrabold text-slate-900 mb-7">Send Us a Message</h2>
              <form className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">First Name *</label>
                    <input required type="text" className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" placeholder="Jane" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Last Name *</label>
                    <input required type="text" className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" placeholder="Smith" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Email Address *</label>
                  <input required type="email" className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" placeholder="jane@example.com" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Phone (optional)</label>
                  <input type="tel" className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" placeholder="(555) 000-0000" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Organization / University</label>
                  <input type="text" className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" placeholder="University of Example" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">I'm reaching out about… *</label>
                  <select className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 bg-white">
                    <option value="">Select a topic…</option>
                    <option>Requesting a Free Event</option>
                    <option>Volunteer / Ambassador Interest</option>
                    <option>Corporate Sponsorship</option>
                    <option>Sharing My Story</option>
                    <option>Media / Press Inquiry</option>
                    <option>Donation Questions</option>
                    <option>General Question</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">Message *</label>
                  <textarea
                    required
                    rows={5}
                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 resize-none"
                    placeholder="Tell us how we can help or how you'd like to get involved…"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-red-700 hover:bg-red-800 text-white py-4 rounded-xl font-bold text-base transition-colors flex items-center justify-center gap-2"
                >
                  Send Message <ArrowRight className="w-5 h-5" />
                </button>
                <p className="text-xs text-slate-400 text-center">We typically respond within 1–2 business days.</p>
              </form>
            </div>

            {/* Info sidebar */}
            <div className="lg:col-span-2 space-y-8">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 mb-6">Contact Info</h2>
                <div className="space-y-5">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5 text-red-700" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-0.5">Email</div>
                      <a href="mailto:info@theheartstrongfoundation.org" className="text-slate-800 hover:text-red-700 text-sm font-medium transition-colors">
                        info@theheartstrongfoundation.org
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5 text-red-700" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-0.5">Phone</div>
                      <a href="tel:+12172220000" className="text-slate-800 hover:text-red-700 text-sm font-medium transition-colors">
                        (217) 222-0000
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-red-700" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-0.5">Headquarters</div>
                      <span className="text-slate-800 text-sm font-medium">Champaign, IL</span>
                      <p className="text-slate-500 text-xs mt-0.5">Serving universities nationwide</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5 text-red-700" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-0.5">Response Time</div>
                      <span className="text-slate-800 text-sm font-medium">Within 1–2 business days</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social */}
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-4">Follow Us</div>
                <div className="flex gap-3">
                  {[
                    { Icon: Instagram, label: 'Instagram' },
                    { Icon: Twitter, label: 'Twitter' },
                    { Icon: Facebook, label: 'Facebook' },
                    { Icon: Youtube, label: 'YouTube' },
                  ].map(({ Icon, label }) => (
                    <a
                      key={label}
                      href="#"
                      aria-label={label}
                      className="w-10 h-10 border border-slate-200 hover:border-red-300 hover:bg-red-50 text-slate-500 hover:text-red-700 rounded-xl flex items-center justify-center transition-all"
                    >
                      <Icon className="w-5 h-5" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Quick actions */}
              <div className="bg-red-50 border border-red-100 rounded-2xl p-6">
                <h3 className="font-bold text-slate-900 mb-1">Need an event fast?</h3>
                <p className="text-slate-600 text-sm mb-4">
                  Go directly to our event request form and we'll prioritize your inquiry.
                </p>
                <a
                  href="/heartsrong/events"
                  className="inline-flex items-center gap-1.5 text-red-700 font-bold text-sm hover:text-red-800 transition-colors"
                >
                  Request an Event <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-slate-50 py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-red-700 text-xs font-bold uppercase tracking-widest">Common Questions</span>
            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq) => (
              <div key={faq.q} className="bg-white rounded-2xl border border-slate-200 p-7">
                <h3 className="font-bold text-slate-900 mb-2">{faq.q}</h3>
                <p className="text-slate-600 leading-relaxed text-sm">{faq.a}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <p className="text-slate-500 text-sm">
              Don't see your question?{' '}
              <a href="mailto:info@theheartstrongfoundation.org" className="text-red-700 font-semibold hover:text-red-800">
                Email us directly →
              </a>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
