/**
 * Structure for /services/<slug>/ pages, keyed by capability id.
 * Slugs stay English in every language. Copy lives in src/i18n/<lang>/services.json.
 */
import type { ServiceId } from './capabilities';
import type { ProjectId } from './work';

export interface ServicePageMeta {
  slug: string;
  /** Project ids from work.ts. */
  related: ProjectId[];
}

export const servicePages: Record<ServiceId, ServicePageMeta> = {
  'data-platforms': {
    slug: 'data-platform-consulting',
    related: ['hadoop-to-trino-migration', 'medical-data-warehouse', 'material-sampling-data-flow'],
  },
  cost: {
    slug: 'cloud-cost-optimization',
    related: ['hadoop-to-trino-migration', 'global-vm-backup-architecture'],
  },
  kubernetes: {
    slug: 'kubernetes-consulting',
    related: ['banking-platform-modernization', 'medical-data-warehouse', 'global-vm-backup-architecture'],
  },
  'private-ai': {
    slug: 'private-llm-rag-consulting',
    related: ['hadoop-to-trino-migration', 'lstm-portfolio-selection'],
  },
  agents: {
    slug: 'agentic-ai-consulting',
    related: ['real-time-trading-pipeline', 'lstm-portfolio-selection'],
  },
  saas: {
    slug: 'saas-development',
    related: ['material-sampling-data-flow', 'medical-data-warehouse'],
  },
};
