import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readdirSync, readFileSync } from 'node:fs';
import { releaseSlugs } from '../lib/content-studio/publications.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stage = mkdtempSync(path.join(tmpdir(), 'marius-cloudflare-'));
const privatePaths = ['app/content-studio', 'app/content-studio-plan', 'app/api/content-studio', 'lib/content-studio', '.content-studio'];
const inputs = ['app', 'components', 'content', 'lib', 'public', 'scripts', 'package.json', 'package-lock.json',
  'next.config.mjs', 'postcss.config.mjs', 'tailwind.config.ts', 'tsconfig.json', 'next-env.d.ts',
  'open-next.config.ts', 'wrangler.jsonc'];
console.log(`Building public release in ${stage}`);
try {
  for (const input of inputs) {
    const source = path.join(root, input);
    if (!existsSync(source)) continue;
    cpSync(source, path.join(stage, input), {
      recursive: true,
      filter: file => !privatePaths.some(p => file === path.join(root, p) || file.startsWith(path.join(root, p) + path.sep)),
    });
  }
  // Build only confirmed live posts plus this scheduler-selected release.
  // Failed attempts can leave other non-draft files in the working checkout.
  // While no blog route exists, ship no posts and need no local ledger.
  const selected = JSON.parse(process.env.CONTENT_STUDIO_RELEASE_SLUGS || '[]');
  const blogLive = existsSync(path.join(stage, 'app/blog'));
  if (!blogLive && selected.length) throw new Error('The blog is offline; there is no route to release posts to.');
  const allowed = blogLive ? releaseSlugs(selected, root) : new Set();
  for (const file of readdirSync(path.join(stage, 'content/blog'))) {
    if (file.endsWith('.mdx') && !allowed.has(file.slice(0, -4)))
      rmSync(path.join(stage, 'content/blog', file));
  }
  // Keep queued image assets local too. Include the images referenced by the
  // release's articles, along with WebP targets for legacy PNG/JPEG redirects.
  const imageFiles = new Set();
  for (const slug of allowed) {
    const source = readFileSync(path.join(stage, 'content/blog', `${slug}.mdx`), 'utf8');
    for (const match of source.matchAll(/\/blog\/([^\s)'"<>]+\.(?:webp|png|jpe?g|svg|gif))/gi)) {
      imageFiles.add(match[1]);
      imageFiles.add(match[1].replace(/\.(png|jpe?g)$/i, '.webp'));
    }
  }
  for (const file of readdirSync(path.join(stage, 'public/blog'))) {
    if (!imageFiles.has(file)) rmSync(path.join(stage, 'public/blog', file), {recursive:true,force:true});
  }
  for (const privatePath of privatePaths) {
    if (existsSync(path.join(stage, privatePath))) throw new Error(`Local-only source entered release: ${privatePath}`);
  }
  execFileSync('npm', ['ci', '--include=dev', '--no-audit', '--no-fund'], { cwd: stage, stdio: 'inherit' });
  // Audit only the posts this release ships, not every post in the checkout.
  execFileSync(process.execPath, ['scripts/audit-blog-images.mjs'], { cwd: stage, stdio: 'inherit' });
  execFileSync(path.join(stage, 'node_modules/.bin/opennextjs-cloudflare'), ['build'], { cwd: stage, stdio: 'inherit' });
  rmSync(path.join(root, '.open-next'), { recursive: true, force: true });
  cpSync(path.join(stage, '.open-next'), path.join(root, '.open-next'), { recursive: true });
} finally {
  rmSync(stage, { recursive: true, force: true });
}
