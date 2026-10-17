import Image from 'next/image';
import Link from 'next/link';
import { contactUrl, consultationRate, offer, spotsNote } from '@/app/data/learn-ai';

export default function BlogCallCard() {
  return (
    <aside className="blog-call-rail" aria-label="AI services for companies">
      <Image
        src="/marius.jpg"
        alt="Marius Manolachi"
        width={96}
        height={96}
        className="blog-call-photo"
      />
      <p className="blog-call-name">Marius Manolachi</p>
      <h2>Make AI useful in your company</h2>
      <p>
        From practical team training to workflow implementation and custom AI
        solutions, get the right help to move from idea to a system you own.
      </p>
      {spotsNote ? <p className="blog-call-spots">{spotsNote}.</p> : null}
      <p>1:1 AI consultations · {consultationRate}</p>
      <a href={contactUrl} className="blog-call-cta">{offer.ctaLabel}</a>
      <p><Link href="/learn-ai">Explore AI services</Link></p>
    </aside>
  );
}
