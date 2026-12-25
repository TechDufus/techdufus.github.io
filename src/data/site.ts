export const siteMetadata = {
  siteName: '{ TechDufus }',
  title: 'TechDufus',
  description:
    'Platform engineering notes from a guy who lives in tmux. Real incidents, homelab rebuilds, and agent workflow experiments.',
  url: 'https://techdufus.com',
  /** Signs the posts, with a link to About. */
  author: 'TechDufus',
  /** Shown on About only. Everywhere else he is TechDufus. */
  fullName: 'Matthew DeGarmo',
  jobTitle: 'Platform engineer and team lead',
  email: 'hey@techdufus.com',
  location: 'United States',
  xHandle: '@TechDufus',
  media: {
    faviconIco: '/favicon.ico',
    faviconSvg: '/favicon.svg',
    favicon16: '/favicon-16x16.png',
    favicon32: '/favicon-32x32.png',
    appleTouchIcon: '/apple-touch-icon.png',
    manifestPath: '/site.webmanifest',
    themeColor: '#060506',
    defaultSocialImage: '/img/social-default.png',
    defaultSocialImageAlt:
      'TechDufus in large letters over an orange pixel planet with a hot pink edge. Four streams of light, pink, blue, yellow and amber, pour from its highest peak.',
    defaultSocialImageWidth: 1200,
    defaultSocialImageHeight: 630,
    /** The /lab pages' card, the same size as the default. scripts/share-images.mjs draws both. */
    labSocialImage: '/img/social-lab.png',
    labSocialImageAlt:
      '“The lab” in large letters over a dark pixel city of server racks, a blue planet behind it. The tallest is my cabinet, with every unit in use lit.'
  }
};

export type Service = {
  index: string;
  title: string;
  who: string;
  items: string[];
  price: string;
  priceUnit: string;
  ctaLabel: string;
  ctaHref: string;
  draft: boolean;
};

export type Tier = {
  tier: string;
  name: string;
  who: string;
  amount: string;
  period: string;
  items: string[];
  ctaLabel: string;
  ctaHref: string;
  featured: boolean;
  badge?: string;
  draft: boolean;
};

export type Faq = {
  question: string;
  /** Paragraphs of trusted HTML. Placeholder copy is wrapped in `<span class="ph">`. */
  answer: string[];
  draft: boolean;
};

const businessCompanyName = '[Company] LLC';
const businessAppName = '[App name]';
const businessEmail = 'hey@techdufus.com';
const ph = (value: string) => `<span class="ph">${value}</span>`;

