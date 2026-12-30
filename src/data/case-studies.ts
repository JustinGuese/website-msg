/**
 * Long-form pages for /work/<slug>/, keyed by the project title in work.ts.
 * Engagements by Montclair's principals before the company existed. No client,
 * people or place names, no detail that identifies a client, and never returns,
 * alpha or Sharpe for trading work. Only write what happened.
 */
export interface CaseStudy {
  slug: string;
  title: string;
  description: string;
  summary: string;
  situation: string[];
  constraints: string[];
  design: { heading: string; text: string }[];
  outcome: string[];
}

export const caseStudies: Record<string, CaseStudy> = {
  'Hadoop replaced by an open-source warehouse': {
    slug: 'hadoop-to-trino-migration',
    title: 'Hadoop to Trino Migration in Banking | Case Study',
    description:
      'How a Hadoop platform at a banking IT provider was replaced by Trino on S3-compatible storage and OpenShift, with open-source tools and no public cloud.',
    summary:
      'An IT provider serving a network of banks moved its analytics from Hadoop to an open-source warehouse that it runs itself.',
    situation: [
      'The Hadoop platform was getting more expensive to run and held the analytics teams back. Working with large datasets meant writing PySpark and dealing with cluster configuration.',
      'The provider wanted a warehouse that cost less, scaled with demand and was easier to use.',
    ],
    constraints: [
      'Banking regulation applied to every part of the platform.',
      'No public cloud components.',
      'Open-source tools only.',
    ],
    design: [
      {
        heading: 'Query engine and storage kept apart',
        text: 'Trino runs the SQL and S3-compatible object storage holds the data, so each can grow without the other. Both sit in autoscaling clusters.',
      },
      {
        heading: 'Everything on OpenShift',
        text: 'Ingestion, processing and querying run as microservices on the container platform, with data security and compliance controls designed in from the start.',
      },
      {
        heading: 'Notebooks ready on day one',
        text: 'Analysts got preconfigured Jupyter environments and dashboards, so they could load and explore large datasets without setting anything up.',
      },
      {
        heading: 'Migration and handover',
        text: 'Data was moved off Hadoop with integrity and compliance checks, followed by training and support for the teams switching over.',
      },
    ],
    outcome: [
      'The Hadoop platform was replaced by a cheaper open-source stack.',
      'Large datasets became faster to work with and easier to scale.',
      'Analysts no longer needed PySpark for their daily work.',
    ],
  },
  'Data flow for material sampling': {
    slug: 'material-sampling-data-flow',
    title: 'Material Sampling Data Integration | Case Study',
    description:
      'Solution architecture that connected a SaaS platform to a global automaker’s internal systems, with audit-proof storage of material sampling results.',
    summary:
      'A global automaker added a SaaS platform to its material sampling process, and it had to work with the systems already in place.',
    situation: [
      'Material sampling is an approval step for parts and materials from suppliers, so the time it takes affects how quickly a new model reaches the market.',
      'New software was meant to shorten the process. It needed data from several internal systems, each built on a different technology.',
    ],
    constraints: [
      'The automaker’s own software requirements.',
      'Automotive industry standards for quality records.',
      'Sampling results had to be stored so that they survive an audit.',
      'A high volume of processes from suppliers around the world.',
    ],
    design: [
      {
        heading: 'Microservices between old and new',
        text: 'Small services collect data from the internal systems and pass it securely to the platform, so each connection can change on its own.',
      },
      {
        heading: 'Compliance along the whole path',
        text: 'Transfer and storage were both designed to meet the automaker’s security and compliance rules.',
      },
      {
        heading: 'A separate record of results',
        text: 'Final results go to audit-proof storage, where they can be shown later exactly as they were approved.',
      },
    ],
    outcome: [
      'The system handles 30,000 sampling processes with suppliers worldwide.',
      'Sampling takes less time than before.',
      'Far fewer errors come from manual steps.',
    ],
  },
  'Real-time prediction and execution': {
    slug: 'real-time-trading-pipeline',
    title: 'Real-Time Trading Data Pipeline | Case Study',
    description:
      'Live market data through Kafka and RabbitMQ into TensorFlow models in under 100 ms, with a backtesting harness that replays the production pipeline.',
    summary:
      'A US trading firm needed one system to take in live market data, run its models and place orders.',
    situation: [
      'Several market feeds arrive at once, and model inference sits directly in front of order execution. A slow stage or a lost message has a cost.',
    ],
    constraints: [
      'Short and predictable latency from incoming tick to model output.',
      'No dropped messages between stages.',
      'Several strategies running at the same time.',
      'Models had to be replaceable while the system kept running.',
    ],
    design: [
      {
        heading: 'Ingestion',
        text: 'A multi-broker Kafka cluster reads tick data from the feeds in parallel. Custom connectors cover broker APIs and data vendors.',
      },
      {
        heading: 'Decoupled stages',
        text: 'RabbitMQ routes messages between normalization, feature engineering, inference and order management. More than 150 technical and microstructure indicators are computed from the live stream.',
      },
      {
        heading: 'Models',
        text: 'LSTM and transformer models, trained on several years of tick and order book data, are served on GPUs with TensorFlow Serving and can be swapped without downtime.',
      },
      {
        heading: 'Operations',
        text: 'Components run on Kubernetes. Failed messages go to dead-letter queues, and Prometheus, Grafana and PagerDuty report anything unusual.',
      },
      {
        heading: 'Backtesting',
        text: 'Historical data is replayed through the same pipeline that trades, so a test exercises the code that will run live.',
      },
    ],
    outcome: [
      'Under 100 ms from market tick to model output.',
      'Multiple strategies run concurrently on US equities.',
      'Validating a strategy went from weeks to hours.',
    ],
  },
  'Platform modernization': {
    slug: 'banking-platform-modernization',
    title: 'Jenkins to GitLab CI in Banking | Case Study',
    description:
      'Core banking DevOps over several years: Jenkins to GitLab CI, monoliths to Spring Boot services on OpenShift, and a secure tax reporting integration.',
    summary:
      'A multi-year modernization of a core banking platform: how software is built, how it is structured and how it reports to the tax authority.',
    situation: [
      'Releases ran on a large Jenkins installation with hundreds of pipelines, many shared libraries, a long list of plugins and credentials kept on the central server.',
      'Much of the application code was monolithic Java, and statutory reports had to reach a national tax authority on fixed dates.',
    ],
    constraints: [
      'Regulatory review and audit trails for every change.',
      'No release freeze during the migration.',
      'Tax submissions had to stay complete and on schedule.',
    ],
    design: [
      {
        heading: 'Pipelines next to the code',
        text: 'Each pipeline moved into the repository it builds, so it is reviewed in the same merge request. Artifacts are signed, and promotion between stages needs approval from defined groups.',
      },
      {
        heading: 'Short-lived secrets',
        text: 'Jobs fetch what they need from HashiCorp Vault for the duration of the run, replacing stored credentials.',
      },
      {
        heading: 'Parallel cutover',
        text: 'Old and new pipelines ran side by side until results matched, then product areas switched one at a time.',
      },
      {
        heading: 'Services with clear boundaries',
        text: 'Monoliths became Spring Boot services that own their data and expose versioned APIs, with metrics, tracing, audit logs and health checks. Helm, Kustomize and Argo CD deploy them.',
      },
      {
        heading: 'Reporting that can be replayed',
        text: 'Submissions retry safely, malformed batches are set aside, every message carries an ID for later audit, and a reconciliation step compares what was sent with what was acknowledged.',
      },
      {
        heading: 'Layered security',
        text: 'Istio authorizes traffic between services and out of the cluster, and workloads prove their identity, so one misconfigured layer does not open the system.',
      },
    ],
    outcome: [
      'CI moved to GitLab without pausing releases.',
      'A change can be traced from source to deployment and, for reports, to the authority’s acknowledgment.',
      'Secrets come from one place and expire.',
    ],
  },
  'Worldwide VM backup architecture': {
    slug: 'global-vm-backup-architecture',
    title: 'Global VM Backup Architecture | Case Study',
    description:
      'Hybrid backup design for virtual machines at petabyte scale: deduplication on site, several cloud providers and real bandwidth limits.',
    summary:
      'A global automaker needed a way to back up virtual machines and file sharing tools spread around the world.',
    situation: [
      'The data ran to petabytes. At that size, network bandwidth and disk write speed decide what is possible, and storage price decides what is affordable.',
    ],
    constraints: [
      'Limited bandwidth between sites and cloud regions.',
      'Restores had to be reliable.',
      'No single provider as a single point of failure.',
      'Cost per petabyte mattered.',
    ],
    design: [
      {
        heading: 'Measure before choosing',
        text: 'AWS, Google Cloud and Azure were compared on bandwidth limits, write speed, redundancy and cost per petabyte.',
      },
      {
        heading: 'Deduplicate on site first',
        text: 'Deduplication servers in the data center shrink the data before any of it crosses the network.',
      },
      {
        heading: 'Spread the copies',
        text: 'Several cloud providers hold data alongside the on-premises systems, and the backup schedule spreads transfers to avoid bottlenecks.',
      },
      {
        heading: 'Prove the restore',
        text: 'The design work included integrity and speed tests, failover tests and recovery drills.',
      },
    ],
    outcome: [
      'A hybrid design that works within the available bandwidth.',
      'Evidence that a self-hosted, deduplicated setup can cost significantly less than cloud storage alone at this volume.',
    ],
  },
  'Medical data warehouse': {
    slug: 'medical-data-warehouse',
    title: 'On-Premises Medical Data Warehouse | Case Study',
    description:
      'ETL pipeline and data warehouse on bare-metal Kubernetes for a private clinic, under strict medical privacy law, with research dashboards and a patient app.',
    summary:
      'A private clinic wanted to use its medical data for research and for personal recommendations to patients.',
    situation: [
      'The data needed to be brought together and prepared before doctors, researchers or an app could use it.',
    ],
    constraints: [
      'Strict medical privacy law.',
      'Public cloud was ruled out, so everything runs on the clinic’s own hardware.',
    ],
    design: [
      {
        heading: 'Kubernetes on bare metal',
        text: 'The cluster gives autoscaling and load balancing without sending data to an outside provider.',
      },
      {
        heading: 'Prefect for orchestration',
        text: 'Prefect schedules the ETL workflows. It was chosen over Airflow for its flexibility.',
      },
      {
        heading: 'Staged pipeline',
        text: 'MinIO holds intermediate data between steps in S3-compatible buckets, and the finished data lands in PostgreSQL.',
      },
      {
        heading: 'Two kinds of consumers',
        text: 'The same warehouse feeds recommendations in the patient app and analytical dashboards for doctors and the research department.',
      },
    ],
    outcome: [
      'A warehouse that stays on premises and meets the privacy rules.',
      'Patients receive recommendations in an app, based on their own data.',
      'Doctors and researchers have dashboards to study and improve treatment.',
    ],
  },
  'Portfolio selection models': {
    slug: 'lstm-portfolio-selection',
    title: 'LSTM Portfolio Selection Models | Case Study',
    description:
      'Data preparation, LSTM model, backtesting and GPU deployment on Kubernetes for stock selection at an investment firm in Asia.',
    summary:
      'An investment firm in Asia wanted a model that proposes portfolio weights for stocks on its national exchange, judged on risk as well as return.',
    situation: [
      'Market history is noisy, and the model had to run inside the firm’s existing infrastructure.',
    ],
    constraints: [
      'The trading rules and limits of the local market.',
      'Deployable on the firm’s own systems.',
    ],
    design: [
      {
        heading: 'Data preparation',
        text: 'Historical prices, volumes and related indicators were collected, cleaned and denoised with statistical methods.',
      },
      {
        heading: 'Model',
        text: 'An LSTM network predicts the weight of each stock, with risk-adjusted performance as the objective.',
      },
      {
        heading: 'Backtesting',
        text: 'The model was tested on historical data and tuned on what those runs showed.',
      },
      {
        heading: 'Deployment',
        text: 'The model ships as a Docker image on a Kubernetes cluster with GPUs for training and prediction.',
      },
    ],
    outcome: [
      'The firm received a deployed model to continue testing on live data.',
      'A feedback loop was set up to monitor and adjust it.',
    ],
  },
  'Electric-racing VR motion seat': {
    slug: 'vr-racing-motion-seat',
    title: 'VR Racing Motion Seat for Events | Case Study',
    description:
      'A virtual reality motion seat driven by racing telemetry, built with Unity and pneumatic hardware to tour European electric-racing events.',
    summary:
      'An automotive group wanted visitors at electric-racing events to feel what it is like to sit in the car.',
    situation: [
      'A static display would not hold a crowd. The exhibit had to move, look convincing and keep working from one city to the next.',
    ],
    constraints: [
      'Used all day by the public.',
      'Operated by event staff who are not engineers.',
      'Moved and set up again for each event.',
    ],
    design: [
      {
        heading: 'Motion hardware',
        text: 'Pneumatic actuators move the seat in time with braking, acceleration and cornering in the simulation.',
      },
      {
        heading: 'Simulation',
        text: 'A circuit built in Unity and seen through an Oculus headset, with spatial audio and camera shake.',
      },
      {
        heading: 'Real telemetry',
        text: 'Motion follows real race telemetry instead of prepared animations.',
      },
      {
        heading: 'Built for touring',
        text: 'Staff could reset it quickly, and faults could be diagnosed remotely.',
      },
    ],
    outcome: ['It ran at multiple racing events across Europe in 2018 and 2019.'],
  },
};
