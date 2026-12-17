/**
 * feed.xml.ts — feed RSS 2.0 dos posts publicados (rota /feed.xml e /feed).
 * Serve ao IFTTT: cada artigo novo vai sozinho para a fan page do Facebook.
 * Só entram posts que já estão no ar (estaNoAr) e os 10 mais recentes.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { estaNoAr } from '../utils/agendamento';
import { readSiteSettings } from '../utils/read-site-settings';
import { getPostUrl, type BlogPermalinkStructure, type BlogUrlPrefix } from '../utils/blog-permalink';

const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const mime = (u: string) =>
    /\.png(\?|$)/i.test(u) ? 'image/png' : /\.webp(\?|$)/i.test(u) ? 'image/webp' : /\.gif(\?|$)/i.test(u) ? 'image/gif' : 'image/jpeg';

export const GET: APIRoute = async () => {
    const settings = await readSiteSettings();
    const base = ((settings.canonicalUrl as string)?.trim() || 'https://melhorfornooven.com.br').replace(/\/$/, '');
    const structure = (settings.blogPermalinkStructure as BlogPermalinkStructure) || 'postname';
    const prefix = (settings.blogUrlPrefix as BlogUrlPrefix) || 'blog';

    const posts = (await getCollection('posts'))
        .filter(estaNoAr)
        .sort((a, b) => String(b.data.publishedDate || '').localeCompare(String(a.data.publishedDate || '')))
        .slice(0, 10);

    const items = posts.map((post) => {
        const path = getPostUrl({ ...post, data: { ...post.data, slug: post.data.slug || post.id } }, structure, prefix);
        const link = base + '/' + path.replace(/^\//, '');
        const d = post.data.publishedDate ? new Date(post.data.publishedDate + 'T12:00:00-03:00') : new Date();
        const desc = post.data.metaDescription || post.data.description || '';
        const img = post.data.thumbnail || post.data.metaImage;
        const imgUrl = img ? (img.startsWith('http') ? img : base + img) : '';
        return `    <item>
      <title>${esc(post.data.title)}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="true">${esc(link)}</guid>
      <pubDate>${d.toUTCString()}</pubDate>
      <description>${esc(desc)}</description>${imgUrl ? `
      <enclosure url="${esc(imgUrl)}" type="${mime(imgUrl)}" length="0" />` : ''}
    </item>`;
    });

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Melhor Forno Oven</title>
    <link>${esc(base)}/</link>
    <description>Guias e reviews de air fryer oven, por Isabela Dantas.</description>
    <language>pt-BR</language>
${items.join('\n')}
  </channel>
</rss>
`;
    return new Response(xml, {
        status: 200,
        headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=900' },
    });
};
