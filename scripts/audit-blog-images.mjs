import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const contentDirectory = join(root, 'content', 'blog');
const missing = [];
let references = 0;

for (const fileName of readdirSync(contentDirectory).filter((name) => name.endsWith('.mdx'))) {
  const source = readFileSync(join(contentDirectory, fileName), 'utf8');
  const { data, content } = matter(source);
  const paths = [
    data.cover ? String(data.cover) : '',
    ...[...content.matchAll(/!\[[^\]]*\]\((\/blog\/[^)\s]+)(?:\s+['"][^'"]*['"])?\)/g)].map((match) => match[1]),
  ].filter(Boolean);

  for (const publicPath of new Set(paths)) {
    references += 1;
    if (!existsSync(join(root, 'public', publicPath.replace(/^\/+/, '')))) {
      missing.push(`${fileName}: ${publicPath}`);
    }
  }
}

if (missing.length) {
  console.error(`Blog image audit failed. ${missing.length} referenced image${missing.length === 1 ? '' : 's'} missing:`);
  for (const item of missing) console.error(`- ${item}`);
  process.exit(1);
}

console.log(`Blog image audit passed: ${references} referenced images exist.`);