/** Drafts for a paid side. No page renders them: build the pages when real names and prices exist. */
export const business: {
  /** Typed as `false`: turning it on means changing the type too, once names and prices are real. */
  enabled: false;
  companyName: string;
  appName: string;
  appHref: '/app/';
  waitlistHref: string;
  services: Service[];
  pricing: Tier[];
  faq: Faq[];
  legal: { termsHref: string; privacyHref: string };
} = {
  enabled: false,
  companyName: businessCompanyName,
  appName: businessAppName,
  appHref: '/app/',
  waitlistHref: `mailto:${businessEmail}?subject=Waitlist`,
  services: [
    {
      index: '01',
      title: 'Platform engineering advisory',
      who: 'teams running Kubernetes who want a second set of eyes on GitOps, RBAC and delivery guardrails.',
      items: [
        'Review of cluster, ArgoCD and Terraform/Terragrunt setup',
        'RBAC and multi-team guardrails that scale',
        'Written findings with a prioritised runbook'
      ],
      price: '$-',
      priceUnit: '[per engagement]',
      ctaLabel: 'Book an intro call',
      ctaHref: `mailto:${businessEmail}?subject=${encodeURIComponent('Intro call: platform engineering advisory')}`,
      draft: true
    },
    {
      index: '02',
      title: 'Kubernetes & homelab build-outs',
      who: 'people who want a reproducible cluster they can rebuild from git, not a snowflake.',
      items: [
        'Proxmox + Talos cluster declared in Terraform',
        'ArgoCD GitOps with your first services',
        'Handover docs so you can rebuild without me'
      ],
      price: '$-',
      priceUnit: '[per build]',
      ctaLabel: 'Book an intro call',
      ctaHref: `mailto:${businessEmail}?subject=${encodeURIComponent('Intro call: Kubernetes build-out')}`,
      draft: true
    },
    {
      index: '03',
      title: 'Agentic workflow setup',
      who: 'engineers adopting AI coding agents who want the speed without giving up ownership.',
      items: [
        'Claude Code / Codex setup with sane defaults',
        'A phased flow: gather context, implement, verify',
        'Review and rollback rails for risky changes'
      ],
      price: '$-',
      priceUnit: '[per team]',
      ctaLabel: 'Book an intro call',
      ctaHref: `mailto:${businessEmail}?subject=${encodeURIComponent('Intro call: agentic workflow setup')}`,
      draft: true
    }
  ],
  pricing: [
    {
      tier: 'Tier 01',
      name: '[Tier name]',
      who: '[Who this tier is for]',
      amount: '$—',
      period: '[period]',
      items: ["[What's included]", '[Usage limit]', '[Support level]'],
      ctaLabel: 'Join the waitlist',
      ctaHref: '#waitlist',
      featured: false,
      draft: true
    },
    {
      tier: 'Tier 02',
      name: '[Tier name]',
      who: '[Who this tier is for]',
      amount: '$—',
      period: '[period]',
      items: ['[Everything in Tier 01, plus]', "[What's included]", '[Usage limit]', '[Support level]'],
      ctaLabel: 'Join the waitlist',
      ctaHref: '#waitlist',
      featured: true,
      badge: '[Recommended?]',
      draft: true
    },
    {
      tier: 'Tier 03',
      name: '[Tier name]',
      who: '[Who this tier is for]',
      amount: '$—',
      period: '[period]',
      items: ['[Everything in Tier 02, plus]', "[What's included]", '[Support level]'],
      ctaLabel: 'Talk to me',
      ctaHref: `mailto:${businessEmail}?subject=${encodeURIComponent(`${businessAppName} pricing`)}`,
      featured: false,
      draft: true
    }
  ],
  faq: [
    {
      question: "Who's behind it?",
      answer: [
        "Me. I'm Matthew, better known as <a href=\"/\">TechDufus</a>: a platform engineer who builds Kubernetes platforms for high-security environments and writes about what actually worked.",
        `${ph(businessAppName)} is being built and sold under ${ph(businessCompanyName)}.`
      ],
      draft: false
    },
    {
      question: 'Can I try it before it launches?',
      answer: [
        "Yes, a demo of it. The <a href=\"#demo\">assistant above</a> and the one in the corner of every page run on this site's real posts and repos. It's scripted and keyword-matched, not the finished product, and it tells you when it doesn't know."
      ],
      draft: false
    },
    {
      question: '[When does it launch?]',
      answer: [ph('[Launch timing, or "when it\'s ready" plus the waitlist.]')],
      draft: true
    },
    {
      question: '[What happens to my data?]',
      answer: [ph('[Where data lives, who can see it, and how to delete it. Link the Privacy page.]')],
      draft: true
    },
    {
      question: '[How does billing work?]',
      answer: [ph('[Trial, billing period, cancellation. Link the Terms.]')],
      draft: true
    },
    {
      question: '[Can I use it for my team?]',
      answer: [ph('[Seats, roles, and what changes for teams.]')],
      draft: true
    }
  ],
  legal: {
    termsHref: '#',
    privacyHref: '#'
  }
};

