export const domains = [
  { name:'Frontend Development', icon:'PanelsTopLeft', skills:['HTML','CSS','JavaScript','React','Accessibility','Performance'], trends:['React','TypeScript','Web performance','Design systems'], ai:'AI can scaffold components and styles. Product thinking, accessibility, performance, testing and frontend architecture remain important.' },
  { name:'Backend Development', icon:'Server', skills:['Python','REST APIs','SQL','Authentication','Caching','Docker'], trends:['Python','FastAPI','Django','PostgreSQL','Redis'], ai:'AI assists with boilerplate, tests and documentation. System design, data modelling, security, reliability and debugging remain valuable.' },
  { name:'Full Stack Development', icon:'Layers', skills:['HTML','CSS','JavaScript','React','Node.js','SQL','REST APIs'], trends:['React','Node.js','PostgreSQL','Cloud deployment'], ai:'AI speeds up end-to-end scaffolding. Integration, architecture, quality, security and understanding user needs still require engineering judgement.' },
  { name:'AI & Machine Learning', icon:'BrainCircuit', skills:['Python','Statistics','Data preparation','Machine Learning','Model evaluation'], trends:['Python','Model evaluation','MLOps','Applied AI'], ai:'AI tools accelerate experimentation. Data quality, evaluation, responsible use, domain knowledge and deployment are critical.' },
  { name:'Generative AI', icon:'Sparkles', skills:['Python','LLM concepts','Prompting','Embeddings','RAG','Evaluation'], trends:['LLMs','RAG','AI agents','Evaluation','Guardrails'], ai:'Models generate content and code. Reliable workflows need evaluation, retrieval quality, privacy, orchestration and human oversight.' },
  { name:'Cybersecurity', icon:'ShieldCheck', skills:['Networking','Linux','Security fundamentals','Python','Threat analysis'], trends:['Cloud security','Identity security','Application security','Threat detection'], ai:'AI helps triage alerts and spot patterns. Threat modelling, incident response, secure design and adversarial thinking remain essential.' },
  { name:'Cloud Computing', icon:'Cloud', skills:['Linux','Networking','Cloud fundamentals','IAM','Containers'], trends:['AWS','Azure','Cloud security','Serverless'], ai:'AI can automate routine configuration. Cost control, architecture, governance, resilience and security need human judgement.' },
  { name:'DevOps', icon:'Workflow', skills:['Linux','Git','CI/CD','Docker','Kubernetes','Monitoring'], trends:['Platform engineering','Containers','Infrastructure as code','Observability'], ai:'AI assists with scripts and incident summaries. Reliable delivery, observability, automation design and production ownership matter.' },
  { name:'Data Science', icon:'ChartNoAxesCombined', skills:['Python','Statistics','SQL','Data cleaning','Visualization','ML basics'], trends:['Python','SQL','Analytics engineering','Responsible AI'], ai:'AI speeds up analysis and code generation. Problem framing, statistical reasoning, data quality and communication remain important.' },
  { name:'Database Engineering', icon:'Database', skills:['SQL','Data modelling','Indexing','Transactions','PostgreSQL','Backup'], trends:['PostgreSQL','Cloud databases','Data governance','Performance tuning'], ai:'AI can draft queries and explain plans. Data integrity, schema design, tuning, recovery and access control remain specialist work.' }
];

export const skillCatalog = {
  'Programming Languages':['C','C++','Java','Python','JavaScript','PHP','SQL'],
  'Frontend':['HTML','CSS','React','Bootstrap','Tailwind CSS'],
  'Backend':['Node.js','Express.js','Django','FastAPI','Spring Boot','REST APIs'],
  'Databases':['MySQL','PostgreSQL','MongoDB','SQLite','Oracle'],
  'AI & Data':['Machine Learning','Deep Learning','Generative AI','LangChain','AI Agents','Data Analysis'],
  'Cloud & DevOps':['AWS','Microsoft Azure','Google Cloud','Docker','Kubernetes','Git','GitHub'],
  'Cybersecurity':['Network Security','Ethical Hacking','Linux','Cryptography','Penetration Testing']
};

export const trendSkills = {
  2025:['Generative AI','Python','Cloud Computing','Cybersecurity','Data Analytics'],
  2026:['AI Agents','Generative AI','Cybersecurity','Cloud & DevOps','Data Engineering']
};

// Illustrative index for the demo only. It is not a count of vacancies or hiring rates.
export const demoMarket = [
  { year:'2024', Frontend:100, Backend:100, FullStack:100, AI:100, GenAI:100, Cybersecurity:100, Cloud:100, DevOps:100, DataScience:100, Database:100 },
  { year:'2025', Frontend:96, Backend:105, FullStack:104, AI:125, GenAI:145, Cybersecurity:112, Cloud:110, DevOps:108, DataScience:110, Database:103 },
  { year:'2026', Frontend:92, Backend:109, FullStack:108, AI:150, GenAI:175, Cybersecurity:128, Cloud:121, DevOps:119, DataScience:118, Database:108 }
];

export const domainKeys = [
  ['Frontend Development','Frontend'],['Backend Development','Backend'],['Full Stack Development','FullStack'],
  ['AI & Machine Learning','AI'],['Generative AI','GenAI'],['Cybersecurity','Cybersecurity'],
  ['Cloud Computing','Cloud'],['DevOps','DevOps'],['Data Science','DataScience'],['Database Engineering','Database']
];