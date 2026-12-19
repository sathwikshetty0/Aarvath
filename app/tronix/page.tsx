import Footer from '@/components/philosophy/Footer';
import PageSchema from '@/components/PageSchema';
import { pageMetadata } from '@/lib/metadata';
import Experience from './Experience';
import '../camx/camx.css';
import './tronix.css';

export const metadata = pageMetadata('tronix');
export default function TroniX() {
  return (
    <>
      <main className="cx cx-ready tx">
        <PageSchema page="tronix" />
        <Experience />
      </main>
      <Footer />
    </>
  );
}
