import type { BillingCycle, CategoryId } from '@/types';

export interface Service {
  id: string;
  name: string;
  category: CategoryId;
  website: string;
  /** Typical US price, used to pre-fill the form. */
  price: number;
  cycle: BillingCycle;
}

/** Logos live in src/assets/logos and are matched by id. */
export const SERVICES: Service[] = [
  { id: 'netflix', name: 'Netflix', category: 'entertainment', website: 'netflix.com', price: 17.99, cycle: 'monthly' },
  { id: 'spotify', name: 'Spotify', category: 'music', website: 'spotify.com', price: 11.99, cycle: 'monthly' },
  {
    id: 'youtube',
    name: 'YouTube Premium',
    category: 'entertainment',
    website: 'youtube.com',
    price: 13.99,
    cycle: 'monthly',
  },
  {
    id: 'adobe-creative-cloud',
    name: 'Adobe Creative Cloud',
    category: 'design',
    website: 'adobe.com',
    price: 69.99,
    cycle: 'monthly',
  },
  { id: 'chatgpt-plus', name: 'ChatGPT Plus', category: 'ai', website: 'chatgpt.com', price: 20, cycle: 'monthly' },
  {
    id: 'amazon-prime',
    name: 'Amazon Prime',
    category: 'shopping',
    website: 'amazon.com',
    price: 139,
    cycle: 'yearly',
  },
  {
    id: 'disney-plus',
    name: 'Disney+',
    category: 'entertainment',
    website: 'disneyplus.com',
    price: 18.99,
    cycle: 'monthly',
  },
  {
    id: 'microsoft-365',
    name: 'Microsoft 365',
    category: 'productivity',
    website: 'microsoft.com',
    price: 99.99,
    cycle: 'yearly',
  },
  {
    id: 'apple-music',
    name: 'Apple Music',
    category: 'music',
    website: 'music.apple.com',
    price: 10.99,
    cycle: 'monthly',
  },
  { id: 'dropbox', name: 'Dropbox', category: 'storage', website: 'dropbox.com', price: 119.88, cycle: 'yearly' },
  { id: 'notion', name: 'Notion', category: 'productivity', website: 'notion.com', price: 12, cycle: 'monthly' },
  { id: 'figma', name: 'Figma', category: 'design', website: 'figma.com', price: 16, cycle: 'monthly' },
  { id: 'claude-ai', name: 'Claude Pro', category: 'ai', website: 'claude.ai', price: 20, cycle: 'monthly' },
  { id: 'github', name: 'GitHub Pro', category: 'productivity', website: 'github.com', price: 4, cycle: 'monthly' },
  { id: 'icloud', name: 'iCloud+', category: 'storage', website: 'icloud.com', price: 2.99, cycle: 'monthly' },
  {
    id: 'google-one',
    name: 'Google One',
    category: 'storage',
    website: 'one.google.com',
    price: 19.99,
    cycle: 'yearly',
  },
  {
    id: 'playstation-plus',
    name: 'PlayStation Plus',
    category: 'entertainment',
    website: 'playstation.com',
    price: 24.99,
    cycle: 'quarterly',
  },
  { id: 'hulu', name: 'Hulu', category: 'entertainment', website: 'hulu.com', price: 11.99, cycle: 'monthly' },
  {
    id: 'apple-tv-plus',
    name: 'Apple TV+',
    category: 'entertainment',
    website: 'tv.apple.com',
    price: 12.99,
    cycle: 'monthly',
  },
  {
    id: 'paramount-plus',
    name: 'Paramount+',
    category: 'entertainment',
    website: 'paramountplus.com',
    price: 7.99,
    cycle: 'monthly',
  },
  {
    id: 'crunchyroll',
    name: 'Crunchyroll',
    category: 'entertainment',
    website: 'crunchyroll.com',
    price: 7.99,
    cycle: 'monthly',
  },
  {
    id: 'twitch',
    name: 'Twitch Turbo',
    category: 'entertainment',
    website: 'twitch.tv',
    price: 11.99,
    cycle: 'monthly',
  },
  { id: 'slack', name: 'Slack Pro', category: 'productivity', website: 'slack.com', price: 8.75, cycle: 'monthly' },
  { id: 'zoom', name: 'Zoom', category: 'productivity', website: 'zoom.us', price: 16.99, cycle: 'monthly' },
  { id: 'todoist', name: 'Todoist', category: 'productivity', website: 'todoist.com', price: 48, cycle: 'yearly' },
  {
    id: '1password',
    name: '1Password',
    category: 'productivity',
    website: '1password.com',
    price: 35.88,
    cycle: 'yearly',
  },
  { id: 'nordvpn', name: 'NordVPN', category: 'productivity', website: 'nordvpn.com', price: 59.88, cycle: 'yearly' },
  { id: 'duolingo', name: 'Duolingo', category: 'other', website: 'duolingo.com', price: 95.99, cycle: 'yearly' },
  { id: 'strava', name: 'Strava', category: 'health', website: 'strava.com', price: 79.99, cycle: 'yearly' },
];

export const serviceById = (id: string | undefined) => SERVICES.find((service) => service.id === id);
