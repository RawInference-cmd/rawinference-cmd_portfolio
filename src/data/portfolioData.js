export const profile = {
  name: 'Rana Sen',
  brand: 'rawinference-cmd',
  brandPrompt: '~/rawinference-cmd',
  handle: 'rawinference-cmd',
  legacyHandle: 'vfxrana',
  role: 'Full-Stack & AI Agentic Developer',
  location: 'West Bengal, India',
  availability: 'Open to Full-Stack & AI Agentic Opportunities',
  summary:
    'Full-Stack & AI Agentic Developer with 3+ years of hands-on experience building resilient web platforms, Go cloud APIs, and multi-agent LLM automation workflows. Backed by 38+ verified Google Cloud Gold League badges and systems foundations across Linux, Docker, and Kubernetes.',
  tagline:
    'Building scalable full-stack platforms, cloud-native APIs, and multi-agent AI automation systems that ship reliably.',
  bio: [
    'I am Rana Sen (rawinference-cmd, formerly vfxrana), a Full-Stack & AI Agentic Developer based in West Bengal, India. I focus on turning complex workflows into clean, resilient software across modern web interfaces, high-throughput backend services, and cloud infrastructure.',
    'My work spans React, Tailwind CSS, Vite, PHP/Laravel, Node.js, Go, and Python, backed by relational and NoSQL data stores including MySQL and MongoDB. I pair core software engineering with practical cloud mastery earned across 38+ Google Cloud skill badges.',
    'More recently, I have been focused on agentic AI engineering—designing multi-agent pipelines, tool-calling automations, and LLM-powered developer workflows using Gemini API and LangChain.',
  ],
  email: '231649321+RawInference-cmd@users.noreply.github.com',
  github: 'https://github.com/RawInference-cmd',
  website: '#summary',
}

export const navLinks = [
  { id: 'summary', label: 'Summary', href: '#summary', num: '00' },
  { id: 'experience', label: 'Experience', href: '#experience', num: '01' },
  { id: 'projects', label: 'Projects', href: '#projects', num: '02' },
  { id: 'certificates', label: 'Certificates', href: '#certificates', num: '03' },
  { id: 'contact', label: 'Contact', href: '#contact', num: '04' },
]

export const experience = [
  {
    id: 'rawinference-cmd-lab',
    role: 'Full-Stack & AI Agentic Developer',
    organization: 'Independent / RawInference-cmd Lab',
    period: '2023 – Present',
    location: 'West Bengal, India',
    type: 'Full-time / Freelance',
    summary:
      'Architecting full-stack SaaS web applications, multi-agent AI automation workflows, and containerized cloud microservices.',
    highlights: [
      'Built Prokolpo Sathi, a full-stack collaboration and service tracking SaaS platform using PHP, Laravel, MySQL, and Tailwind CSS.',
      'Engineered multi-agent AI orchestration pipelines in Python with Gemini API and LangChain featuring schema-validated tool execution.',
      'Developed containerized Go REST APIs backed by Cloud Firestore for low-latency deployment on Google Cloud.',
    ],
    techStack: ['React', 'Python', 'Gemini API', 'LangChain', 'Go', 'Laravel', 'Docker'],
  },
  {
    id: 'cloud-systems-track',
    role: 'Cloud & Systems Engineering Track',
    organization: 'Google Cloud & Linux Foundation',
    period: '2022 – 2024',
    location: 'Remote',
    type: 'Verified Credentials',
    summary:
      'Completed intensive, hands-on engineering labs covering cloud-native infrastructure, generative AI prompt design, and Linux administration.',
    highlights: [
      'Earned 38+ Google Cloud Gold League skill badges across Cloud Run, BigQuery, Firestore, IAM, and GKE.',
      'Certified in Prompt Design in Vertex AI and completed the Kaggle & Google Intensive AI Agents Course.',
      'Completed Linux Foundation LFS101 and ISRO IIRS applied AI/ML for geodata analysis training.',
    ],
    techStack: ['Google Cloud', 'Vertex AI', 'Linux', 'Kubernetes', 'Docker', 'IAM'],
  },
  {
    id: 'independent-web-builds',
    role: 'Web Application Developer',
    organization: 'Independent Projects & Open Builds',
    period: '2022 – 2023',
    location: 'West Bengal, India',
    type: 'Engineering Builds',
    summary:
      'Designed and delivered responsive web applications, RESTful backends, and structured relational and document databases.',
    highlights: [
      'Built full-stack CRUD platforms and admin dashboards using React, Tailwind CSS, PHP/Laravel, and Node.js.',
      'Modeled normalized MySQL schemas and flexible MongoDB collections with clean REST API contracts.',
      'Established disciplined Git version control, Vite bundling, and reusable UI component patterns.',
    ],
    techStack: ['React', 'Tailwind CSS', 'PHP', 'Laravel', 'Node.js', 'MySQL', 'MongoDB'],
  },
]

