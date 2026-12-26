/** Copy for the landing page. Kept apart from the components so it is easy to edit. */

export const LANDING_SECTIONS = [
  { id: 'features', label: 'Features' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'faq', label: 'FAQ' },
];

export const STEPS = [
  {
    title: 'Add what you pay for',
    body: 'Pick a service from the list or type your own. Price, billing cycle and next payment date are all it needs.',
  },
  {
    title: 'See what is coming',
    body: 'Subly works out every future payment, spreads yearly plans into a monthly cost, and reminds you before money leaves.',
  },
  {
    title: 'Decide what stays',
    body: 'Compare prices side by side, spot the plans that crept up, and pause or drop the ones you no longer use.',
  },
];

export interface Plan {
  name: 'Free' | 'Plus' | 'Family';
  description: string;
  monthly: number;
  yearly: number;
  features: string[];
  action: string;
  featured?: boolean;
}

/** Placeholder pricing. */
export const PLANS: Plan[] = [
  {
    name: 'Free',
    description: 'For getting a first clear look at what you pay.',
    monthly: 0,
    yearly: 0,
    features: ['Up to 15 subscriptions', 'Dashboard and calendar', 'Payment reminders'],
    action: 'Start free',
  },
  {
    name: 'Plus',
    description: 'For anyone who wants the full picture and a budget that holds.',
    monthly: 4,
    yearly: 36,
    features: [
      'Unlimited subscriptions',
      'Full analytics and price history',
      'Budgets with category limits',
      'Spreadsheet export',
      'Nine currencies',
    ],
    action: 'Choose Plus',
    featured: true,
  },
  {
    name: 'Family',
    description: 'For households that share plans and split the bill.',
    monthly: 7,
    yearly: 66,
    features: ['Everything in Plus', 'Up to 6 people', 'Shared budget'],
    action: 'Choose Family',
  },
];

/** Placeholder quotes, labeled as samples on the page. Replace with real reviews before launch. */
export const SAMPLE_TESTIMONIALS = [
  {
    quote:
      'I was paying for two music plans at the same time and had no idea. One evening with Subly and that was fixed.',
    role: 'Freelance designer',
  },
  {
    quote: 'The yearly renewals used to ambush me. Now I see them a month out and decide before the charge, not after.',
    role: 'Parent of three',
  },
  {
    quote: 'Our software costs finally sit on one screen. The price history alone changed how we renew.',
    role: 'Studio owner',
  },
];

export const FAQ = [
  {
    question: 'Do I have to connect my bank?',
    answer:
      'No. You add subscriptions yourself, so Subly never sees your bank login, your card number or your other spending.',
  },
  {
    question: 'Can Subly cancel a subscription for me?',
    answer:
      'Not directly. Subly shows you what to cancel and when it renews. You cancel with the service, then mark it cancelled in Subly so your totals stay right.',
  },
  {
    question: 'How are yearly and quarterly plans counted?',
    answer:
      'Your monthly spending averages them out, so a $120 yearly plan counts as $10 a month. The calendar and budget use the real charge on its real date.',
  },
  {
    question: 'What happens when a price goes up?',
    answer:
      'Edit the price and Subly keeps the old one in the history. Past payments stay correct, and you can see how much each increase adds.',
  },
  {
    question: 'Which currencies can I use?',
    answer:
      'Nine, including US dollars, euros, pounds and yen. Each subscription can have its own currency, and totals are shown in the one you choose.',
  },
  {
    question: 'Where is my data stored?',
    answer:
      'This version keeps everything in your browser. You can export or delete it at any time from Settings. The one outside request is for a logo, when you add a service by its website.',
  },
];
