import type { APIRoute, GetStaticPaths } from 'astro';
import { HTML_FILES, HTML_FILE_NAMES } from '../../data/decorate';

const ids = Object.keys(HTML_FILES) as Array<keyof typeof HTML_FILES>;

export const getStaticPaths: GetStaticPaths = () =>
  ids.map((id) => ({ params: { file: HTML_FILE_NAMES[id].replace(/\.html$/, '') }, props: { id } }));

export const GET: APIRoute = ({ props }) =>
  new Response(HTML_FILES[(props as { id: keyof typeof HTML_FILES }).id], { headers: { 'content-type': 'text/html; charset=utf-8' } });
