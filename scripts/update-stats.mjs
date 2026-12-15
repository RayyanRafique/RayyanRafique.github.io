// Reads public game stats from Roblox and saves them to stats.json for the website.
import { readFile, writeFile } from 'node:fs/promises';

const IDS = [9760992210, 9427770602, 9764168286, 10744096167, 8755213492, 5974009462, 10770252936];
const url = `https://games.roblox.com/v1/games?universeIds=${IDS.join(',')}`;

const res = await fetch(url, { headers: { accept: 'application/json' } });
if (!res.ok) throw new Error(`Roblox answered ${res.status}`);
const { data } = await res.json();

const old = JSON.parse(await readFile('stats.json', 'utf8').catch(() => '{"games":{}}'));
const games = { ...old.games };
let found = 0;
for (const g of data ?? []) {
  if (!IDS.includes(g.id) || !Number.isFinite(g.visits)) continue;
  games[g.id] = { playing: g.playing ?? 0, visits: g.visits };
  found++;
}
// Keep the last good numbers if Roblox returns nothing useful.
if (!found) throw new Error('No game data returned');

await writeFile('stats.json', JSON.stringify({ updated: new Date().toISOString(), games }, null, 1) + '\n');
console.log(`Saved stats for ${found} games`);
