import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const ledgerPath = root => join(root, '.content-studio', 'publications.json');

export function readPublications(root = process.cwd()) {
  const ledger = JSON.parse(readFileSync(ledgerPath(root), 'utf8'));
  if (ledger.version !== 1 || !ledger.posts || Array.isArray(ledger.posts))
    throw new Error('Publication ledger is missing or invalid. Reconcile the live site before publishing.');
  return ledger;
}

export function publishedCountForDay(day, root = process.cwd()) {
  return Object.values(readPublications(root).posts).filter(post => post.day === day).length;
}

export function releaseSlugs(selected = [], root = process.cwd()) {
  if (!Array.isArray(selected) || selected.some(slug => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)))
    throw new Error('Invalid release selection.');
  return new Set([...Object.keys(readPublications(root).posts), ...selected]);
}

// Call only after Cloudflare confirms deployment, under the publication lock.
// Never infer a release from a local file, a git push, or an attempted build.
export function recordPublished(slugs, day, root = process.cwd()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('Invalid publication day.');
  releaseSlugs(slugs, root);
  const ledger = readPublications(root);
  for (const slug of slugs) ledger.posts[slug] ||= { day, deployedAt: new Date().toISOString() };
  const temporary = `${ledgerPath(root)}.${process.pid}.tmp`;
  writeFileSync(temporary, JSON.stringify(ledger, null, 2) + '\n');
  renameSync(temporary, ledgerPath(root));
}
