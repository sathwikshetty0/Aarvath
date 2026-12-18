import Footer from '@/components/philosophy/Footer';
import Experience from './Experience';
import './camx.css';
import PageSchema from '@/components/PageSchema';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('camx');
export default function Page() {
  return (
    <>
      <main className="cx">
        <PageSchema page="camx" />
        <Experience />
      </main>
      <Footer />
    </>
  );
}
