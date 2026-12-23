const { copyFileSync, mkdirSync, readFileSync } = require('node:fs');
const { join } = require('node:path');

const BOT_DIR = process.env.MAKEFUN_BOT_DIR || '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const postsPath = join(BOT_DIR, 'POSTS.json');

function loadPosts(path) {
  const data = JSON.parse(readFileSync(path, 'utf8'));
  if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
    throw new Error('POSTS.json must contain a posts array with 1-4 URLs');
  }
  const posts = data.posts.map((value) => {
    if (typeof value !== 'string') throw new Error('Each post must be a string URL');
    const url = value.trim();
    if (!/^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+/.test(url)) {
      throw new Error(`Invalid X post URL: ${value}`);
    }
    return url;
  });
  return [...new Set(posts)];
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  const posts = loadPosts(postsPath);
  const original = JSON.parse(readFileSync(postsPath, 'utf8')).posts;
  if (posts.length !== original.length) {
    throw new Error('Duplicate post URLs are not allowed');
  }
  copyFileSync(postsPath, join(OUTPUT_DIR, 'POSTS.json'));
  console.log(`Copied ${posts.length} post URL(s) to ${join(OUTPUT_DIR, 'POSTS.json')}`);
} catch (err) {
  console.error(`Failed to prepare POSTS.json: ${err.message}`);
  process.exit(1);
}
