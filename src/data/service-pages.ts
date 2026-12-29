/** Long-form copy for /services/<slug>/, keyed by the capability id. */
export interface ServicePage {
  slug: string;
  title: string;
  description: string;
  heading: string;
  signs: string[];
  approach: string[];
  faq: { q: string; a: string }[];
  /** Project titles from work.ts. */
  related: string[];
}

export const servicePages: Record<string, ServicePage> = {
  'data-platforms': {
    slug: 'data-platform-consulting',
    title: 'Data Platform & Warehouse Consulting | Montclair Systems',
    description:
      'Vendor-neutral data warehouse and lakehouse consulting: Trino, Iceberg, Snowflake and PostgreSQL design, migration and pipelines with audit lineage.',
    heading: 'Data platform and warehouse consulting',
    signs: [
      'Two teams pull the same number and get different answers.',
      'Your warehouse or Hadoop cluster costs more every quarter.',
      'A migration has been planned for a year and nobody wants to own it.',
    ],
    approach: [
      'We start from the reports and models people depend on and trace them back to their sources. That shows what has to move, what can be retired and where numbers diverge.',
      'Migrations run in phases. Old and new systems work side by side, row-level and aggregate checks compare them, and consumers switch over one group at a time.',
    ],
    faq: [
      {
        q: 'Are you tied to one warehouse vendor?',
        a: 'No. We choose between Snowflake, PostgreSQL, an open Trino and Iceberg lakehouse or another engine based on your workload, budget and compliance rules.',
      },
      {
        q: 'How do you avoid downtime during a migration?',
        a: 'With parallel runs and reconciliation checks before each cutover, so the old path stays available until the new one matches.',
      },
      {
        q: 'Can it run in our own cloud account?',
        a: 'Yes. We build inside your AWS, Azure or Google Cloud account, or on your own hardware.',
      },
    ],
    related: ['Hadoop replaced by an open-source warehouse', 'Medical data warehouse', 'Data flow for material sampling'],
  },
  cost: {
    slug: 'cloud-cost-optimization',
    title: 'Cloud & Data Platform Cost Reduction | Montclair Systems',
    description:
      'Cloud cost optimization for data workloads: find managed-service markup, idle compute, egress waste and aging Hadoop, then remove it without losing capability.',
    heading: 'Cloud and data platform cost reduction',
    signs: [
      'The cloud bill grows faster than the business does.',
      'Nobody can say which team or pipeline causes which part of it.',
      'You pay managed-service prices for work that runs on a schedule.',
    ],
    approach: [
      'We map spend to workloads first. Then we separate what can be cut this month, such as idle compute, oversized nodes and storage kept in the wrong tier, from what needs a migration.',
      'We do not promise a percentage before we have seen your bills. If a rebuild would cost more than it saves, we tell you.',
    ],
    faq: [
      {
        q: 'Do we have to leave our cloud provider?',
        a: 'Usually not. Much of the saving is available inside your current account. Bare metal is one option for steady, predictable workloads.',
      },
      {
        q: 'Will a cheaper setup be slower or less compliant?',
        a: 'It should not be. Access control, encryption and audit logs are part of the design, and we check performance against your current queries.',
      },
      {
        q: 'What do we get from the audit?',
        a: 'A written assessment of where the money goes, what to change and in which order, whether or not you hire us to do it.',
      },
    ],
    related: ['Hadoop replaced by an open-source warehouse', 'Worldwide VM backup architecture'],
  },
  kubernetes: {
    slug: 'kubernetes-consulting',
    title: 'Kubernetes & DevOps Consulting | Montclair Systems',
    description:
      'Production Kubernetes consulting for EKS, AKS, GKE, OpenShift and bare metal: GitOps, CI/CD, service mesh, secrets management and hardening.',
    heading: 'Kubernetes and DevOps consulting',
    signs: [
      'Releases depend on one person who knows the right steps.',
      'Jenkins has grown into something nobody wants to touch.',
      'An audit asks who deployed what, and the answer takes days.',
    ],
    approach: [
      'Every build, gate and deployment becomes reviewable code in your repository. Secrets are issued per job and expire.',
      'We cut over one product area at a time, with old and new pipelines running in parallel, so there is no release freeze.',
    ],
    faq: [
      {
        q: 'Which distributions do you support?',
        a: 'Amazon EKS, Azure AKS, Google GKE, Red Hat OpenShift and Kubernetes on bare metal.',
      },
      {
        q: 'Do you run data platforms on Kubernetes?',
        a: 'Yes, including Trino, Kafka, workflow orchestrators and object storage.',
      },
      {
        q: 'Can you migrate us from Jenkins?',
        a: 'Yes, to GitLab CI or a GitOps workflow with ArgoCD, in stages.',
      },
    ],
    related: ['Platform modernization', 'Medical data warehouse', 'Worldwide VM backup architecture'],
  },
  'private-ai': {
    slug: 'private-llm-rag-consulting',
    title: 'Private LLM & RAG Deployment Consulting | Montclair Systems',
    description:
      'Run open-weight LLMs and retrieval-augmented generation inside your own VPC or cluster, with document-level permissions and cited answers.',
    heading: 'Private LLM and RAG deployment',
    signs: [
      'Legal or security will not allow documents to go to an outside model API.',
      'A chatbot demo works, but nobody can say who may see which answer.',
      'API usage costs are rising and hard to predict.',
    ],
    approach: [
      'We agree on the data boundary first, then size the models and GPUs to it. Permissions are applied before any text reaches the model.',
      'Answers point back to the page they came from, and prompts and retrieval are logged so that you can review them later.',
    ],
    faq: [
      {
        q: 'Where do the models run?',
        a: 'In your cloud account or on your own cluster. Prompts, document chunks and embeddings stay inside your network.',
      },
      {
        q: 'Which models do you use?',
        a: 'Open-weight models such as Llama and Mistral, chosen by testing them on your own questions.',
      },
      {
        q: 'How do you stop users from seeing documents they should not?',
        a: 'Access lists are enforced at query time, per document and per chunk, using your identity provider.',
      },
    ],
    related: ['Hadoop replaced by an open-source warehouse', 'Portfolio selection models'],
  },
  agents: {
    slug: 'agentic-ai-consulting',
    title: 'Agentic AI & Machine Learning Consulting | Montclair Systems',
    description:
      'Production multi-agent workflows, time-series forecasting and real-time machine learning inference, with monitoring and human checkpoints.',
    heading: 'Agentic AI and machine learning consulting',
    signs: [
      'People copy data between systems to finish a routine task.',
      'A model works in a notebook and nowhere else.',
      'A forecast drives real decisions and nobody watches its accuracy.',
    ],
    approach: [
      'We pick one workflow with a clear result and automate it end to end, with a person approving the steps that carry risk.',
      'Models ship like other software: versioned, tested, monitored and easy to roll back.',
    ],
    faq: [
      {
        q: 'Do you only build chat interfaces?',
        a: 'No. We also build forecasting pipelines, real-time inference and agents that act in your systems.',
      },
      {
        q: 'How do you keep agents under control?',
        a: 'With narrow permissions, logged actions and human approval for anything that is hard to undo.',
      },
      {
        q: 'Can agents run on our own models?',
        a: 'Yes. They can use self-hosted open-weight models when data must not leave your environment.',
      },
    ],
    related: ['Real-time prediction and execution', 'Portfolio selection models'],
  },
  saas: {
    slug: 'saas-development',
    title: 'SaaS Development Services | Montclair Systems',
    description:
      'We build software as a service products: web and mobile apps, sign-on, payments, AI features and production operations, by people who run their own products.',
    heading: 'SaaS product development',
    signs: [
      'You have a clear idea and nobody to build it.',
      'A prototype works on a laptop and needs to become a product.',
      'Your product is live, but releases are slow and outages are yours to find.',
    ],
    approach: [
      'We agree on the smallest version a paying customer would use, then build that with sign-on, billing and monitoring in place from the start.',
      'You get the code, the infrastructure definitions and the documentation. We can run it with you or hand it over.',
    ],
    faq: [
      {
        q: 'Do you build mobile apps too?',
        a: 'Yes. We build web applications and cross-platform mobile apps that share one backend.',
      },
      {
        q: 'Who owns the code?',
        a: 'That is set out in the contract. Our default is that the code written for your product is yours.',
      },
      {
        q: 'Can you take over an existing product?',
        a: 'Yes. We start with a short audit of the code and infrastructure and tell you what to keep.',
      },
    ],
    related: ['Data flow for material sampling', 'Medical data warehouse'],
  },
};
