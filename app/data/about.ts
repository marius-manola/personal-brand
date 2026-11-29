import { SITE_URL } from '@/lib/site';

export const about = {
  title: 'About',
  subtitle: 'Builder, teacher, writer',
  leadPrefix: "I'm ",
  leadSuffix:
    " years old, born and raised in Moldova. I build education software, write long essays on how learning works, and teach what I figure out along the way. I'm currently building NotClass, a platform for people who want to understand the fields that run the world rather than skim over them.",
};

export const facts: Array<{ text: string; href?: string; label?: string }> = [
  {
    text: 'Taught 109,753 students across 4 Udemy courses, with 23,929 reviews.',
    href: 'https://www.udemy.com/user/marius-manola/',
    label: 'Udemy',
  },
  {
    text: 'Run a Claude Code learning group with 39,400 members.',
    href: 'https://www.facebook.com/groups/claudecode',
    label: 'group',
  },
  {
    text: 'Building NotClass, an online education app used by more than 10,000 people.',
    href: 'https://notclass.com',
    label: 'NotClass',
  },
  {
    text: 'Previously built TryUncle, an AI editing assistant for DaVinci Resolve that could see the screen as you worked.',
    href: 'https://tryuncle.com',
    label: 'TryUncle',
  },
  {
    text: 'Invited to speak at the OECD on AI and education.',
    href: 'https://www.linkedin.com/posts/marius-manolachi_oecd-activity-7138621139106381824-73bf',
    label: 'the talk',
  },
  {
    text: 'Led a ChatGPT workshop at Orange.',
    href: 'https://www.linkedin.com/posts/natalia-melniciuc-phd_continuouslearning-professionaldevelopment-ugcPost-7222195991079231489-fwGg',
    label: 'the workshop',
  },
  {
    text: 'Entrepreneur First, The Bridge, with 35 technical founders.',
    href: 'https://www.joinef.com/',
    label: 'EF',
  },
];

export const sameAs = [
  'https://www.linkedin.com/in/marius-manolachi/',
  'https://www.udemy.com/user/marius-manola/',
  'https://tryuncle.com',
  'https://notclass.com',
  'https://www.facebook.com/groups/claudecode',
];

export const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Marius Manolachi',
  url: `${SITE_URL}/about`,
  image: `${SITE_URL}/marius.jpg`,
  jobTitle: 'Founder, NotClass',
  description:
    'Founder of NotClass, essayist on education and learning, and teacher of 100,000+ students on Udemy. Previously built TryUncle; spoke at the OECD on AI and education.',
  sameAs,
  knowsAbout: ['Education', 'Learning theory', 'Constructionism', 'AI', 'Startups', 'Writing', 'Teaching'],
};

export const description =
  'Marius Manolachi is a 20-year-old builder and writer from Moldova. He is building NotClass, has taught 109,753 students on Udemy, runs a 39k-member Claude Code community, and spoke at the OECD on AI and education.';
