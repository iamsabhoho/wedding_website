# Edwin & Sabrina wedding site

## Add or change photos
Put photos (.jpg, .png or .webp) in the `images` folder and push to GitHub.
Netlify rebuilds the site automatically: it shrinks each photo and the site
rotates through them at random every 5 seconds. iPhone HEIC photos are skipped,
so export them as JPG first.

## Edit text
Everything else is in `index.html`.

## Netlify settings (read from netlify.toml)
- Build command: `npm run build`
- Publish directory: `dist`
