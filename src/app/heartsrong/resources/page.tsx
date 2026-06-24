import type { Metadata } from 'next';
import Link from 'next/link';
import { Heart, Activity, Download, Play, BookOpen, AlertTriangle, CheckCircle, Phone, ArrowRight } from 'lucide-react';

export const metadata: Metadata = { title: 'Resources' };

const cprSteps = [
  { num: '1', title: 'Check the Scene', desc: 'Ensure the area is safe. Check if the person is responsive by tapping their shoulder and shouting "Are you OK?"' },
  { num: '2', title: 'Call 911', desc: 'If unresponsive, call 911 immediately or have someone nearby call while you begin CPR.' },
  { num: '3', title: 'Get the AED', desc: 'Send someone to retrieve the nearest AED. Do not stop CPR to get it yourself if you\'re alone.' },
  { num: '4', title: 'Begin Chest Compressions', desc: 'Place the heel of your hand on the center of the chest. Push hard and fast—at least 2 inches deep, 100–120 times per minute.' },
  { num: '5', title: 'Give Rescue Breaths (optional)', desc: 'If trained, give 2 rescue breaths after every 30 compressions. If not trained, compression-only CPR is still highly effective.' },
  { num: '6', title: 'Use the AED', desc: 'Turn on the AED and follow its voice prompts. Apply pads, let it analyze, and deliver a shock if advised. Resume CPR immediately after.' },
  { num: '7', title: 'Don\'t Stop', desc: 'Continue CPR until emergency services take over, the person begins breathing normally, or you are physically unable to continue.' },
];

const aedSteps = [
  { title: 'Power On', desc: 'Open the AED and press the power button (or open the lid—some turn on automatically). Follow audio and visual prompts.' },
  { title: 'Attach Pads', desc: 'Apply the electrode pads to bare skin as shown in the diagram—one on the upper right chest, one on the lower left side.' },
  { title: 'Analyze', desc: 'The AED will analyze the heart rhythm. Make sure no one is touching the person. Stand clear.' },
  { title: 'Shock (if advised)', desc: 'If a shock is needed, the AED will charge automatically. Press the shock button when prompted—make sure everyone is clear.' },
  { title: 'Resume CPR', desc: 'Immediately after the shock, resume CPR starting with chest compressions. The AED will guide you on timing.' },
];

const facts = [
  { stat: '1 in 300', desc: 'student athletes has an undetected heart condition that could lead to sudden cardiac arrest' },
  { stat: '6 min', desc: 'is how long the brain can survive without oxygen before permanent damage begins' },
  { stat: '90%', desc: 'of people who experience SCA outside a hospital do not survive without immediate CPR & AED use' },
  { stat: '3x', desc: 'higher survival rate when CPR is started within the first minutes of SCA' },
  { stat: '40%', desc: 'of SCA victims are successfully resuscitated when AED shock is delivered within 3 minutes' },
  { stat: '2x', desc: 'more likely to survive SCA if a bystander performs CPR before emergency services arrive' },
];

const downloads = [
  { title: 'CPR Quick Reference Card', desc: 'Printable pocket card with step-by-step CPR instructions', type: 'PDF', size: '1.2 MB' },
  { title: 'AED Location Checklist', desc: 'Template for auditing and mapping AED locations on your campus', type: 'PDF', size: '0.8 MB' },
  { title: 'Cardiac Emergency Action Plan', desc: 'Customizable emergency action plan for athletic departments', type: 'DOCX', size: '2.1 MB' },
  { title: 'HeartStrong Event Planning Guide', desc: 'Everything you need to prepare your campus for a HeartStrong event', type: 'PDF', size: '3.4 MB' },
  { title: 'SCA Awareness Poster', desc: 'Shareable poster for locker rooms, training facilities, and common areas', type: 'PNG', size: '5.6 MB' },
  { title: 'Parent Communication Template', desc: 'Ready-to-send letter informing parents about cardiac readiness initiatives', type: 'DOCX', size: '0.5 MB' },
];

