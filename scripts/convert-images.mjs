import sharp from 'sharp';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '../public/images');
const uploadDir = 'C:/Users/LOQ/.gemini/antigravity/brain/a79e0265-fef4-4769-86ce-67b776b243a5/.user_uploaded';

const mapping = [
  { src: 'media_1796709483201_8d02e650.jpg', dest: 'nurse.webp' },
  { src: 'media_1796709498800_f595a494.jpg', dest: 'astronaut.webp' },
  { src: 'media_1796709513379_fdc46870.jpg', dest: 'snowglobe.webp' },
  { src: 'media_1796709532123_590402fa.jpg', dest: 'flag.webp' },
  { src: 'media_1796709540820_adcdc55e.jpg', dest: 'vr.webp' },
];

for (const { src, dest } of mapping) {
  const inputPath = path.join(uploadDir, src);
  const outputPath = path.join(outDir, dest);
  await sharp(inputPath)
    .webp({ quality: 90 })
    .toFile(outputPath);
  console.log(`Converted ${src} -> ${dest}`);
}
