import type { APIRoute } from 'astro';
import { capabilities } from '../data/capabilities';
import { caseStudies } from '../data/case-studies';
import { servicePages } from '../data/service-pages';
import { call, site } from '../data/site';
import { projects } from '../data/work';
import { DEFAULT_LOCALE, getDictionary } from '../i18n';

export const GET: APIRoute = () => {
  const dict = getDictionary(DEFAULT_LOCALE);
  const services = capabilities
    .map((c) => {
      const meta = servicePages[c.id];
      const page = dict.services.pages[c.id];
      return `- [${page.heading}](${site.url}/services/${meta.slug}/): ${page.description}`;
    })
    .join('\n');
  const work = projects
    .map((p) => {
      const meta = caseStudies[p.id];
      const project = dict.work.projects[p.id];
      const study = dict.work.caseStudies[p.id];
      return `- [${project.title}](${site.url}/work/${meta.slug}/): ${study.description}`;
    })
    .join('\n');
  return new Response(
    `# ${site.name}\n\n> ${dict.common.meta.description}\n\n## Services\n\n${services}\n\n## Quantitative trading\n\n- [Quantitative trading systems](${site.url}/quant/): research, backtesting, execution and risk engineering.\n\n## Case studies\n\nDelivered by the principals before founding ${site.name}.\n\n${work}\n\n## Company\n\n- Legal name: ${site.legalName}\n- Contact: via ${site.url}/contact/\n- Book a free 30-minute call: ${call.url}\n`,
  );
};
