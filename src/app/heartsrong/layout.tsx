import type { Metadata } from 'next';
import Nav from '@/components/heartsrong/Nav';
import Footer from '@/components/heartsrong/Footer';

export const metadata: Metadata = {
  title: { default: 'The HeartStrong Foundation', template: '%s | HeartStrong Foundation' },
  description:
    'Advancing cardiac readiness in athletics. Free, high-impact cardiac awareness events to universities and organizations nationwide.',
};

export default function HeartStrongLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-slate-900" style={{ colorScheme: 'light' }}>
      <Nav />
      <main className="pt-16">{children}</main>
      <Footer />
    </div>
  );
}