export const languages = [
  { name: 'English', level: 'Professional' },
  { name: 'Bengali', level: 'Native' },
  { name: 'Hindi', level: 'Fluent' },
]

export const stats = [
  {
    id: 'experience',
    value: '3+',
    label: 'Years Experience',
    detail: 'Shipping web, cloud, and automation software',
  },
  {
    id: 'badges',
    value: '38+',
    label: 'Cloud Badges',
    detail: 'Google Cloud Gold League verified milestone',
  },
  {
    id: 'builder',
    value: 'Full-Stack',
    label: '& AI Builder',
    detail: 'From responsive React UIs to multi-agent pipelines',
  },
]

export const socialLinks = [
  {
    id: 'github',
    label: 'GitHub',
    handle: '@rawinference-cmd',
    url: 'https://github.com/RawInference-cmd',
    iconKey: 'github',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'in/vfxrana',
    url: 'https://www.linkedin.com',
    iconKey: 'linkedin',
  },
  {
    id: 'twitter',
    label: 'X / Twitter',
    handle: '@rawinference-cmd',
    url: 'https://x.com',
    iconKey: 'twitter',
  },
  {
    id: 'email',
    label: 'Email',
    handle: '231649321+RawInference-cmd@users.noreply.github.com',
    url: 'mailto:231649321+RawInference-cmd@users.noreply.github.com',
    iconKey: 'mail',
  },
]

export const skillCategories = [
  {
    id: 'frontend',
    title: 'Frontend',
    description:
      'Responsive, accessible interfaces built with modern component systems, utility-first styling, and fast Vite tooling.',
    accentGradient: 'from-[#06B6D4] to-[#3B82F6]',
    skills: [
      { name: 'React', iconKey: 'react', level: 'Advanced' },
      { name: 'Tailwind CSS', iconKey: 'tailwind', level: 'Advanced' },
      { name: 'Vite', iconKey: 'vite', level: 'Advanced' },
      { name: 'JavaScript', iconKey: 'javascript', level: 'Advanced' },
    ],
  },
  {
    id: 'backend-db',
    title: 'Backend & DB',
    description:
      'Structured REST APIs, MVC platforms, concurrent Go microservices, and reliable relational and document databases.',
    accentGradient: 'from-[#3B82F6] to-[#6366F1]',
    skills: [
      { name: 'Python', iconKey: 'python', level: 'Advanced' },
      { name: 'PHP', iconKey: 'php', level: 'Proficient' },
      { name: 'Laravel', iconKey: 'laravel', level: 'Proficient' },
      { name: 'Node.js', iconKey: 'nodejs', level: 'Proficient' },
      { name: 'Go', iconKey: 'go', level: 'Proficient' },
      { name: 'MySQL', iconKey: 'mysql', level: 'Advanced' },
      { name: 'MongoDB', iconKey: 'mongodb', level: 'Proficient' },
    ],
  },
  {
    id: 'ai-agents',
    title: 'AI & Agents',
    description:
      'Autonomous workflows combining prompt engineering, tool invocation, retrieval pipelines, and multi-agent orchestration.',
    accentGradient: 'from-[#6366F1] to-[#8B5CF6]',
    skills: [
      { name: 'Gemini API', iconKey: 'gemini', level: 'Advanced' },
      { name: 'LangChain', iconKey: 'langchain', level: 'Proficient' },
      { name: 'Multi-Agent Workflows', iconKey: 'agents', level: 'Advanced' },
    ],
  },
  {
    id: 'cloud-devops',
    title: 'Cloud & DevOps',
    description:
      'Containerized deployments, cloud-native architectures, Kubernetes orchestration, and disciplined Git release workflows.',
    accentGradient: 'from-[#06B6D4] to-[#8B5CF6]',
    skills: [
      { name: 'Google Cloud', iconKey: 'gcp', level: 'Advanced' },
      { name: 'AWS', iconKey: 'aws', level: 'Working' },
      { name: 'Azure', iconKey: 'azure', level: 'Working' },
      { name: 'Docker', iconKey: 'docker', level: 'Proficient' },
      { name: 'Kubernetes', iconKey: 'kubernetes', level: 'Proficient' },
      { name: 'Git', iconKey: 'git', level: 'Advanced' },
    ],
  },
]

