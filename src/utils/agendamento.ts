/**
 * agendamento.ts — posts com publishedDate no futuro ficam fora do ar
 * (sem página, fora das listas, do sitemap e dos links de silo) até a data chegar.
 * A data é comparada no fuso de Brasília. Uma rotina diária no GitHub
 * (.github/workflows/publicar-agendados.yml) reconstrói o site no dia.
 */

/**
 * Momento do build, injetado pelo astro.config.mjs. Os posts são páginas estáticas,
 * mas a home e o sitemap são gerados a cada visita. Se eles usassem a hora da visita,
 * linkariam o post do dia antes de a página existir (404). Com a data do build,
 * tudo vira junto, quando o site é reconstruído.
 */
declare const __BUILD_TIME__: number;

/** Data do build no fuso de Brasília, no formato AAAA-MM-DD. */
export function hojeBR(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date(__BUILD_TIME__));
}

/** true se o post já pode aparecer no site (sem data ou data até hoje). */
export function estaNoAr(post: { data: { publishedDate?: string | Date } }): boolean {
  const d = post.data.publishedDate;
  if (!d) return true;
  const iso = typeof d === 'string' ? d.slice(0, 10) : d.toISOString().slice(0, 10);
  return iso <= hojeBR();
}
