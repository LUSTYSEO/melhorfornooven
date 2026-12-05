/**
 * agendamento.ts — posts com publishedDate no futuro ficam fora do ar
 * (sem página, fora das listas, do sitemap e dos links de silo) até a data chegar.
 * A data é comparada no fuso de Brasília. Uma rotina diária no GitHub
 * (.github/workflows/publicar-agendados.yml) reconstrói o site no dia.
 */

/** Data de hoje em Brasília, no formato AAAA-MM-DD. */
export function hojeBR(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

/** true se o post já pode aparecer no site (sem data ou data até hoje). */
export function estaNoAr(post: { data: { publishedDate?: string | Date } }): boolean {
  const d = post.data.publishedDate;
  if (!d) return true;
  const iso = typeof d === 'string' ? d.slice(0, 10) : d.toISOString().slice(0, 10);
  return iso <= hojeBR();
}
