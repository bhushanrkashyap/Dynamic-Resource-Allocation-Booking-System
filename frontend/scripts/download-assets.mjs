import fs from 'fs';
import path from 'path';
import https from 'https';

// Curated download with local fallbacks to guarantee premium visuals even if remote fetch fails.
// The script downloads curated Unsplash images into frontend/public/assets/images/*

const curated = [
  { target: 'public/assets/images/hero/hero-1.jpg', url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=2000&q=80', fallback: 'public/assets/images/hero/hero-2.jpg' },
  { target: 'public/assets/images/hero/hero-2.jpg', url: 'https://images.unsplash.com/photo-1508606572321-901ea443707f?auto=format&fit=crop&w=2000&q=80', fallback: null },
  { target: 'public/assets/images/scenic/scenic-1.avif', url: 'https://images.unsplash.com/photo-1508606572321-901ea443707f?auto=format&fit=crop&w=2000&q=80', fallback: null },
  { target: 'public/assets/images/interior/interior-1.jpg', url: 'https://images.unsplash.com/photo-1482192505345-5655af888cc4?auto=format&fit=crop&w=1600&q=80', fallback: null },
  { target: 'public/assets/images/stations/station-1.jpg', url: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1600&q=80', fallback: null },

  // Destination editorial images (try curated, fallback to scenic/interior)
  { target: 'public/assets/images/destinations/goa.jpg', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80', fallback: 'public/assets/images/scenic/scenic-1.jpg' },
  { target: 'public/assets/images/destinations/jaipur.jpg', url: 'https://images.unsplash.com/photo-1549893075-3f6f3c04d6a0?auto=format&fit=crop&w=1600&q=80', fallback: 'public/assets/images/stations/station-1.jpg' },
  { target: 'public/assets/images/destinations/kerala.jpg', url: 'https://images.unsplash.com/photo-1509395176047-4a66953fd231?auto=format&fit=crop&w=1600&q=80', fallback: 'public/assets/images/interior/interior-1.jpg' },
  { target: 'public/assets/images/destinations/rajasthan.jpg', url: 'https://images.unsplash.com/photo-1506438685308-5b6fbb1d2fb7?auto=format&fit=crop&w=1600&q=80', fallback: 'public/assets/images/scenic/scenic-1.jpg' },
  { target: 'public/assets/images/destinations/mumbai.jpg', url: 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=1600&q=80', fallback: 'public/assets/images/stations/station-1.jpg' },

  // Auth backgrounds
  { target: 'public/assets/images/auth/auth-1.jpg', url: 'https://images.unsplash.com/photo-1482192505345-5655af888cc4?auto=format&fit=crop&w=1600&q=80', fallback: 'public/assets/images/hero/hero-2.jpg' },
  { target: 'public/assets/images/auth/auth-2.jpg', url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80', fallback: 'public/assets/images/hero/hero-2.jpg' },

  // CTA
  { target: 'public/assets/images/cta/cta-1.jpg', url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=2000&q=80', fallback: 'public/assets/images/scenic/scenic-1.jpg' },

  // Trains
  { target: 'public/assets/images/trains/train-1.avif', url: 'https://images.unsplash.com/photo-1508182315374-7c2b1d9d0f3b?auto=format&fit=crop&w=2000&q=80', fallback: 'public/assets/images/hero/hero-2.jpg' },
  { target: 'public/assets/images/trains/train-2.jpeg', url: 'https://images.unsplash.com/photo-1506619216599-9d16f0f6b8d5?auto=format&fit=crop&w=2000&q=80', fallback: 'public/assets/images/scenic/scenic-1.avif' },
];

function mkdirs(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (res) => {
      if (res.statusCode && (res.statusCode === 301 || res.statusCode === 302) && res.headers.location) {
        return download(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) return reject(new Error('Failed to download ' + url + ' - status ' + res.statusCode));
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', (err) => {
      try { fs.unlinkSync(dest); } catch {};
      reject(err);
    });
  });
}

(async () => {
  for (const item of curated) {
    const absoluteTarget = path.join(process.cwd(), item.target);
    mkdirs(absoluteTarget);
    let ok = false;
    try {
      console.log('Attempting', item.url, '->', absoluteTarget);
      await download(item.url, absoluteTarget);
      ok = true;
    } catch (e) {
      console.warn('Download failed for', item.url, e.message);
    }
    if (!ok) {
      if (item.fallback) {
        const fallbackPath = path.join(process.cwd(), item.fallback);
        try {
          if (fs.existsSync(fallbackPath)) {
            fs.copyFileSync(fallbackPath, absoluteTarget);
            console.log('Used fallback for', item.target, '->', item.fallback);
            ok = true;
          } else {
            console.warn('Fallback missing for', item.target, item.fallback);
          }
        } catch (e) {
          console.error('Failed copying fallback', e.message);
        }
      }
    }
    if (!ok) {
      console.error('No image available for', item.target);
    }
  }
  console.log('Curated pass complete');
})();
