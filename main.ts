// AFTERRAIN boost entry — four quote posts by @nayla02099 for the
// boost-x-daily-20261207-2000 bounty. Each post quotes a different new
// @makefunai post (Aura, Comnyang, Rakazo, Orion), carries a make.fun
// link and the play code makefun-macaw-napkin-frame in its own words,
// and the account liked each answered make.fun post before submitting.
// This program only hands the list over: it checks POSTS.json first,
// then copies it to /output/POSTS.json for the house to read.

// A working entry for a make.fun boost-posts bounty (Node 22, standard library only): it copies POSTS.json from the
// repository root to /output/POSTS.json and exits 0, which is all the program has to do. The entry is the posts
// themselves: posts of your own on X, all from one account, each quoting or replying directly to a different one of
// make.fun's newest posts on x.com/makefunai, make.fun or @makefunai and your play code in each one's own words; the
// house reads POSTS.json from the repository, and their reposts, quotes and likes from X. Nothing this program writes is scored.
//
// The POSTS.json this starter ships holds a placeholder address, so the house refuses it as it stands, before grading.
// Replace it with your posts' addresses before you submit.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

import { readFileSync } from 'node:fs';

// Check POSTS.json before copying it: the entry is only these quote posts,
// so refuse anything that is not a short list of x.com status addresses
// from a single account, and fail loudly instead of shipping a bad list.
const rawPosts = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
const parsedPosts: unknown = JSON.parse(rawPosts);
if (typeof parsedPosts !== 'object' || parsedPosts === null || !Array.isArray((parsedPosts as { posts?: unknown }).posts)) {
  console.error('POSTS.json must hold an object with a "posts" array.');
  process.exit(1);
}
const postList = (parsedPosts as { posts: unknown[] }).posts;
const addressPattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
if (postList.length < 1 || postList.length > 4) {
  console.error(`POSTS.json must list 1 to 4 posts, found ${postList.length}.`);
  process.exit(1);
}
const handles = new Set<string>();
for (const entry of postList) {
  if (typeof entry !== 'string' || !addressPattern.test(entry)) {
    console.error(`Not a valid x.com status address: ${String(entry)}`);
    process.exit(1);
  }
  handles.add(entry.split('/')[3]);
}
if (handles.size !== 1) {
  console.error(`All posts must come from one X account, found ${handles.size}.`);
  process.exit(1);
}
console.log(`Checked ${postList.length} post(s) from @${[...handles][0]} — all valid x.com status addresses.`);

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
