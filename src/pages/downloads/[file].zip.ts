import type { APIRoute, GetStaticPaths } from 'astro';
import { allZips, buildPresetZip } from '../../data/downloads';

export const getStaticPaths: GetStaticPaths = () => allZips().map((z) => ({ params: { file: z.file }, props: z }));

export const GET: APIRoute = ({ props }) => {
  const { preset, lang, kind } = props as ReturnType<typeof allZips>[number];
  return new Response(new Blob([buildPresetZip(preset, lang, kind) as BlobPart]), { headers: { 'content-type': 'application/zip' } });
};
