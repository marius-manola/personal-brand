// Copy and booking details for the /learn-ai services page.

export const contactAddressHint = 'my first name @ notclass[dot]com';
export const contactUrl = 'https://cal.com/mariusmanola/30min';
export const consultationRate = '$30 for 30 minutes';

export const spotsOpen = 2;
export const spotsNote = spotsOpen > 0 ? `Now booking ${spotsOpen} new company engagements` : '';

export const profileLink = {
  label: 'LinkedIn',
  href: 'https://www.linkedin.com/in/marius-manolachi/',
};

export const offer = {
  eyebrow: 'AI training, implementation & custom solutions',
  lead:
    'Whether your team needs practical training, one workflow implemented, or a custom AI product built, I help you move from an unclear opportunity to something useful, tested, and owned by your company.',
  ctaLabel: 'Book 30 min · $30',
  start: 'Training or discovery',
  build: 'Workflows & products',
  finish: 'Your team owns it',
};

export const serviceTracks = [
  {
    number: '01',
    title: 'Train the team',
    text: 'Practical workshops and capability programmes built around the work your people actually do—not generic prompt lessons.',
    result: 'People who can use AI independently',
  },
  {
    number: '02',
    title: 'Implement a workflow',
    text: 'Turn a repeated, expensive process into a reliable AI-assisted workflow inside the tools and constraints you already have.',
    result: 'A working process with clear controls',
  },
  {
    number: '03',
    title: 'Build a custom solution',
    text: 'Design and build an internal tool, integration, or AI product when an off-the-shelf workflow is not enough.',
    result: 'A solution made for your business',
  },
];

export const engagementProcess = [
  {
    number: '01',
    title: 'Understand the work',
    text: 'Start with the people, decisions, data, and friction—not a predetermined AI tool.',
  },
  {
    number: '02',
    title: 'Choose the intervention',
    text: 'Decide whether the right next step is training, a workflow, or a custom build. If AI is unnecessary, say so early.',
  },
  {
    number: '03',
    title: 'Build and test',
    text: 'Work in small, reviewable releases and test the result against real cases before expanding it.',
  },
  {
    number: '04',
    title: 'Transfer ownership',
    text: 'Leave your team with the working system, documentation, and capability to operate and improve it.',
  },
];

export const studentProof = {
  students: 110585,
  reviews: 24168,
  courses: 4,
  src: '/proof/udemy-profile-2026.png',
  width: 2556,
  height: 1620,
  alt: 'Marius Manola’s Udemy instructor profile showing 110,585 learners, 24,168 reviews, and four courses',
  href: 'https://www.udemy.com/user/marius-manola/',
};

export const orangeCase = {
  badge: 'Orange Telecom · Corporate AI workshop',
  title: 'Training that changes the work.',
  body:
    'At Orange, I taught employees how to apply AI to their day-to-day work using real examples, clearer instructions, and repeatable workflows they could keep using after the workshop. The same principle carries into every engagement: the capability stays with the team.',
  src: '/proof/testimonial-natalia.jpg',
  width: 664,
  height: 820,
  alt: 'Public attendee testimonial and photos from Marius Manolachi’s AI workshop with Orange employees',
  href: 'https://www.linkedin.com/posts/natalia-melniciuc-phd_continuouslearning-professionaldevelopment-ugcPost-7222195991079231489-fwGg',
};

export const quietLinks = [
  { label: 'Home', href: '/' },
  { label: 'LinkedIn', href: profileLink.href, external: true },
];
