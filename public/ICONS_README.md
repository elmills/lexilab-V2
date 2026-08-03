# PWA Icons

This directory needs the following icon files for the PWA to work properly:

## Required Icons:

1. **icon-192x192.png** - 192x192px app icon
2. **icon-512x512.png** - 512x512px app icon
3. **badge-72x72.png** - 72x72px notification badge (optional)

## How to Generate:

You can use the `icon.svg` file as a base and convert it to PNG using:

1. **Online tools:**
   - https://realfavicongenerator.net/
   - https://www.favicon-generator.org/

2. **Command line (ImageMagick):**
   ```bash
   convert -background none icon.svg -resize 192x192 icon-192x192.png
   convert -background none icon.svg -resize 512x512 icon-512x512.png
   ```

3. **Figma/Photoshop/Sketch:**
   - Open icon.svg
   - Export as PNG at 192x192 and 512x512

## Temporary Solution:

For development, the app will gracefully handle missing icons. In production, please add proper branded icons.

## Design Guidelines:

- Use the brand colors: Blue (#2563eb) and Purple (#9333ea)
- Keep the design simple and recognizable at small sizes
- Ensure good contrast for visibility
- The "L" logo works well but can be customized
