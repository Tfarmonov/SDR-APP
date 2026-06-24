import Link from 'next/link';
import { Heart, Mail, MapPin, Phone, Instagram, Twitter, Facebook, Youtube } from 'lucide-react';

const programs = [
  { href: '/heartsrong/programs', label: 'Cardiac Awareness Events' },
  { href: '/heartsrong/programs', label: 'CPR Training' },
  { href: '/heartsrong/programs', label: 'AED Confidence Building' },
  { href: '/heartsrong/programs', label: 'University Partnerships' },
];

const quickLinks = [
  { href: '/heartsrong/about', label: 'About Us' },
  { href: '/heartsrong/events', label: 'Upcoming Events' },
  { href: '/heartsrong/get-involved', label: 'Get Involved' },
  { href: '/heartsrong/resources', label: 'Resources' },
  { href: '/heartsrong/donate', label: 'Donate' },
  { href: '/heartsrong/contact', label: 'Contact' },
];

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      {/* CTA Band */}
      <div className="bg-red-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-white font-bold text-xl">Ready to make your campus cardiac-ready?</p>
            <p className="text-red-200 text-sm mt-1">All events are free. No cost, no excuses.</p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Link
              href="/heartsrong/events"
              className="bg-white text-red-700 hover:bg-red-50 px-6 py-2.5 rounded-full text-sm font-bold transition-colors"
            >
              Host an Event
            </Link>
            <Link
              href="/heartsrong/donate"
              className="bg-red-900 hover:bg-red-950 text-white border border-red-600 px-6 py-2.5 rounded-full text-sm font-bold transition-colors"
            >
              Donate
            </Link>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/heartsrong" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-red-700 rounded-full flex items-center justify-center shrink-0">
                <Heart className="w-4.5 h-4.5 text-white fill-white" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-extrabold text-white text-base">HeartStrong</span>
                <span className="text-red-400 text-[10px] font-semibold uppercase tracking-widest">Foundation</span>
              </div>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-5">
              Advancing cardiac readiness in athletics. We empower athletes, coaches, parents, and bystanders to act when every second counts.
            </p>
            <div className="flex gap-3">
              {[
                { icon: Instagram, label: 'Instagram' },
                { icon: Twitter, label: 'Twitter' },
                { icon: Facebook, label: 'Facebook' },
                { icon: Youtube, label: 'YouTube' },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="w-8 h-8 bg-slate-800 hover:bg-red-700 rounded-full flex items-center justify-center transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Programs */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Programs</h3>
            <ul className="space-y-2.5">
              {programs.map((p, i) => (
                <li key={i}>
                  <Link
                    href={p.href}
                    className="text-slate-400 hover:text-white text-sm transition-colors"
                  >
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex gap-2.5 items-start">
                <MapPin className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                <span className="text-slate-400 text-sm">Champaign, IL</span>
              </li>
              <li className="flex gap-2.5 items-center">
                <Mail className="w-4 h-4 text-red-400 shrink-0" />
                <a href="mailto:info@theheartstrongfoundation.org" className="text-slate-400 hover:text-white text-sm transition-colors break-all">
                  info@theheartstrongfoundation.org
                </a>
              </li>
              <li className="flex gap-2.5 items-center">
                <Phone className="w-4 h-4 text-red-400 shrink-0" />
                <a href="tel:+12172220000" className="text-slate-400 hover:text-white text-sm transition-colors">
                  (217) 222-0000
                </a>
              </li>
            </ul>

            {/* Newsletter */}
            <div className="mt-6">
              <p className="text-white text-sm font-medium mb-2">Stay in the loop</p>
              <form className="flex gap-2">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 bg-slate-800 border border-slate-700 text-sm text-white placeholder:text-slate-500 rounded-lg px-3 py-2 focus:outline-none focus:border-red-500 min-w-0"
                />
                <button
                  type="submit"
                  className="bg-red-700 hover:bg-red-600 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors shrink-0"
                >
                  Join
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-slate-500 text-xs">
            © {new Date().getFullYear()} The HeartStrong Foundation. All rights reserved. 501(c)(3) nonprofit.
          </p>
          <div className="flex gap-4">
            {['Privacy Policy', 'Terms of Use', 'Tax Info'].map((t) => (
              <a key={t} href="#" className="text-slate-500 hover:text-slate-300 text-xs transition-colors">
                {t}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
