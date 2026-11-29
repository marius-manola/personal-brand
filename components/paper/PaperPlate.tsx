import type { CSSProperties } from 'react';
import { pliesMarkup, sceneFor } from '@/lib/paper/engine';
import PaperTilt from './PaperTilt';
import './paper.css';

const WALLS = ['ot', 'ob', 'ol', 'or', 'it', 'ib', 'il', 'ir'];

interface Props {
  scene: string;
  variant?: 'cover' | 'wide' | 'thumb';
  decorative?: boolean;
}

export default function PaperPlate({ scene, variant = 'cover', decorative = false }: Props) {
  const sc = sceneFor(scene);
  const style = { '--ar': `${sc.w} / ${sc.h}`, '--n': sc.layers.length } as CSSProperties;
  const a11y = decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': `Paper cut: ${sc.note}` };

  return (
    <PaperTilt className={`paper-box paper-${variant}`} style={style} {...a11y}>
      <div className="paper-persp">
        <div className="paper-3d ease">
          {WALLS.map((w) => <div key={w} className={`paper-wall ${w}`} />)}
          <div className="paper-plies" dangerouslySetInnerHTML={{ __html: pliesMarkup(sc) }} />
          <div className="paper-vignette" />
          <div className="paper-frame" />
          <div className="paper-sheen" />
        </div>
      </div>
    </PaperTilt>
  );
}
