import type { APIRoute } from 'astro';
import { capabilities } from '../data/capabilities';
import { servicePages } from '../data/service-pages';
import { site } from '../data/site';

export const GET: APIRoute = () => {
  const services = capabilities
    .map((c) => {
      const page = servicePages[c.id];
      return `- [${page.heading}](${site.url}/services/${page.slug}/): ${page.description}`;
    })
    .join('\n');
  return new Response(
    `# ${site.name}\n\n> ${site.description}\n\n## Services\n\n${services}\n\n## Quantitative trading\n\n- [Quantitative trading systems](${site.url}/quant/): research, backtesting, execution and risk engineering.\n\n## Company\n\n- Legal name: ${site.legalName}\n- Contact: via ${site.url}/contact/\n`,
  );
};
