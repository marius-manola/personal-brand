import type { Metadata } from 'next';
import MobileNavigation, { DesktopNavigation } from '@/components/Navigation';
import PaperDefs from '@/components/paper/PaperDefs';
import EssayRow from '@/components/paper/EssayRow';
import { getAllEssays } from '@/lib/server/essays.server';
import Copyright from '../components/Copyright';

export const metadata: Metadata = {
  title: 'Essays — Marius Manolachi',
  description: 'Essays, notes, and ideas by Marius Manolachi.',
  alternates: { canonical: '/essays' },
};

export default async function EssaysPage() {
  const essays = await getAllEssays();

  return (
    <>
      <MobileNavigation />
      <PaperDefs />

      <div className="page-shell" style={{ scrollbarGutter: 'stable' }}>
        <div className="flex justify-center">
          <main className="page-main">
            <div className="page-stack">
              <header className="page-header">
                <h1 className="page-title">
                  Essays
                </h1>
                <p className="page-subtitle">Long essays and 1am thoughts</p>
              </header>

              <ul className="paper-list">
                {essays.map((essay) => (
                  <EssayRow key={essay.id} essay={essay} label={essay.metadata.kind === 'essay' ? 'Essay' : undefined} />
                ))}
              </ul>

              <footer className="page-footer">
                <p>
                  © <Copyright /> Marius Manolachi
                </p>
              </footer>
            </div>
          </main>
          
          <DesktopNavigation />
        </div>
      </div>
    </>
  );
} 