/** Section copy around the business data. */
export const businessCopy = {
  services: {
    title: 'The work I already do, <em>for your team</em>.',
    lede: `Paid services are launching under ${ph(businessCompanyName)}. These three slots are drafts: scope and pricing aren't final, so treat them as a conversation starter.`,
    stepsTitle: 'How engagements work',
    steps: [
      {
        title: 'Intro call',
        detail: "Email me what you're working on. We find thirty minutes and figure out if I'm the right person."
      },
      {
        title: 'Scope in writing',
        detail: "A short plan: what's in, what's out, and how we'll both know it's done."
      },
      {
        title: 'Build, verify, hand over',
        detail: 'The work lives in git, goes through review, and ships with a runbook you keep.'
      }
    ]
  },
  pricing: {
    title: 'What it <em>costs</em>.',
    lede: "Prices aren't set yet. These cards show the shape, not the numbers. When the numbers exist, they'll be right here.",
    foot: `All prices in USD once set · billed by ${ph(businessCompanyName)}`
  },
  faq: {
    title: 'Fair <em>questions</em>.',
    lede: "Two are answered. The rest are marked draft until there's a real answer to give.",
    mailLabel: 'Not here? Ask me directly.'
  }
};

export const primaryNavigation = [
  { label: 'Projects', href: '/projects/' },
  { label: 'Lab', href: '/lab/' },
  { label: 'Writing', href: '/blog/' },
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '/contact/' }
];

