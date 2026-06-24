import type { Metadata } from 'next';
import Link from 'next/link';
import { Calendar, MapPin, Users, ArrowRight, CheckCircle, Clock } from 'lucide-react';

export const metadata: Metadata = { title: 'Events' };

const upcoming = [
  { date: 'Jul 15', month: 'JUL', day: '15', year: '2026', title: 'University of Illinois Cardiac Readiness Day', location: 'Champaign, IL', type: 'Cardiac Awareness Event', spots: 12, time: '10:00 AM – 12:00 PM' },
  { date: 'Aug 2', month: 'AUG', day: '02', year: '2026', title: 'Indiana University Athletics Workshop', location: 'Bloomington, IN', type: 'CPR Confidence Training', spots: 8, time: '2:00 PM – 4:00 PM' },
  { date: 'Aug 20', month: 'AUG', day: '20', year: '2026', title: 'Purdue Athletics AED Readiness Session', location: 'West Lafayette, IN', type: 'AED Readiness', spots: 15, time: '9:00 AM – 11:00 AM' },
  { date: 'Sep 5', month: 'SEP', day: '05', year: '2026', title: 'Northwestern Football Cardiac Prep', location: 'Evanston, IL', type: 'Cardiac Awareness Event', spots: 20, time: '1:00 PM – 3:00 PM' },
  { date: 'Sep 18', month: 'SEP', day: '18', year: '2026', title: 'Ohio State Athletics Full-Team Training', location: 'Columbus, OH', type: 'CPR Confidence Training', spots: 5, time: '8:00 AM – 10:00 AM' },
  { date: 'Oct 3', month: 'OCT', day: '03', year: '2026', title: 'Penn State Community Cardiac Day', location: 'State College, PA', type: 'Cardiac Awareness Event', spots: 30, time: '11:00 AM – 1:00 PM' },
];

const past = [
  { title: 'Michigan State Spring Cardiac Event', location: 'East Lansing, MI', date: 'Apr 2026', attendees: 320 },
  { title: 'Iowa Hawkeyes Readiness Workshop', location: 'Iowa City, IA', date: 'Mar 2026', attendees: 215 },
  { title: 'Notre Dame Athletic Department Training', location: 'South Bend, IN', date: 'Feb 2026', attendees: 180 },
  { title: 'Minnesota Golden Gophers CPR Day', location: 'Minneapolis, MN', date: 'Jan 2026', attendees: 400 },
];

const typeColors: Record<string, string> = {
  'Cardiac Awareness Event': 'bg-red-50 text-red-700 border-red-200',
  'CPR Confidence Training': 'bg-rose-50 text-rose-700 border-rose-200',
  'AED Readiness': 'bg-orange-50 text-orange-700 border-orange-200',
};

export default function EventsPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-red-950 via-red-800 to-slate-900 text-white py-28 overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-red-300 text-xs font-bold uppercase tracking-widest">On the Road</span>
          <h1 className="mt-4 text-5xl sm:text-6xl font-extrabold leading-tight">
            Upcoming Events &<br />
            <span className="text-red-300">How to Host One</span>
          </h1>
          <p className="mt-6 text-xl text-red-100 max-w-2xl mx-auto leading-relaxed">
            All HeartStrong events are completely free. Find an event near you or
            request one for your campus or organization.
          </p>
        </div>
      </section>

      {/* Upcoming events */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <span className="text-red-700 text-xs font-bold uppercase tracking-widest">Don't Miss Out</span>
            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">Upcoming Events</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcoming.map((e) => (
              <div key={e.title} className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-lg hover:border-red-200 transition-all group">
                {/* Date header */}
                <div className="bg-slate-900 px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="text-red-400 text-xs font-bold uppercase tracking-wider">{e.month}</div>
                      <div className="text-white text-3xl font-extrabold leading-none">{e.day}</div>
                      <div className="text-slate-400 text-xs">{e.year}</div>
                    </div>
                    <div className="w-px h-12 bg-slate-700" />
                    <div>
                      <div className="flex items-center gap-1.5 text-slate-300 text-sm">
                        <Clock className="w-3.5 h-3.5" />
                        {e.time}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border mb-3 ${typeColors[e.type] || 'bg-slate-50 text-slate-600 border-slate-200'}`}>
                    {e.type}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base mb-2 group-hover:text-red-700 transition-colors">
                    {e.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-slate-500 text-sm mb-5">
                    <MapPin className="w-3.5 h-3.5" />
                    {e.location}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-medium ${e.spots <= 8 ? 'text-amber-600 bg-amber-50 border border-amber-200' : 'text-green-600 bg-green-50 border border-green-200'} px-2.5 py-1 rounded-full`}>
                      {e.spots <= 8 ? `⚡ Only ${e.spots} spots left` : `${e.spots} spots open`}
                    </span>
                    <button className="text-red-700 text-sm font-bold hover:text-red-800 transition-colors">
                      Register →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Host an Event */}
      <section className="bg-red-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-start">
            <div>
              <span className="text-red-700 text-xs font-bold uppercase tracking-widest">Bring HeartStrong to You</span>
              <h2 className="mt-3 text-4xl font-extrabold text-slate-900">Request a Free Event</h2>
              <p className="mt-5 text-slate-600 leading-relaxed text-lg">
                We'll come to your campus or organization—no cost, no catch.
                Fill out the form and we'll reach out within 48 hours to start planning.
              </p>
              <div className="mt-8 space-y-3">
                {[
                  '100% free for all participants',
                  'In-person or virtual delivery',
                  'Customized for your audience',
                  'Available for groups of 20–500+',
                  'Nationwide coverage',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-red-700 shrink-0" />
                    <span className="text-slate-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Request form */}
            <div className="bg-white rounded-2xl shadow-sm border border-red-100 p-8">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Event Request Form</h3>
              <form className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">First Name</label>
                    <input type="text" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" placeholder="Jane" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Last Name</label>
                    <input type="text" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" placeholder="Smith" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Email</label>
                  <input type="email" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" placeholder="jane@university.edu" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Organization / University</label>
                  <input type="text" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" placeholder="University of Example" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Event Type</label>
                  <select className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 bg-white">
                    <option value="">Select a program…</option>
                    <option>Cardiac Awareness Event</option>
                    <option>CPR Confidence Training</option>
                    <option>AED Readiness</option>
                    <option>Full Combo Event</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Expected Attendees</label>
                    <input type="number" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" placeholder="e.g. 150" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Preferred Date</label>
                    <input type="date" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Anything else we should know?</label>
                  <textarea rows={3} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 resize-none" placeholder="Tell us about your group, goals, or special needs…" />
                </div>
                <button
                  type="submit"
                  className="w-full bg-red-700 hover:bg-red-800 text-white py-3.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                >
                  Submit Request <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Past events */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <span className="text-red-700 text-xs font-bold uppercase tracking-widest">Our Reach</span>
            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">Past Events</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {past.map((e) => (
              <div key={e.title} className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-red-200 transition-colors">
                <div className="text-red-700 text-xs font-bold uppercase tracking-wider mb-3">{e.date}</div>
                <h3 className="font-bold text-slate-900 text-sm mb-2">{e.title}</h3>
                <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-4">
                  <MapPin className="w-3 h-3" /> {e.location}
                </div>
                <div className="flex items-center gap-1.5 text-slate-700 text-sm font-bold">
                  <Users className="w-4 h-4 text-red-700" />
                  {e.attendees.toLocaleString()} trained
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
