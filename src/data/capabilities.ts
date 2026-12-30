export type ServiceId = 'data-platforms' | 'cost' | 'kubernetes' | 'private-ai' | 'agents' | 'saas';
export type CapabilityId = ServiceId | 'quant-trading';

export interface Capability<TId extends CapabilityId = CapabilityId> {
  id: TId;
  /** Index into the 3D scene states (see scripts/scene/states.ts). */
  state: number;
  stack: string[];
  /** False for services shown in their own homepage section. */
  inScroll?: boolean;
}

export const capabilities: Capability<ServiceId>[] = [
  {
    id: 'data-platforms',
    state: 1,
    stack: ['Trino', 'Iceberg', 'Snowflake', 'PostgreSQL', 'Airflow', 'Prefect'],
  },
  {
    id: 'cost',
    state: 2,
    stack: ['Autoscaling', 'Storage tiering', 'Open-source engines', 'Bare metal'],
  },
  {
    id: 'kubernetes',
    state: 3,
    stack: ['EKS', 'AKS', 'GKE', 'OpenShift', 'ArgoCD', 'Istio', 'Vault', 'Terraform'],
  },
  {
    id: 'private-ai',
    state: 4,
    stack: ['Llama', 'Mistral', 'pgvector', 'ChromaDB', 'Kubernetes GPUs'],
  },
  {
    id: 'agents',
    state: 5,
    stack: ['LangGraph', 'LangChain', 'TensorFlow', 'Kafka', 'RabbitMQ'],
  },
  {
    id: 'saas',
    state: 8,
    inScroll: false,
    stack: ['TypeScript', 'Python', 'FastAPI', 'Flutter', 'PostgreSQL', 'Stripe', 'Kubernetes'],
  },
];

/** Shown in its own section and on /quant/, not listed as a service. */
export const quant: Capability<'quant-trading'> = {
  id: 'quant-trading',
  state: 9,
  stack: ['Python', 'TensorFlow', 'Kafka', 'RabbitMQ', 'Kubernetes', 'GPU'],
};

export const stackRing = [
  'Trino',
  'Iceberg',
  'Snowflake',
  'PostgreSQL',
  'Kafka',
  'Airflow',
  'Kubernetes',
  'OpenShift',
  'ArgoCD',
  'Istio',
  'Vault',
  'Terraform',
  'LangGraph',
  'TensorFlow',
];
