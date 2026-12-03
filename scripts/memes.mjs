// Converts meme clips into small looping videos for the "What I do" panels.
// Put craft.gif / code.mp4 / automate.webm / shield.gif (any of gif, mp4, webm, mov) in ./memes,
// run `node scripts/memes.mjs`, then add gif: '/services/<name>.mp4' and gifAlt to that service in src/data.js.
// Needs ffmpeg on PATH. Output: public/services/<name>.mp4 (H.264, no audio, 720px wide) + <name>.webp poster.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'memes'), out = path.join(root, 'public/services');
fs.mkdirSync(out, { recursive: true });
const files = fs.existsSync(src) ? fs.readdirSync(src).filter(f => /\.(gif|mp4|webm|mov)$/i.test(f)) : [];
if (!files.length) { console.log('No clips in ./memes (expected craft/code/automate/shield .gif .mp4 .webm .mov)'); process.exit(0); }
for (const f of files) {
  const name = path.parse(f).name.toLowerCase(), input = path.join(src, f);
  const mp4 = path.join(out, name + '.mp4'), webp = path.join(out, name + '.webp');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', input, '-an', '-t', '8',
    '-vf', "scale='min(720,iw)':-2:flags=lanczos,fps=24,format=yuv420p",
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-movflags', '+faststart', mp4]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp4, '-frames:v', '1', '-q:v', '70', webp]);
  console.log(`${name}: ${(fs.statSync(mp4).size / 1024).toFixed(0)} KB → public/services/${name}.mp4`);
}
