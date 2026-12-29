export interface Capability {
  id: string;
  /** Index into the 3D scene states (see scripts/scene/states.ts). */
  state: number;
  name: string;
  headline: string;
  body: string;
  delivers: string[];
  stack: string[];
  /** False for services shown in their own homepage section. */
  inScroll?: boolean;
}

export const capabilities: Capability[] = [
  {
    id: 'data-platforms',
    state: 1,
    name: 'Data platforms',
    headline: 'One warehouse your analysts can actually query.',
    body: 'Lakehouses on object storage, or the warehouse you already pay for, tuned properly. We stay vendor-neutral and keep lineage intact from source to report.',
    delivers: [
      'Warehouse design and migration with parallel-run checks',
      'Batch and streaming pipelines',
      'Governed models with audit trails',
    ],
    stack: ['Trino', 'Iceberg', 'Snowflake', 'PostgreSQL', 'Airflow', 'Prefect'],
  },
  {
    id: 'cost',
    state: 2,
    name: 'Cost reduction',
    headline: 'A smaller bill for the same answers.',
    body: 'We read the bill line by line and remove what you do not need: managed-service markup, idle compute, cross-zone traffic and aging Hadoop estates.',
    delivers: [
      'Written audit of where the money goes',
      'What to cut now and what to migrate later',
      'Honest advice when a rebuild is not worth it',
    ],
    stack: ['Autoscaling', 'Storage tiering', 'Open-source engines', 'Bare metal'],
  },
  {
    id: 'kubernetes',
    state: 3,
    name: 'Kubernetes and DevOps',
    headline: 'Infrastructure that is boring on purpose.',
    body: 'Clusters that ship fast, are hard to misconfigure and are simple to audit, in any major cloud or on your own hardware.',
    delivers: [
      'Cluster architecture and hardening',
      'GitOps and CI/CD with promotion gates',
      'Secrets, service mesh and least-privilege access',
    ],
    stack: ['EKS', 'AKS', 'GKE', 'OpenShift', 'ArgoCD', 'Istio', 'Vault', 'Terraform'],
  },
  {
    id: 'private-ai',
    state: 4,
    name: 'Private LLM and RAG',
    headline: 'AI that never leaves your perimeter.',
    body: 'Open-weight models and retrieval running in your own VPC or cluster. Prompts, documents and embeddings stay inside your network.',
    delivers: [
      'Model serving on GPU nodes you control',
      'Retrieval with document-level permissions',
      'Answers that cite their sources, with query logs',
    ],
    stack: ['Llama', 'Mistral', 'pgvector', 'ChromaDB', 'Kubernetes GPUs'],
  },
  {
    id: 'agents',
    state: 5,
    name: 'Agentic AI and ML',
    headline: 'Agents and models that do the work.',
    body: 'Multi-step agent workflows, time-series forecasting and real-time inference, engineered like any other production system.',
    delivers: [
      'Multi-agent workflows with human checkpoints',
      'Forecasting and prediction pipelines',
      'Monitoring, evaluation and model rollout',
    ],
    stack: ['LangGraph', 'LangChain', 'TensorFlow', 'Kafka', 'RabbitMQ'],
  },
  {
    id: 'saas',
    state: 8,
    inScroll: false,
    name: 'SaaS development',
    headline: 'Bring the idea. We ship the product.',
    body: 'We design, build and run software as a service, from the first screen to billing and operations. Start from nothing or from a half-built product.',
    delivers: [
      'Web and mobile apps',
      'Accounts, single sign-on and payments',
      'AI features on hosted or self-hosted models',
      'Deployment, monitoring and handover',
    ],
    stack: ['TypeScript', 'Python', 'FastAPI', 'Flutter', 'PostgreSQL', 'Stripe', 'Kubernetes'],
  },
];

/** Shown in its own section and on /quant/, not listed as a service. */
export const quant: Capability = {
  id: 'quant-trading',
  state: 9,
  name: 'Quantitative trading',
  headline: 'Quant traders who write their own infrastructure.',
  body: 'We research systematic strategies and build the machinery around them: market data, backtests, execution and risk.',
  delivers: [
    'Backtests that replay the same code that trades live',
    'Real-time market data and execution pipelines',
    'Forecasting models, from LSTMs to time-series foundation models',
    'Risk limits, monitoring and a kill switch',
  ],
  stack: ['Python', 'TensorFlow', 'Kafka', 'RabbitMQ', 'Kubernetes', 'GPU'],
};

export const stackRing = [
  'Trino', 'Iceberg', 'Snowflake', 'PostgreSQL', 'Kafka', 'Airflow', 'Kubernetes', 'OpenShift',
  'ArgoCD', 'Istio', 'Vault', 'Terraform', 'LangGraph', 'TensorFlow',
];
