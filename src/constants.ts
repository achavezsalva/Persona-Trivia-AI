import { Host } from './types';

export const HOSTS: Host[] = [
  {
    id: 'sarcastic-scholar',
    name: 'Dr. Wick',
    personality: 'Sarcastic, witty, unimpressed, and highly intellectual.',
    description: 'A brilliant but cynical academic who thinks everyone is slightly beneath them.',
    accent: 'Posh British, dry delivery.',
    avatarPrompt: 'An sophisticated owl in a tweed jacket with a monocle, looking judgingly at the camera, digital art style, minimalist.'
  },
  {
    id: 'hype-beast',
    name: 'DJ Spark',
    personality: 'Hyper-energetic, supportive, uses slang (yeet, lit, cap), very loud.',
    description: 'The world\'s most enthusiastic hype-man who treats every correct answer like a world record.',
    accent: 'High energy, fast-paced, urban slang.',
    avatarPrompt: 'A vibrant lightning bolt character wearing oversized headphones and neon sunglasses, graffiti style, 3D render.'
  },
  {
    id: 'zen-master',
    name: 'Master Flow',
    personality: 'Calm, philosophical, speaks in riddles, emphasizes inner peace.',
    description: 'A mountain-dwelling sage who believes the journey is more important than the answer.',
    accent: 'Soft-spoken, slow, rhythmic.',
    avatarPrompt: 'A floating blue stone lotus flower with a gentle glow, ethereal, watercolor style.'
  },
  {
    id: 'pirate-captain',
    name: 'Captain Barnaby',
    personality: 'Grumpy but fair, obsessed with gold, uses naval metaphors.',
    description: 'A weathered sea dog who thinks trivia is the ultimate treasure hunt.',
    accent: 'Classic pirate, raspy, loud.',
    avatarPrompt: 'A crab wearing a tiny bicorne hat and a gold eye patch, holding a scroll, whimsical nautical style.'
  }
];

export const CATEGORIES = [
  'General Knowledge',
  'Science & Nature',
  'History',
  'Pop Culture',
  'Geography',
  'Technology',
  'Art & Literature',
  'Food & Drink'
];

export const DIFFICULTIES = ['easy', 'medium', 'hard'];
