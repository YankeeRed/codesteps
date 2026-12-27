// Prints the newest entry of src/content/news.json as plain text, for the release and the app's update window.
import { readFileSync } from 'node:fs';
const [n] = JSON.parse(readFileSync(new URL('../src/content/news.json', import.meta.url), 'utf8'));
const part = (title, items) => (items.length ? `\n${title}\n${items.map(([a, b]) => `• ${a}: ${b}`).join('\n')}\n` : '');
console.log(`${n.title}\n${part("WHAT'S NEW", n.new)}${part('IMPROVED', n.better)}${part('FIXED', n.fixed)}`.trim());
