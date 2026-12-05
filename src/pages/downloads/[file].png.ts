import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { PALETTES, WALLPAPER_SIZES, wallpaperFileName, wallpaperSvg, type Palette, type WallpaperKind } from '../../data/decorate';

const kinds = Object.keys(WALLPAPER_SIZES) as WallpaperKind[];

export const getStaticPaths: GetStaticPaths = () =>
  PALETTES.flatMap((palette) =>
    kinds.map((kind) => ({ params: { file: wallpaperFileName(palette, kind).replace(/\.png$/, '') }, props: { palette, kind } })),
  );

export const GET: APIRoute = async ({ props }) => {
  const { palette, kind } = props as { palette: Palette; kind: WallpaperKind };
  const { w, h } = WALLPAPER_SIZES[kind];
  const png = await sharp(Buffer.from(wallpaperSvg(palette, w, h))).png({ compressionLevel: 9 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } });
};
