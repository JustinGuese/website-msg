/**
 * Engagements delivered by Montclair's principals before the company existed.
 * The section heading says so; keep it that way when editing.
 * Client and people names are left out on purpose.
 */
export interface Project {
  client: string;
  sector: string;
  title: string;
  body: string;
  stack: string[];
  figure?: { value: string; label: string };
  size?: 'wide' | 'half';
}

export const projects: Project[] = [
  {
    client: 'IT provider to a banking network',
    sector: 'Banking data',
    title: 'Hadoop replaced by an open-source warehouse',
    body: 'Trino on S3-compatible storage with autoscaling on OpenShift, built under banking regulation with no public cloud. Analysts got ready-made notebook environments in place of PySpark.',
    stack: ['Trino', 'S3', 'OpenShift', 'Jupyter'],
    figure: { value: '120+', label: 'cooperative banks served by that provider' },
    size: 'wide',
  },
  {
    client: 'Global automaker',
    sector: 'Manufacturing',
    title: 'Data flow for material sampling',
    body: 'Solution architecture connecting a SaaS platform to in-house systems through microservices, with audit-proof storage that meets industry requirements.',
    stack: ['Microservices', 'Integration', 'Audit storage'],
    figure: { value: '30,000', label: 'sampling processes handled, suppliers worldwide' },
    size: 'half',
  },
  {
    client: 'US trading firm',
    sector: 'Quantitative finance',
    title: 'Real-time prediction and execution',
    body: 'Live market feeds through Kafka and RabbitMQ into TensorFlow models, with a backtesting harness that replays the identical pipeline.',
    stack: ['Kafka', 'RabbitMQ', 'TensorFlow', 'Kubernetes'],
    figure: { value: '<100 ms', label: 'from market tick to model output' },
    size: 'half',
  },
  {
    client: 'Core banking platform',
    sector: 'Banking DevOps',
    title: 'Platform modernization',
    body: 'Jenkins to GitLab CI, monoliths to Spring Boot services on OpenShift, and a secure integration layer to a national tax authority.',
    stack: ['GitLab CI', 'Spring Boot', 'Istio', 'Vault'],
    size: 'wide',
  },
  {
    client: 'Global automaker',
    sector: 'Infrastructure',
    title: 'Worldwide VM backup architecture',
    body: 'Hybrid design combining on-premises deduplication with several cloud storage providers, planned around real bandwidth limits.',
    stack: ['AWS', 'Google Cloud', 'Azure', 'Deduplication'],
  },
  {
    client: 'Private medical clinic',
    sector: 'Healthcare',
    title: 'Medical data warehouse',
    body: 'On-premises ETL and warehouse on bare-metal Kubernetes under strict medical privacy law, feeding research dashboards and a patient app.',
    stack: ['Kubernetes', 'Prefect', 'MinIO', 'PostgreSQL'],
  },
  {
    client: 'Investment firm in Asia',
    sector: 'Asset management',
    title: 'Portfolio selection models',
    body: 'LSTM models for risk-adjusted stock selection on a national exchange, trained and served on a GPU cluster.',
    stack: ['LSTM', 'Python', 'GPU', 'Kubernetes'],
  },
  {
    client: 'Automotive group',
    sector: 'Immersive tech',
    title: 'Electric-racing VR motion seat',
    body: 'A telemetry-driven racing simulator with motion hardware, built to survive daily use by event staff on a touring schedule.',
    stack: ['Unity', 'VR', 'Motion hardware'],
  },
];