export const certificates = [
  {
    id: 'gcp-gold-league',
    title: 'Google Cloud Gold League (38 Badges)',
    issuer: 'Google Cloud',
    category: 'Cloud Architecture',
    badgeText: '38 Badges',
    summary:
      'Completed 38+ hands-on Google Cloud skill badges spanning compute, serverless APIs, data engineering, IAM security, and container orchestration.',
    highlights: [
      'Hands-on mastery across Cloud Run, Firestore, BigQuery, and GKE',
      'Gold League tier achievement in Google Cloud Skills Boost',
      'Applied labs covering production monitoring and secure networking',
    ],
    verifyUrl: 'https://www.cloudskillsboost.google',
    visualPreset: {
      gradient: 'from-[#06B6D4] via-[#3B82F6] to-[#1D4ED8]',
      accentColor: '#06B6D4',
      pattern: 'grid',
      monogram: 'GCP',
    },
  },
  {
    id: 'vertex-ai-prompt-design',
    title: 'Prompt Design in Vertex AI',
    issuer: 'Google Cloud',
    category: 'Generative AI',
    badgeText: 'Vertex AI',
    summary:
      'Certified in structured prompt engineering, multimodal input workflows, evaluation criteria, and Gemini deployment patterns inside Vertex AI.',
    highlights: [
      'Designed reliable system instructions and structured output prompts',
      'Evaluated multimodal analysis pipelines with Vertex AI Studio',
      'Applied grounding and safety guardrails for enterprise AI flows',
    ],
    verifyUrl: 'https://www.cloudskillsboost.google',
    visualPreset: {
      gradient: 'from-[#3B82F6] via-[#6366F1] to-[#8B5CF6]',
      accentColor: '#3B82F6',
      pattern: 'radial',
      monogram: 'VAI',
    },
  },
  {
    id: 'linux-foundation-lfs101',
    title: 'Linux Foundation LFS101',
    issuer: 'The Linux Foundation',
    category: 'Systems & DevOps',
    badgeText: 'LFS101',
    summary:
      'Comprehensive grounding in Linux operating system fundamentals, shell administration, permissions, networking, and production server operations.',
    highlights: [
      'Command-line administration, process control, and systemd services',
      'File permissions, SSH security, and network troubleshooting',
      'Strong foundation for Docker, CI/CD, and cloud server deployments',
    ],
    verifyUrl: 'https://training.linuxfoundation.org',
    visualPreset: {
      gradient: 'from-[#0F172A] via-[#1E293B] to-[#06B6D4]',
      accentColor: '#06B6D4',
      pattern: 'lines',
      monogram: 'LF',
    },
  },
  {
    id: 'kaggle-ai-agents',
    title: 'Kaggle Intensive AI Agents Course',
    issuer: 'Kaggle & Google',
    category: 'Agentic AI',
    badgeText: 'AI Agents',
    summary:
      'Intensive program covering agent architectures, tool calling, memory management, multi-agent coordination, and automated evaluation loops.',
    highlights: [
      'Built tool-augmented LLM agents with structured execution steps',
      'Implemented multi-agent delegation and workflow state management',
      'Evaluated agent reliability, latency, and guardrail adherence',
    ],
    verifyUrl: 'https://www.kaggle.com/learn',
    visualPreset: {
      gradient: 'from-[#06B6D4] via-[#2563EB] to-[#8B5CF6]',
      accentColor: '#8B5CF6',
      pattern: 'nodes',
      monogram: 'KG',
    },
  },
  {
    id: 'isro-iirs-geodata',
    title: 'ISRO IIRS AI/ML for Geodata Analysis',
    issuer: 'ISRO / IIRS',
    category: 'Applied AI / ML',
    badgeText: 'ISRO IIRS',
    summary:
      'Specialized training by the Indian Institute of Remote Sensing (ISRO) on applying machine learning and deep learning models to geospatial datasets.',
    highlights: [
      'Remote sensing preprocessing and geospatial feature engineering',
      'Supervised classification and deep learning workflows for imagery',
      'Applied Python analytics for satellite and earth-observation data',
    ],
    verifyUrl: 'https://www.iirs.gov.in',
    visualPreset: {
      gradient: 'from-[#3B82F6] via-[#0EA5E9] to-[#8B5CF6]',
      accentColor: '#3B82F6',
      pattern: 'orbit',
      monogram: 'IIRS',
    },
  },
]

