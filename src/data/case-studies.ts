/**
 * Structure for /work/<slug>/ pages, keyed by the project id in work.ts.
 * Slugs stay English in every language. Copy lives in src/i18n/<lang>/work.json.
 */
import type { ProjectId } from './work';

export interface CaseStudyMeta {
  slug: string;
}

export const caseStudies: Record<ProjectId, CaseStudyMeta> = {
  'hadoop-to-trino-migration': { slug: 'hadoop-to-trino-migration' },
  'material-sampling-data-flow': { slug: 'material-sampling-data-flow' },
  'real-time-trading-pipeline': { slug: 'real-time-trading-pipeline' },
  'banking-platform-modernization': { slug: 'banking-platform-modernization' },
  'global-vm-backup-architecture': { slug: 'global-vm-backup-architecture' },
  'medical-data-warehouse': { slug: 'medical-data-warehouse' },
  'lstm-portfolio-selection': { slug: 'lstm-portfolio-selection' },
  'vr-racing-motion-seat': { slug: 'vr-racing-motion-seat' },
};
