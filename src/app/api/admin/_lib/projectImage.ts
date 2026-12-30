import { createHash } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

import sharp from 'sharp';

import { IMAGE_PIXEL_RATIO, PROJECT_IMAGE_SIZES, PROJECT_IMAGES_DIR } from '@/shared/config';

export interface ISavedImage {
  main: string;
  preview: string;
}

interface ISize {
  width: number;
  height: number;
}

const WEBP_QUALITY = 82;

const HASH_LENGTH = 8;

const GENERATED_NAME = /^[a-z0-9-]+-[0-9a-f]{6,16}(-card)?\.webp$/;

export const isSupportedImage = (bytes: Uint8Array): boolean => {
  const startsWith = (signature: number[], offset = 0) =>
    signature.every((byte, index) => bytes[offset + index] === byte);

  const ascii = (text: string, offset: number) =>
    [...text].every((char, index) => bytes[offset + index] === char.charCodeAt(0));

  return (
    startsWith([0xff, 0xd8, 0xff]) ||
    startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) ||
    (ascii('RIFF', 0) && ascii('WEBP', 8)) ||
    ascii('GIF87a', 0) ||
    ascii('GIF89a', 0) ||
    ascii('ftypavif', 4) ||
    ascii('ftypavis', 4)
  );
};

const slugify = (source: string): string =>
  source
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

const toWebp = (bytes: Uint8Array, { width, height }: ISize): Promise<Buffer> =>
  sharp(bytes)
    .resize(width * IMAGE_PIXEL_RATIO, height * IMAGE_PIXEL_RATIO, {
      fit: 'cover',
      position: 'top',
    })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer();

const fingerprint = (bytes: Uint8Array): string =>
  createHash('sha256').update(bytes).digest('hex').slice(0, HASH_LENGTH);

const imagesDirectory = () => path.join(process.cwd(), 'public', PROJECT_IMAGES_DIR);

export const saveCaseImage = async (bytes: Uint8Array, sourceName: string) => {
  const image = await sharp(bytes)
    .rotate()
    .resize({ width: 2048, withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer();
  const name = `${slugify(sourceName) || 'case'}-${fingerprint(image)}.webp`;

  await mkdir(imagesDirectory(), { recursive: true });
  await writeFile(path.join(imagesDirectory(), name), image);

  return name;
};

export const saveProjectImage = async (
  bytes: Uint8Array,
  sourceName: string,
): Promise<ISavedImage> => {
  const [main, preview] = await Promise.all([
    toWebp(bytes, PROJECT_IMAGE_SIZES.main),
    toWebp(bytes, PROJECT_IMAGE_SIZES.preview),
  ]);

  const base = slugify(sourceName) || 'project';
  const suffix = fingerprint(main);

  const names: ISavedImage = {
    main: `${base}-${suffix}.webp`,
    preview: `${base}-${suffix}-card.webp`,
  };

  const directory = imagesDirectory();

  await mkdir(directory, { recursive: true });

  await Promise.all([
    writeFile(path.join(directory, names.main), main),
    writeFile(path.join(directory, names.preview), preview),
  ]);

  return names;
};

export const baseNameFromFile = (fileName: string): string => path.parse(fileName).name;

export const isGeneratedImageName = (name: unknown): name is string =>
  typeof name === 'string' && GENERATED_NAME.test(name);

export const removeProjectImages = async (names: string[]): Promise<string[]> => {
  const removed = await Promise.all(names.map(async (name) => {
    try {
      await unlink(path.join(imagesDirectory(), name));

      return name;
    } catch {
      return null;
    }
  }));

  return removed.filter((name): name is string => name !== null);
};
