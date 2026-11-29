import Link from 'next/link';
import MobileNavigation, { DesktopNavigation } from '@/components/Navigation';
import PaperDefs from '@/components/paper/PaperDefs';
import PaperPlate from '@/components/paper/PaperPlate';
import EssayRow from '@/components/paper/EssayRow';
import { sceneFor } from '@/lib/paper/engine';
import { getAllEssays } from '@/lib/server/essays.server';
import AgeCounter from './components/AgeCounter';
import Copyright from './components/Copyright';

const PROOF: Array<{ label: string; text: string; href: string }> = [
  { label: 'Taught', text: '110,585 learners on Udemy, with 24k+ reviews', href: 'https://www.udemy.com/user/marius-manola/' },
  { label: 'Community', text: '39,400 members in my Claude Code learning group', href: 'https://www.facebook.com/groups/claudecode' },
  { label: 'OECD', text: 'Invited to speak on AI and education', href: 'https://www.linkedin.com/posts/marius-manolachi_oecd-activity-7138621139106381824-73bf' },
  { label: 'Orange', text: 'Ran a ChatGPT workshop for their teams', href: 'https://www.linkedin.com/posts/natalia-melniciuc-phd_continuouslearning-professionaldevelopment-ugcPost-7222195991079231489-fwGg' },
  { label: 'EF', text: 'Entrepreneur First, The Bridge, with 35 technical founders', href: 'https://www.joinef.com/' },
];

const FOLLOW = [
  { label: 'YouTube', handle: '@mariusmanolachi', href: 'https://www.youtube.com/@mariusmanolachi' },
  { label: 'X', handle: '@mariusmanolachi', href: 'https://x.com/mariusmanolachi' },
  { label: 'LinkedIn', handle: 'in/marius-manolachi', href: 'https://www.linkedin.com/in/marius-manolachi/' },
];

export default async function Home() {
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
                <h1 className="page-title">Marius Manolachi</h1>
                <p className="page-subtitle">perpetual learner</p>
              </header>

              <section className="paper-section">
                <p className="paper-hook">
                  I taught 110,585 people with recorded courses. Now I&apos;m building the opposite: a tutor that teaches one person at a time.
                </p>
                <p className="page-body">
                  I&apos;m <AgeCounter /> years old, from Moldova. The tutor is called NotClass. It is for people who want to actually understand hard subjects like physics, math and engineering. It never hands you the answer. It asks a hard question, has you sketch how you think it works, then shows exactly where your picture breaks.
                </p>
                <figure>
                  <PaperPlate scene="notclass" variant="wide" />
                  <figcaption className="paper-caption">
                    {sceneFor('notclass').note}.
                    <span className="paper-legend">
                      <span><i style={{ background: '#ff7b66' }} />your guess</span>
                      <span><i style={{ background: '#6b97ff' }} />what happens</span>
                    </span>
                  </figcaption>
                </figure>
                <p className="page-body">
                  The Mac app is free. The tutor is invite-only while NotClass is in beta.
                </p>
                <div>
                  <a href="https://notclass.com" target="_blank" rel="noopener noreferrer" className="inline-link group">
                    Try NotClass
                    <svg className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform duration-300 ease-out" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
              </section>

              <section className="paper-section" aria-labelledby="proof">
                <h2 id="proof" className="paper-h2">Why I can build it</h2>
                <dl className="paper-facts">
                  {PROOF.map((p) => (
                    <div key={p.label}>
                      <dt>{p.label}</dt>
                      <dd><a href={p.href} target="_blank" rel="noopener noreferrer">{p.text}</a></dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="paper-section" aria-labelledby="follow">
                <h2 id="follow" className="paper-h2">Follow along</h2>
                <ul className="paper-follow">
                  {FOLLOW.map((f) => (
                    <li key={f.label}>
                      <a href={f.href} target="_blank" rel="noopener noreferrer">
                        <span className="paper-follow-label">{f.label}</span>
                        <span className="paper-follow-handle">{f.handle}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="paper-section" aria-labelledby="writing">
                <h2 id="writing" className="paper-h2">Writing</h2>
                <ul className="paper-list">
                  <EssayRow essay={essays[0]} label="Latest essay" />
                </ul>
                <div>
                  <Link href="/essays" className="inline-link">All {essays.length} essays</Link>
                </div>
              </section>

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