export default function ResourcesPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-red-950 via-red-800 to-slate-900 text-white py-28 overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-red-300 text-xs font-bold uppercase tracking-widest">Education & Tools</span>
          <h1 className="mt-4 text-5xl sm:text-6xl font-extrabold leading-tight">
            Knowledge That<br />
            <span className="text-red-300">Saves Lives</span>
          </h1>
          <p className="mt-6 text-xl text-red-100 max-w-2xl mx-auto leading-relaxed">
            Free educational resources, guides, and downloads to build and sustain
            a cardiac-ready culture on your campus.
          </p>
        </div>
      </section>

      {/* SCA Facts */}
      <section className="bg-red-700 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-extrabold text-white">Why This Matters: The Numbers</h2>
            <p className="text-red-200 mt-2 text-sm">Sudden cardiac arrest in athletics is more common—and more survivable—than most people think.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
            {facts.map((f) => (
              <div key={f.stat} className="bg-red-800 rounded-2xl p-5 text-center border border-red-600/50">
                <div className="text-3xl font-extrabold text-white mb-2">{f.stat}</div>
                <div className="text-red-200 text-xs leading-relaxed">{f.desc}</div>
              </div>
            ))}
          </div>
          <p className="text-center text-red-300 text-xs mt-6">Sources: American Heart Association, NCAA, Sudden Cardiac Arrest Foundation</p>
        </div>
      </section>

      {/* CPR Guide */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-5 mb-12">
            <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center shrink-0">
              <Heart className="w-7 h-7 text-red-700" />
            </div>
            <div>
              <span className="text-red-700 text-xs font-bold uppercase tracking-widest">Step-by-Step Guide</span>
              <h2 className="mt-2 text-4xl font-extrabold text-slate-900">How to Perform CPR</h2>
              <p className="mt-3 text-slate-600 max-w-xl">
                Compression-only CPR can double or triple survival rates. Here's what to do when someone collapses.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {cprSteps.map((step) => (
              <div key={step.num} className={`relative rounded-2xl p-6 border ${step.num === '4' ? 'bg-red-700 border-red-600 text-white' : 'bg-slate-50 border-slate-200'}`}>
                <div className={`text-6xl font-black absolute top-4 right-5 select-none leading-none ${step.num === '4' ? 'text-red-500/30' : 'text-slate-200'}`}>{step.num}</div>
                <div className="relative">
                  <h3 className={`font-bold text-lg mb-2 ${step.num === '4' ? 'text-white' : 'text-slate-900'}`}>{step.title}</h3>
                  <p className={`text-sm leading-relaxed ${step.num === '4' ? 'text-red-100' : 'text-slate-600'}`}>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Emergency reminder */}
          <div className="mt-8 bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-amber-800 font-bold text-sm">Important Reminder</p>
              <p className="text-amber-700 text-sm mt-1">
                Always call 911 first. CPR and AED training significantly improves your ability to help—but this guide is for educational purposes only.
                Enroll in a certified CPR/AED course for full certification.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* AED Guide */}
      <section className="bg-slate-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-5 mb-12">
            <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center shrink-0">
              <Activity className="w-7 h-7 text-red-700" />
            </div>
            <div>
              <span className="text-red-700 text-xs font-bold uppercase tracking-widest">AED Guide</span>
              <h2 className="mt-2 text-4xl font-extrabold text-slate-900">How to Use an AED</h2>
              <p className="mt-3 text-slate-600 max-w-xl">
                AEDs are designed to be used by anyone. The device guides you. Your job is to turn it on and follow the instructions.
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute top-8 left-10 right-10 h-1 bg-red-100 hidden md:block" />
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
              {aedSteps.map((step, i) => (
                <div key={step.title} className="text-center">
                  <div className="w-16 h-16 bg-red-700 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-xl font-extrabold ring-4 ring-white shadow-md relative z-10">
                    {i + 1}
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 bg-white rounded-2xl border border-slate-200 p-7 flex flex-col sm:flex-row items-center gap-5">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center shrink-0">
              <CheckCircle className="w-6 h-6 text-green-700" />
            </div>
            <div>
              <p className="text-slate-900 font-bold">Key Fact: AEDs cannot harm a healthy heart.</p>
              <p className="text-slate-600 text-sm mt-1">
                AEDs only deliver a shock if they detect a shockable heart rhythm. You cannot accidentally shock someone who doesn't need it.
                This means there is no reason to hesitate—turn it on and follow the prompts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Downloads */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <span className="text-red-700 text-xs font-bold uppercase tracking-widest">Free Downloads</span>
            <h2 className="mt-3 text-4xl font-extrabold text-slate-900">Resource Library</h2>
            <p className="mt-4 text-slate-600 max-w-xl">
              Everything you need to build a cardiac-ready culture—posters, guides, templates, and more.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {downloads.map((d) => (
              <div key={d.title} className="border border-slate-200 rounded-2xl p-6 hover:border-red-200 hover:shadow-md transition-all group">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-red-700" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{d.type}</span>
                    <span className="text-xs text-slate-400">{d.size}</span>
                  </div>
                </div>
                <h3 className="font-bold text-slate-900 mb-1.5 group-hover:text-red-700 transition-colors">{d.title}</h3>
                <p className="text-slate-600 text-sm mb-5 leading-relaxed">{d.desc}</p>
                <button className="inline-flex items-center gap-1.5 text-red-700 text-sm font-semibold hover:text-red-800 transition-colors">
                  <Download className="w-4 h-4" />
                  Free Download
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Emergency contacts */}
      <section className="bg-slate-900 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Phone className="w-10 h-10 text-red-400 mx-auto mb-5" />
          <h2 className="text-3xl font-extrabold text-white mb-3">In a Cardiac Emergency</h2>
          <p className="text-slate-400 mb-8">Remember three things:</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              { num: '911', label: 'Call immediately', color: 'bg-red-700' },
              { num: 'CPR', label: 'Start chest compressions', color: 'bg-slate-700' },
              { num: 'AED', label: 'Get and use the AED', color: 'bg-slate-700' },
            ].map((item) => (
              <div key={item.num} className={`${item.color} rounded-2xl p-8 text-center`}>
                <div className="text-5xl font-extrabold text-white mb-2">{item.num}</div>
                <div className="text-slate-300 text-sm">{item.label}</div>
              </div>
            ))}
          </div>
          <Link
            href="/heartsrong/events"
            className="mt-10 inline-flex items-center gap-2 bg-red-700 hover:bg-red-600 text-white px-8 py-3.5 rounded-full font-bold transition-colors"
          >
            Get Trained at a Free Event <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
