// Boost entry for make.fun's "Boost make.fun's newest posts on X" bounty
// (boost-x-daily-20261203-0800, Node 22, standard library only).
//
// The entry is the posts themselves: up to 4 posts on X by @akibaradesu, each
// a quote of (or direct reply to) a different one of @makefunai's newest
// posts from the floor post https://x.com/makefunai/status/2127714998575321542
// on, each carrying @makefunai and the play code in its own words, with
// @akibaradesu's like on each @makefunai post answered. This program only
// copies the list of those posts (POSTS.json) to /output; the house reads
// POSTS.json from the repository and each post's counts from X. Nothing
// written here is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });

// Fail loudly on a malformed list instead of handing the house a broken file.
const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
const parsed = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
  console.error('POSTS.json must name 1 to 4 posts');
  process.exit(1);
}
for (const post of parsed.posts) {
  // A post address is the account prefix plus a purely numeric status id;
  // anything else (a placeholder, a profile link, a mistyped id) is refused
  // here so a bad list fails loudly instead of reaching the house.
  if (typeof post !== 'string' || !/^https:\/\/x\.com\/akibaradesu\/status\/\d+$/.test(post)) {
    console.error(`not an @akibaradesu post URL: ${String(post)}`);
    process.exit(1);
  }
}
// One post per pool post: the same address twice in the list is a drafting
// error, so refuse it here rather than hand the house a padded list.
if (new Set(parsed.posts).size !== parsed.posts.length) {
  console.error('POSTS.json names the same post more than once');
  process.exit(1);
}

copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
console.log(`copied ${parsed.posts.length} post(s) to ${join(OUTPUT_DIR, 'POSTS.json')}`);
