/**
 * Project structure, display order, stacks, sizes, and stable ids.
 * Engagements delivered by Montclair's principals before the company existed.
 * Copy lives in src/i18n/<lang>/work.json under projects and caseStudies.
 */
export type ProjectId =
  | 'hadoop-to-trino-migration'
  | 'material-sampling-data-flow'
  | 'real-time-trading-pipeline'
  | 'banking-platform-modernization'
  | 'global-vm-backup-architecture'
  | 'medical-data-warehouse'
  | 'lstm-portfolio-selection'
  | 'vr-racing-motion-seat';

export interface Project {
  id: ProjectId;
  stack: string[];
  size?: 'wide' | 'half';
  /** True for projects cross-linked with the /quant/ page. */
  relatedQuant?: true;
}

export const projects: Project[] = [
  {
    id: 'hadoop-to-trino-migration',
    stack: ['Trino', 'S3', 'OpenShift', 'Jupyter'],
    size: 'wide',
  },
  {
    id: 'material-sampling-data-flow',
    stack: ['Microservices', 'Integration', 'Audit storage'],
    size: 'half',
  },
  {
    id: 'real-time-trading-pipeline',
    stack: ['Kafka', 'RabbitMQ', 'TensorFlow', 'Kubernetes'],
    size: 'half',
    relatedQuant: true,
  },
  {
    id: 'banking-platform-modernization',
    stack: ['GitLab CI', 'Spring Boot', 'Istio', 'Vault'],
    size: 'wide',
  },
  {
    id: 'global-vm-backup-architecture',
    stack: ['AWS', 'Google Cloud', 'Azure', 'Deduplication'],
  },
  {
    id: 'medical-data-warehouse',
    stack: ['Kubernetes', 'Prefect', 'MinIO', 'PostgreSQL'],
  },
  {
    id: 'lstm-portfolio-selection',
    stack: ['LSTM', 'Python', 'GPU', 'Kubernetes'],
    relatedQuant: true,
  },
  {
    id: 'vr-racing-motion-seat',
    stack: ['Unity', 'VR', 'Motion hardware'],
  },
];

export const quantProjectIds: ProjectId[] = projects
  .filter((project) => project.relatedQuant)
  .map((project) => project.id);