export const projectCategories = [
  'All',
  'AI & Automation',
  'Full-Stack SaaS',
  'Cloud & APIs',
]

export const projects = [
  {
    id: 'prokolpo-sathi',
    title: 'Prokolpo Sathi',
    category: 'Full-Stack SaaS',
    shortDescription:
      'Full-stack project collaboration and service tracking platform built with Laravel, MySQL, and Tailwind CSS.',
    description:
      'A structured web platform designed to help teams organize projects, monitor task milestones, and manage service workflows from a unified dashboard with role-based access and clean relational data modeling.',
    highlights: [
      'MVC architecture in PHP and Laravel with normalized MySQL schemas',
      'Responsive dashboard UI styled with Tailwind CSS',
      'Role-scoped workflow tracking, status updates, and reporting views',
    ],
    techStack: ['PHP', 'Laravel', 'MySQL', 'Tailwind CSS'],
    liveUrl: '#projects',
    repoUrl: 'https://github.com/RawInference-cmd',
    // Drop screenshot objects here: { src: '/images/...', alt: '...', caption: '...' }
    screenshots: [],
    featured: true,
    thumbnailPreset: {
      gradient: 'from-[#06B6D4] via-[#3B82F6] to-[#1E3A8A]',
      accent: '#06B6D4',
      label: 'SAAS PLATFORM',
      iconKey: 'layers',
    },
  },
  {
    id: 'unified-ai-workflow-engine',
    title: 'Unified AI Workflow Automation Engine',
    category: 'AI & Automation',
    shortDescription:
      'Multi-agent orchestration engine in Python leveraging Gemini API and LangChain to automate complex multi-step tasks.',
    description:
      'An extensible automation pipeline that coordinates specialized AI agents, tool invocations, and structured output validation to streamline research, drafting, data transformation, and operational triggers.',
    highlights: [
      'Composable multi-agent task routing built with LangChain and Python',
      'Gemini API integration with schema-validated tool responses',
      'Deterministic retry handling and modular step logging',
    ],
    techStack: ['Python', 'Gemini API', 'LangChain', 'Multi-Agent Workflows'],
    liveUrl: '#projects',
    repoUrl: 'https://github.com/RawInference-cmd',
    screenshots: [],
    featured: true,
    thumbnailPreset: {
      gradient: 'from-[#6366F1] via-[#8B5CF6] to-[#06B6D4]',
      accent: '#8B5CF6',
      label: 'MULTI-AGENT AI',
      iconKey: 'cpu',
    },
  },
  {
    id: 'pets-cloud-rest-api',
    title: 'Pets Cloud REST API',
    category: 'Cloud & APIs',
    shortDescription:
      'Containerized Go REST microservice backed by Cloud Firestore and deployed on Google Cloud with Docker.',
    description:
      'A lightweight, high-performance cloud backend exposing clean CRUD endpoints, strict request validation, and structured JSON responses packaged inside a minimal Docker container for Google Cloud deployment.',
    highlights: [
      'Concurrent HTTP service written in Go with clean handler separation',
      'Persistent document storage powered by Google Cloud Firestore',
      'Multi-stage Docker build optimized for fast cold starts',
    ],
    techStack: ['Go', 'Cloud Firestore', 'Google Cloud', 'Docker'],
    liveUrl: '#projects',
    repoUrl: 'https://github.com/RawInference-cmd',
    screenshots: [],
    featured: true,
    thumbnailPreset: {
      gradient: 'from-[#0EA5E9] via-[#2563EB] to-[#0F172A]',
      accent: '#3B82F6',
      label: 'CLOUD MICROSERVICE',
      iconKey: 'cloud',
    },
  },
  {
    id: 'modern-developer-portfolio',
    title: 'Modern Developer Portfolio',
    category: 'Full-Stack SaaS',
    shortDescription:
      'Interactive Material Terminal CV engineered with React, Tailwind CSS v4.3, Framer Motion, and Vite.',
    description:
      'A responsive developer showcase combining VS Code Material Lighter / Ocean Dark themes, JetBrains Mono typography, an interactive CLI shell prompt, project screenshot gallery, engineering notes, and print-ready A4 CV export.',
    highlights: [
      'Material Theme Lighter & Ocean Dark with zero-FOUC theme persistence',
      'Live CLI prompt bar with Tab autocomplete, history, and CLI motion suite',
      'Single-source-of-truth data layer with A4 print CSS and analytics seam',
    ],
    techStack: ['React', 'Tailwind v4.3', 'Framer Motion', 'Vite'],
    liveUrl: '#summary',
    repoUrl: 'https://github.com/RawInference-cmd',
    screenshots: [],
    featured: false,
    thumbnailPreset: {
      gradient: 'from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6]',
      accent: '#06B6D4',
      label: 'WEB EXPERIENCE',
      iconKey: 'sparkles',
    },
  },
]

export const notes = [
  {
    slug: 'building-rawinference-cmd-cli',
    title: 'Building rawinference-cmd: A Material Terminal CV',
    date: '2026-12-28',
    readTime: '3 min read',
    tags: ['React', 'UI Architecture', 'CLI'],
    summary:
      'Template engineering note showing how this portfolio pairs a VS Code Material Lighter / Ocean Dark palette with zero-CLS CLI animations and an interactive shell prompt.',
    content: [
      'Duplicate this entry inside src/data/portfolioData.js to publish new engineering writeups, post-mortems, or build logs — zero component edits required.',
      'Key design choices in rawinference-cmd v2.0: Material Theme Lighter as default canvas, JetBrains Mono everywhere, color-coded Material Icon Theme badges, and print-ready A4 @media print rules.',
      'Interactive shell commands (`notes`, `cat notes/<slug>.md`, `projects`, `skills`, `sudo hire-me`) keep recruiters and developers exploring without hunting through heavy menus.',
    ],
  },
]

const portfolioData = {
  profile,
  navLinks,
  stats,
  experience,
  languages,
  socialLinks,
  skillCategories,
  certificates,
  projectCategories,
  projects,
  notes,
}

export default portfolioData