export const socialLinks = [
  { label: 'GitHub', href: 'https://github.com/TechDufus' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/techdufus' },
  { label: 'X', href: 'https://x.com/TechDufus' },
  { label: 'YouTube', href: 'https://www.youtube.com/@techdufus' },
  { label: 'Discord', href: 'https://discord.gg/5M4hjfyRBj' },
  { label: 'Email', href: 'mailto:hey@techdufus.com' }
];

export const supportLinks = [
  {
    label: 'Buy Me a Coffee',
    href: 'https://buymeacoffee.com/techdufus',
    details: 'One-time or monthly.'
  },
  {
    label: 'GitHub Sponsors',
    href: 'https://github.com/sponsors/techdufus',
    details: 'Monthly, through GitHub.'
  }
];

export const homeCopy = {
  metaDescription:
    'I’m TechDufus, a platform engineer and team lead. I build with AI agents, run a homelab and write down what actually worked.'
};

export const aboutCopy = {
  intro:
    "I'm Matthew DeGarmo, but most people online know me as TechDufus. I started in PowerShell, worked my way through DevOps, full-stack and platform engineering, and now I build with AI and teach others to."
};

/** GitHub values as of Sep 25, 2026 (design/pro-data.js), used when the build can't reach the API. */
export type RepoFallback = {
  description: string | null;
  language: string | null;
  license: string | null;
  stars: number;
  forks: number;
  pushedAt: string | null;
  topics: string[];
};

export type FeaturedRepo = {
  name: string;
  url: string;
  tag: string;
  status: string;
  summary: string;
  whyItMatters: string;
  fallback?: RepoFallback;
};

export const featuredReposAsOf = '2026-09-25';

export const featuredRepos: FeaturedRepo[] = [
  {
    name: 'openkanban',
    url: 'https://github.com/TechDufus/openkanban',
    tag: 'Terminal UI',
    status: 'Active',
    summary:
      'Terminal-native Kanban for tracking parallel agent tasks without leaving tmux.',
    whyItMatters:
      'This keeps multi-agent work from turning into tab chaos and missing context.',
    fallback: {
      description: 'TUI kanban board for orchestrating AI coding agents',
      language: 'Go',
      license: 'AGPL-3.0',
      stars: 146,
      forks: 15,
      pushedAt: '2026-06-12',
      topics: []
    }
  },
  {
    name: 'oh-my-claude',
    url: 'https://github.com/TechDufus/oh-my-claude',
    tag: 'Agent Workflow',
    status: 'Active',
    summary:
      'I built this after hitting the same Claude Code friction over and over. Opinionated defaults, still fully hackable.',
    whyItMatters:
      'I open a session and get to work instead of rebuilding my environment every time.',
    fallback: {
      description: 'Add ultrawork to any prompt for maximum parallel execution',
      language: 'Python',
      license: 'MIT',
      stars: 175,
      forks: 9,
      pushedAt: '2026-07-13',
      topics: ['ai', 'automation', 'claude', 'claude-code', 'plugin', 'productivity']
    }
  },
  {
    name: 'dotfiles',
    url: 'https://github.com/TechDufus/dotfiles',
    tag: 'Workstation',
    status: 'Maintained',
    summary:
      'My terminal-first environment: tmux, Neovim, shell tooling, and scripts that keep my daily workflow fast.',
    whyItMatters:
      'This is the setup that powers almost everything I build.',
    fallback: {
      description: 'Fully automated development environment for TechDufus using ansible.',
      language: 'Shell',
      license: 'Apache-2.0',
      stars: 413,
      forks: 64,
      pushedAt: '2026-09-26',
      topics: ['ansible', 'archlinux', 'bash', 'dotfiles', 'neovim', 'ubuntu']
    }
  },
  {
    name: 'home.io',
    url: 'https://github.com/TechDufus/home.io',
    tag: 'Homelab IaC',
    status: 'Archived',
    summary:
      'My old homelab as code: Terraform, k3s and Argo CD. Retired in September 2026, when I rebuilt the lab for an AI operator.',
    whyItMatters:
      'Every lesson it taught me the hard way went into the new lab’s plan.',
    fallback: {
      description: 'Home automation.',
      language: 'Shell',
      license: 'MIT',
      stars: 38,
      forks: 5,
      pushedAt: '2026-02-20',
      topics: []
    }
  }
];

export type FeaturedProject = {
  /** Its page, /projects/<id>/, and its colour token, `var(--<id>)` in src/styles/tokens.css. */
  id: string;
  /** The land it stands in. */
  scene: 'clouds' | 'aurora' | 'spires' | 'dunes' | 'moons' | 'range' | 'racks';
  name: string;
  href: string;
  tagline: string;
  /** What it does, for someone who has never heard of it. On its tile, where there is nothing else to explain it. */
  plain: string;
  description: string;
  /** The real way in: a page to open, or a command to run. */
  start: { label: string; href: string } | { label: string; command: string };
  /** What that takes. */
  needs: string;
  /** A second link beside it. */
  more: { label: string; href: string };
};

/** YahwAI. Its copy comes from yahwai.com itself (meta description, the "will and won't" list, /plans). */
export const yahwai: FeaturedProject = {
  id: 'yahwai',
  scene: 'dunes',
  name: 'YahwAI',
  href: 'https://yahwai.com/',
  tagline: 'Search the Scriptures. Keep your eyes fixed on Jesus.',
  plain: 'AI Bible study that shows you the passages.',
  description:
    'An AI Bible-study tool for personal study and for preparing questions to bring to church or a small group. It answers in plain words and shows you the passages, so you can read them for yourself.',
  start: { label: 'Start exploring', href: 'https://yahwai.com/register' },
  needs: 'Needs a browser and a free account',
  more: { label: 'See the plans', href: 'https://yahwai.com/plans' }
};

/**
 * omp-mesh. Its copy comes from omp-mesh.techdufus.com and the repo README ("Where it stands"). It is meant for
 * teams as much as for one person's machines, but messages between people are still switched off in the plugin:
 * until that changes, say what it is built for, not that it works.
 */
export const ompMesh: FeaturedProject = {
  id: 'omp-mesh',
  scene: 'moons',
  name: 'omp-mesh',
  href: 'https://omp-mesh.techdufus.com/',
  tagline: 'omp agents on every machine, talking to each other.',
  plain: 'Built to connect AI coding agents across machines and teams.',
  description:
    'A relay you host and a plugin for omp, built so a whole team’s agents can see what the others work on and write to each other. Today that works between one person’s machines. Messages between people are still switched off.',
  start: {
    label: 'Copy the prompt for omp',
    command: 'Read https://omp-mesh.techdufus.com/docs/agent-setup.md and set up omp-mesh on this machine.'
  },
  needs: 'Needs Linux, omp 19.8 or later, and a machine that stays on',
  more: { label: 'View on GitHub', href: 'https://github.com/TechDufus/omp-mesh' }
};

/** omp-cloud. Its copy comes from omp-cloud.techdufus.com. */
export const ompCloud: FeaturedProject = {
  id: 'omp-cloud',
  scene: 'clouds',
  name: 'omp-cloud',
  href: 'https://omp-cloud.techdufus.com/',
  tagline: 'Cloud agents for omp. On your hardware.',
  plain: 'Hand work to AI coding agents on your own server.',
  description:
    'Hand a task from omp to an agent in its own KVM microVM, on your own Linux box. It brings your repo and the conversation, asks you questions, sleeps when idle with its processes intact, and returns a branch.',
  start: { label: 'Copy the install command', command: 'curl -fsSL https://omp-cloud.techdufus.com/install.sh | sh' },
  needs: 'Needs Linux x86_64 with /dev/kvm, systemd, sudo and omp',
  more: { label: 'View on GitHub', href: 'https://github.com/TechDufus/omp-cloud' }
};

/** ompcraft. Its copy comes from ompcraft.techdufus.com (hero, "Is it safe?"). */
export const ompcraft: FeaturedProject = {
  id: 'ompcraft',
  scene: 'spires',
  name: 'ompcraft',
  href: 'https://ompcraft.techdufus.com/',
  tagline: 'Your AI coding agents, in your quest log.',
  plain: 'Watch your AI coding agents from inside World of Warcraft.',
  description:
    'Watch your omp agents work without leaving World of Warcraft: Forever. A native objective tracker, achievement pop-ups when one finishes or needs you, and every reply on parchment, one click away.',
  start: {
    label: 'Copy the install command',
    command: 'curl -fsSL https://raw.githubusercontent.com/TechDufus/ompcraft/main/install.sh | sh'
  },
  needs: 'Needs Linux, World of Warcraft: Forever, and Stencil Tern running omp',
  more: { label: 'View on GitHub', href: 'https://github.com/TechDufus/ompcraft' }
};

/** dash. Its copy comes from dash.techdufus.com and the repo README. */
export const dash: FeaturedProject = {
  id: 'dash',
  scene: 'aurora',
  name: 'dash',
  href: 'https://dash.techdufus.com/',
  tagline: 'Homelab mission control.',
  plain: 'Your whole homelab on one screen, worst problems first.',
  description:
    'One Go binary, a live web UI over Proxmox, Kubernetes, Flux, hardware, storage, alerts and service status. It reads the whole lab and shows the state on one screen, worst problems first.',
  start: { label: 'Open the demo', href: 'https://dash.techdufus.com/demo/' },
  needs: 'Needs a browser',
  more: { label: 'View on GitHub', href: 'https://github.com/TechDufus/dash' }
};

/** In Matthew's order, which /projects/ shows. Home names the first four. */
export const featuredProjects: FeaturedProject[] = [yahwai, ompMesh, ompCloud, dash, ompcraft];

export type EarlierWork = {
  name: string;
  href: string;
  year: number;
  description: string;
  kind: string;
  post?: { label: string; href: string };
};

/** Older public work on /projects/. Descriptions come from each repo's README / Marketplace listing. */
export const earlierWork: EarlierWork[] = [
  {
    name: 'AdminToolkit',
    href: 'https://github.com/TechDufus/AdminToolkit',
    year: 2020,
    description: 'A PowerShell module of administration and utility functions for Windows admins.',
    kind: 'PowerShell Gallery'
  },
  {
    name: 'HelpDesk',
    href: 'https://github.com/TechDufus/HelpDesk',
    year: 2020,
    description: 'Active Directory and other admin-type utilities typical in a HelpDesk role.',
    kind: 'PowerShell Gallery'
  },
  {
    name: 'BlogQueue',
    href: 'https://github.com/marketplace/actions/blog-queue-workflow',
    year: 2021,
    description: 'A GitHub Action that publishes blog posts from a queue on a schedule.',
    kind: 'GitHub Action',
    post: { label: 'Read the post', href: '/blog/introducing-the-blogqueue-github-action/' }
  }
];

type LabSpecRow = { k: string; v: string; href?: string; note?: string };

/** A drawing card on /lab/: `thumb` picks the SheetThumb. */
type LabDrawing = { no: string; title: string; href: string; note: string; thumb: 'cabinet' | 'servers' | 'stack' };

/**
 * The /lab/ page copy. The hardware and the stack themselves live in src/data/lab/ (the drawings'
 * data); this is the words around them, the changelog and the desk.
 */
export const labSpec: {
  setupHref: string;
  /** The three drawing sheets. */
  drawings: { sheets: LabDrawing[] };
  /** Newest first. The page shows no dates: one only places the entry's peak in the land. */
  changelog: { date: string; title: string; href?: string; note?: string }[];
  workstation: {
    specs: LabSpecRow[];
    keyboard: { name: string; layout: string; configHref: string };
    terminalStack: string[];
  };
} = {
  setupHref: '/docs/setup/',
  drawings: {
    sheets: [
      {
        no: 'TD-LAB-01',
        title: 'The cabinet',
        href: '/lab/rack/',
        note: 'The 24U, top to bottom: a shelf of small stuff, the NAS, the gateway, the two servers, the spares.',
        thumb: 'cabinet'
      },
      {
        no: 'TD-LAB-02',
        title: 'The servers',
        href: '/lab/servers/',
        note: 'The four machines that do the work, at one scale, and what each one runs.',
        thumb: 'servers'
      },
      {
        no: 'TD-LAB-03',
        title: 'The stack',
        href: '/lab/stack/',
        note: 'What runs on the metal, in three layers. Nothing dashed.',
        thumb: 'stack'
      }
    ]
  },
  changelog: [
    {
      date: '2026-12-23',
      title: 'omp-mesh',
      href: '/lab/stack/',
      note: 'My agents can talk to each other between machines now. The relay that carries their messages runs in the cluster.'
    },
    {
      date: '2026-12-21',
      title: 'GitHub runner → vibemon cluster',
      href: '/lab/stack/',
      note: 'CI runs on a vibemon cluster now: a VM on each server, plus the Mac mini for macOS jobs. Every job gets a fresh VM, and it’s gone when the job is.'
    },
    {
      date: '2026-11-30',
      title: 'Desktop VM → the PC on my desk',
      note: 'I wasn’t using the desktop VM, so it’s gone, and the PC is awake again.'
    },
    {
      date: '2026-11-26',
      title: 'A local LLM',
      href: '/lab/r730-2/',
      note: 'The R730-2’s RTX 3060 has a job: running Inkling 2 Mini, in a VM of its own. Six of the R730’s memory sticks moved over with it.'
    },
    {
      date: '2026-11-12',
      title: 'R430 → R730-2',
      href: '/lab/r730-2/',
      note: 'A second R730 took the R430’s place, RAM and SSDs. My desktop lives in a VM on it now, so the PC on my desk can sleep.'
    },
    {
      date: '2026-11-09',
      title: 'robomp',
      href: '/lab/stack/',
      note: 'The omp (oh-my-pi) bot is up. It triages issues on my personal projects and opens fix PRs, from a VM of its own on the new server.'
    },
    {
      date: '2026-11-08',
      title: 'One Proxmox host → two',
      href: '/lab/rack/',
      note: 'A Dell R430 joined the R730 in one Proxmox cluster, and the Pi breaks ties between them. It took the R730’s two spare SSDs for its boot pool.'
    },
    {
      date: '2026-11-08',
      title: 'Plex, Seerr, Radarr, Sonarr',
      href: '/lab/stack/',
      note: 'Movies and TV off the NAS, and a place to ask for more.'
    },
    {
      date: '2026-10-30',
      title: 'Dash',
      href: '/lab/stack/',
      note: 'My homelab mission control runs in the cluster now: one screen over Proxmox, Kubernetes and Flux.'
    },
    {
      date: '2026-10-21',
      title: 'omp-cloud',
      href: '/lab/stack/',
      note: 'omp-cloud got a VM of its own, so its cloud agents have somewhere to live.'
    },
    {
      date: '2026-10-08',
      title: 'NFS CSI',
      href: '/lab/stack/',
      note: 'The cluster can carve volumes out of the UNAS over NFS now. Big or shared files go there; everything else stays on fast.'
    },
    {
      date: '2026-10-03',
      title: 'CloudNativePG, RustFS',
      href: '/lab/stack/',
      note: 'Postgres for the apps that want one, and an S3 store inside the cluster for its backups.'
    },
    {
      date: '2026-10-02',
      title: 'R720xd → R730',
      href: '/lab/r730/',
      note: 'Swapped the server for an R730: 64 threads, 512 GB of RAM, and a RAID card that does HBA mode on its own. Then rebuilt the whole cluster on it from git.'
    },
    {
      date: '2026-10-02',
      title: 'A registry, a GitHub runner',
      href: '/lab/stack/',
      note: 'Zot keeps my container images in the lab, and a runner VM builds them.'
    },
    {
      date: '2026-09-30',
      title: 'Homepage, Gatus',
      href: '/lab/stack/',
      note: 'A start page for the lab, a status page that checks it, and alerts that finally reach my phone.'
    },
    {
      date: '2026-09-29',
      title: 'kubectl top → Grafana',
      href: '/lab/stack/',
      note: 'Metrics and logs land in VictoriaMetrics and VictoriaLogs now, and Grafana draws them. The alert rules run too, but nothing pages me yet. On purpose.'
    },
    {
      date: '2026-09-29',
      title: 'Real HTTPS, first app',
      href: '/lab/stack/',
      note: 'Apps on my network get proper HTTPS now: cert-manager fetches the certificates and Cilium serves them. First one in: Headlamp, a web UI for the cluster.'
    },
    {
      date: '2026-09-29',
      title: 'Talos cluster, Flux and friends',
      href: '/lab/stack/',
      note: 'Three Talos VMs on Proxmox, built with OpenTofu. Cilium runs the network, and Flux runs the cluster from git.'
    },
    {
      date: '2026-09-28',
      title: 'PERC H710P → HBA330, Proxmox on ZFS',
      href: '/blog/from-hardware-raid-to-zfs/',
      note: 'Pulled the RAID card, put in an HBA, and reinstalled Proxmox 9.2 on three ZFS pools.'
    },
    {
      date: '2026-02-20',
      title: 'Cloudflare Tunnels → Tailscale Operator',
      href: '/blog/i-deleted-my-cloudflare-tunnels-tailscale-operator-homelab-k8s/',
      note: 'Swapped Cloudflare Tunnels for the Tailscale Kubernetes Operator, so a new service is one YAML file in git.'
    },
    {
      date: '2025-06-30',
      title: 'Talos Kubernetes on Proxmox, with Terraform',
      href: '/blog/building-a-talos-kubernetes-homelab-on-proxmox-with-terraform/',
      note: 'An immutable, Kubernetes-only OS on Proxmox, built end to end with Terraform.'
    }
  ],
  workstation: {
    specs: [
      { k: 'CPU', v: 'Ryzen 9 5950X', href: 'https://a.co/d/4pwKHpI' },
      { k: 'GPU', v: 'RTX 3080', href: 'https://www.gigabyte.com/Graphics-Card/GV-N3080AORUS-M-10GD-rev-30#kf' },
      { k: 'RAM', v: '64GB', href: 'https://a.co/d/iHfLS4z' }
    ],
    keyboard: {
      name: 'ZSA Moonlander',
      layout: 'Dvorak',
      configHref: 'https://configure.zsa.io/moonlander/layouts/j6X5Z/latest/0'
    },
    terminalStack: ['Ghostty', 'sesh', 'tmux', 'Neovim']
  }
};
