export const site = {
  name: 'Javier Alaves',
  shortName: 'Javi',
  // Switch back to https://javieralav.es once that domain's DNS points to Vercel again.
  url: 'https://javieralaves.vercel.app',
  description:
    'Designer, developer and writer based in Madrid. More than a decade turning frontier technologies into products people trust.',
  links: {
    github: 'https://github.com/javieralaves',
    capacityLabs: 'https://capacitylabs.design',
    superfocus: 'https://superfocus.me',
  },
}

export type Role = {
  years: string
  company: string
  aka?: string
  role: string
  frontier: string
  summary: string
}

// Newest first. Kept deliberately free of metrics until each one is confirmed for public use.
export const roles: Role[] = [
  {
    years: '2025 — now',
    company: 'Sparkle',
    role: 'Design Partner',
    frontier: 'AI-native personal software',
    summary:
      'Helping set up a small software design and development studio. Most of my time goes into Superfocus, software for goals and protected time, plus new personal apps and internal tools for research and roadmapping.',
  },
  {
    years: '2024 — 2025',
    company: 'Plume',
    role: 'Staff Designer',
    frontier: 'Onchain finance',
    summary:
      'Led design for onchain financial observability, transparency and trust around mainnet launch, including the Nest Credit vault portfolio.',
  },
  {
    years: '2023 — 2024',
    company: 'VoicePal',
    role: 'Founding Designer',
    frontier: 'Voice and AI on mobile',
    summary:
      'Conceptualised the mobile product, owned the end-to-end experience and helped start the React Native build, iterating closely with users. Part of the OpenAI Startup Program.',
  },
  {
    years: '2022 — 2023',
    company: 'Coleap',
    role: 'Senior Product Designer',
    frontier: 'Cohort-based learning',
    summary:
      'Led end-to-end design of an e-learning platform and contributed to marketing and brand design, including a collaboration with Metalab.',
  },
  {
    years: '2020 — 2022',
    company: 'Tribe',
    aka: 'now Bettermode',
    role: 'Product Designer',
    frontier: 'Community software',
    summary:
      'First design hire. Enterprise community software: moderation, direct messages, spaces, the design system and design operations.',
  },
  {
    years: '2019 — 2020',
    company: 'Aragon',
    role: 'Product Designer',
    frontier: 'DAOs and cooperatives',
    summary:
      'My first full-time product design role. Built applications for decentralised organisations with the core platform team and contributed to an open-source design system.',
  },
  {
    years: '2018 — 2019',
    company: 'Blockchain venture studio',
    role: 'Product Designer',
    frontier: 'Real-estate tokenisation',
    summary:
      'Designed a platform for tokenising real estate, with interactive prototypes that shaped product and business strategy.',
  },
  {
    years: '2016 — 2018',
    company: 'Robotics startup',
    role: 'Product & Research',
    frontier: 'Robots that teach kids to code',
    summary:
      'Helped develop an interactive coding robot for children: human–robot interaction research, product experience, landing pages and marketing.',
  },
  {
    years: '2013 — 2016',
    company: 'Pangea',
    aka: 'now Trivu',
    role: 'Co-founder',
    frontier: 'Youth entrepreneurship',
    summary:
      'Events and workshops for young founders. I did the branding, landing pages and conference materials, which is where design started for me.',
  },
]
