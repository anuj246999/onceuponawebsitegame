// GrimDate™ Game State Module
// Tracks all player progression, stats, and decisions

export type Act = 1 | 2 | 3;
export type Ending = 'codependent' | 'ghosted' | 'possessed' | 'void' | 'eternal' | 'escape' | 'sacrifice' | 'redemption';

export interface SwipeRecord {
  profileId: string;
  direction: 'left' | 'right';
  timestamp: number;
}

export interface GameState {
  // Player profile
  playerName: string;
  causeOfDeath: string;
  decompositionStage: string;
  hauntingStyle: string;
  dealbreaker: string;

  // Progression
  act: Act;
  swipeHistory: SwipeRecord[];
  matchList: string[];
  ectoplasm: number;
  sanity: number; // 0–100
  corruptionLevel: number; // 0–5
  sessionStartTime: number;

  // Endings
  endingFlags: Record<string, boolean>;
  unlockedEndings: Ending[];

  // UI state
  currentScreen: 'intro' | 'death' | 'profile-creation' | 'swiping' | 'chat' | 'transition' | 'ending' | 'gallery';
  glitchActive: boolean;
  ghostedProfiles: string[];
  chasesWon: number;
  chasesLost: number;
}

const DEFAULT_STATE: GameState = {
  playerName: 'Freshly Deceased',
  causeOfDeath: '',
  decompositionStage: '',
  hauntingStyle: '',
  dealbreaker: '',
  act: 1,
  swipeHistory: [],
  matchList: [],
  ectoplasm: 0,
  sanity: 100,
  corruptionLevel: 0,
  sessionStartTime: Date.now(),
  endingFlags: {},
  unlockedEndings: [],
  currentScreen: 'intro',
  glitchActive: false,
  ghostedProfiles: [],
  chasesWon: 0,
  chasesLost: 0,
};

const STORAGE_KEY = 'grimdate_state';

type Listener = () => void;
const listeners: Listener[] = [];

let state: GameState = loadState();

function loadState(): GameState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_STATE, ...JSON.parse(saved) };
    }
  } catch {
    // corrupt save, start fresh
  }
  return { ...DEFAULT_STATE, sessionStartTime: Date.now() };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage unavailable
  }
}

function notify() {
  listeners.forEach(fn => fn());
}

export const GameStore = {
  get: (): Readonly<GameState> => state,

  subscribe(fn: Listener): () => void {
    listeners.push(fn);
    return () => {
      const idx = listeners.indexOf(fn);
      if (idx !== -1) listeners.splice(idx, 1);
    };
  },

  update(patch: Partial<GameState>) {
    state = { ...state, ...patch };
    saveState();
    notify();
  },

  swipe(profileId: string, direction: 'left' | 'right') {
    const record: SwipeRecord = { profileId, direction, timestamp: Date.now() };
    const newHistory = [...state.swipeHistory, record];
    const newEctoplasm = state.ectoplasm + (direction === 'right' ? 15 : 5);
    const newSanity = Math.max(0, state.sanity - (direction === 'right' ? 3 : 1));
    const newMatches = direction === 'right' ? [...state.matchList, profileId] : state.matchList;

    // Check Act I → II transition (after 8 swipes)
    const shouldTransition = newHistory.length >= 8 && state.act === 1;
    const newAct: Act = shouldTransition ? 2 : state.act;
    const newCorruption = shouldTransition ? 1 : state.corruptionLevel;

    state = {
      ...state,
      swipeHistory: newHistory,
      ectoplasm: newEctoplasm,
      sanity: newSanity,
      matchList: newMatches,
      act: newAct,
      corruptionLevel: newCorruption,
      ghostedProfiles: direction === 'left' ? [...state.ghostedProfiles, profileId] : state.ghostedProfiles,
    };
    saveState();
    notify();

    return { shouldTransition, newAct };
  },

  drainSanity(amount: number) {
    state = { ...state, sanity: Math.max(0, state.sanity - amount) };
    saveState();
    notify();
  },

  addEctoplasm(amount: number) {
    state = { ...state, ectoplasm: state.ectoplasm + amount };
    saveState();
    notify();
  },

  setScreen(screen: GameState['currentScreen']) {
    state = { ...state, currentScreen: screen };
    saveState();
    notify();
  },

  unlockEnding(ending: Ending) {
    if (!state.unlockedEndings.includes(ending)) {
      state = { ...state, unlockedEndings: [...state.unlockedEndings, ending] };
      saveState();
      notify();
    }
  },

  reset() {
    state = { ...DEFAULT_STATE, sessionStartTime: Date.now() };
    localStorage.removeItem(STORAGE_KEY);
    notify();
  },

  getSessionTime(): string {
    const elapsed = Math.floor((Date.now() - state.sessionStartTime) / 1000);
    const m = Math.floor(elapsed / 60).toString().padStart(2, '0');
    const s = (elapsed % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  },

  computeEnding(): Ending {
    const { swipeHistory, sanity, ghostedProfiles, matchList } = state;
    const rightSwipes = swipeHistory.filter(s => s.direction === 'right').length;
    const leftSwipes = swipeHistory.filter(s => s.direction === 'left').length;

    if (ghostedProfiles.length >= leftSwipes * 0.7 && leftSwipes > 4) return 'ghosted';
    if (rightSwipes >= 6 && sanity < 30) return 'possessed';
    if (sanity <= 0) return 'void';
    if (matchList.length >= 5) return 'codependent';
    if (rightSwipes <= 2) return 'escape';
    return 'eternal';
  },
};

// Profile data
export interface Profile {
  id: string;
  name: string;
  age: string; // "Deceased" or "427 (looks 25)"
  archetype: string;
  bio: string;
  interests: string[];
  dealbreaker: string;
  emoji: string;
  riskLevel: 'low' | 'medium' | 'high' | 'impossible';
  act: 1 | 2;
  color: string; // accent color for card
  rejectLine: string; // what they say when ghosted
  matchLine: string; // what they say on match
}

export const PROFILES: Profile[] = [
  // Act I
  {
    id: 'zombie-barista',
    name: 'Zara',
    age: '27 (Deceased 3 months)',
    archetype: 'Zombie Barista',
    bio: 'Brains only. No decaf. ☕💀 I make the best cortado this side of the Styx. Yes, I do bite. That\'s a feature, not a bug.',
    interests: ['Single-origin neurons', 'Latte art', 'Early morning shambles'],
    dealbreaker: 'Decaf drinkers. Also, cowards.',
    emoji: '🧟‍♀️',
    riskLevel: 'low',
    act: 1,
    color: 'ectoplasm',
    rejectLine: '"Oh wow. So I walked all the way here... for nothing. Cool."',
    matchLine: '"You swiped right. Interesting. You taste brave."',
  },
  {
    id: 'ghost-influencer',
    name: 'Chad',
    age: '24 (Haunting since 2021)',
    archetype: 'Ghost Influencer',
    bio: '500k followers alive, 12 in the afterlife 😢 GRWM to haunt your ex\'s apartment. Not sponsored (nobody can see the links).',
    interests: ['Aesthetic melting', 'Unboxing coffins', 'Brand deals with the void'],
    dealbreaker: 'People who don\'t believe in ghosts. The irony is lost on me.',
    emoji: '👻',
    riskLevel: 'low',
    act: 1,
    color: 'soul',
    rejectLine: '"Don\'t worry. I\'ll be back. I\'m literally incapable of leaving."',
    matchLine: '"Omg you swiped! Can I put this in my haunting vlog?"',
  },
  {
    id: 'skeleton-dj',
    name: 'DJ Ribcage',
    age: 'Timeless (Born 1987, died 2019, vibing forever)',
    archetype: 'Skeleton DJ',
    bio: 'Drop the bass, drop the flesh, drop the existential pretense. 🦴🎵 I only play at funerals now. The tips are terrible but the ambiance is unmatched.',
    interests: ['Bone-rattling bass', 'Dancing (interpretive)', 'Collecting vertebrae'],
    dealbreaker: 'Anyone who says they \'love to laugh.\' Red flag in any dimension.',
    emoji: '💀',
    riskLevel: 'medium',
    act: 1,
    color: 'bone',
    rejectLine: '"I\'ll play a sad song. My entire ribcage is now a sad song."',
    matchLine: '"We match! *sick drop* Also I lost my jaw. Can you help me find it?"',
  },
  {
    id: 'cursed-doll',
    name: 'Annabelinda',
    age: 'Made in 1887. Cursed in 1923.',
    archetype: 'Cursed Doll',
    bio: 'Looking for my original owner\'s great-great-grandchild. It\'s not a threat. Or is it? 🪆 I\'m told I have "unsettling eyes." I prefer "penetrating."',
    interests: ['Porcelain care', 'Staring contests', 'Being left in boxes'],
    dealbreaker: 'Attics. And people who sleep with both eyes closed.',
    emoji: '🪆',
    riskLevel: 'high',
    act: 1,
    color: 'corruption',
    rejectLine: '"Wise choice. Unwise execution. I\'m already under your bed."',
    matchLine: '"You chose me. How... delightfully naive."',
  },
  {
    id: 'vampire-therapist',
    name: 'Dr. Vlad',
    age: '387',
    archetype: 'Vampire Therapist',
    bio: 'I\'ve been practicing therapy since 1700. Yes I have a PhD. No, my subjects didn\'t always survive the dissertation defense. 🧛 "How does that make you feel?" — Me, right before everything goes wrong.',
    interests: ['Active listening', 'Neck examinations', 'Long-term commitment'],
    dealbreaker: 'Garlic breath. Also emotional unavailability. Projection.',
    emoji: '🧛',
    riskLevel: 'medium',
    act: 1,
    color: 'gore',
    rejectLine: '"Interesting. You reject intimacy. Let\'s unpack that. Also I\'m outside your window."',
    matchLine: '"Our first session is free. The subsequent ones cost blood."',
  },
  {
    id: 'mermaid-siren',
    name: 'Lorelei',
    age: 'Ancient',
    archetype: 'Drowned Siren',
    bio: 'They say I lure sailors to their deaths. That\'s so reductive. I lure EVERYONE to their deaths. Equal opportunity haunting. 🧜‍♀️ Very good swimmer.',
    interests: ['Nautical disasters', 'Collecting waterlogged phones', 'Harmonics'],
    dealbreaker: 'Non-swimmers. Too easy.',
    emoji: '🧜‍♀️',
    riskLevel: 'high',
    act: 1,
    color: 'ectoplasm',
    rejectLine: '"The ocean remembers your choice. It will not be kind."',
    matchLine: '"Oh good. You swim, right? Right? ...Doesn\'t matter."',
  },
  {
    id: 'poltergeist',
    name: 'Polly',
    age: '19 (Frozen in rage)',
    archetype: 'Passive-Aggressive Poltergeist',
    bio: 'Fine. I\'m fine. Everything is FINE. 🌪️ I just rearranged your furniture because I FELT LIKE IT. I don\'t even want to talk about it.',
    interests: ['Slamming doors (non-violently)', 'Moving small objects meaningfully', 'Unresolved trauma'],
    dealbreaker: '"It\'s just a prank." No. It is not.',
    emoji: '💨',
    riskLevel: 'medium',
    act: 1,
    color: 'soul',
    rejectLine: '"Fine. Fine. I\'ll just... *vase falls* Nothing. That was an accident."',
    matchLine: '"You swiped right. I didn\'t expect that. I\'m... [17 plates break simultaneously]"',
  },
  {
    id: 'headless-horseman',
    name: 'Dullahan',
    age: 'Ageless (Head age: 34)',
    archetype: 'The Dullahan',
    bio: 'Looking for someone to lose their head over. Literally. I\'ve been carrying mine under my arm for 400 years. Great for hands-free calls. 🎃 My interests include: galloping, dramatic entrances, and basic decapitation-free dates.',
    interests: ['Equestrian sports', 'Hat shopping (complicated)', 'Headbanging (ironic)'],
    dealbreaker: 'People who are too attached to their heads.',
    emoji: '🎃',
    riskLevel: 'medium',
    act: 1,
    color: 'bone',
    rejectLine: '"My head fell off when I saw your decision. Metaphorically. Also literally."',
    matchLine: '"We\'ve matched. I\'d tip my hat but... you understand."',
  },
  // Act II profiles
  {
    id: 'revenant',
    name: 'Mordecai',
    age: 'Risen',
    archetype: 'The Revenant',
    bio: 'I only match if you wronged someone who looked like me. No pressure. 🩸 I\'m very patient. I\'ve been waiting 200 years. I can wait a little longer.',
    interests: ['Grudges', 'Long walks on revenge', 'Justice (terrifying)'],
    dealbreaker: 'People with clear consciences. I can\'t relate.',
    emoji: '⚰️',
    riskLevel: 'high',
    act: 2,
    color: 'gore',
    rejectLine: '"You made a mistake. Not this. Before. You know what you did."',
    matchLine: '"Interesting. You matched. Don\'t you want to know why?"',
  },
  {
    id: 'banshee-ex',
    name: 'Aoife',
    age: 'She stopped counting',
    archetype: 'Banshee Ex',
    bio: 'REPLY WITHIN 10 SECONDS OR I WILL SCREAM. Not a metaphor. I will literally scream. I\'ve been described as "intense" but I prefer "passionate." 😱',
    interests: ['Immediate responses', 'Keening', 'Very loud music'],
    dealbreaker: 'Read receipts without replies. I will find you.',
    emoji: '😱',
    riskLevel: 'high',
    act: 2,
    color: 'corruption',
    rejectLine: '"AAAAAAAAAAAAAAAAAAAAA—"',
    matchLine: '"FINALLY. Text me back. NOW. I\'m serious. NOW."',
  },
  {
    id: 'reapers-apprentice',
    name: 'The Apprentice',
    age: 'N/A',
    archetype: "The Reaper's Apprentice",
    bio: 'You cannot swipe left on me. The algorithm forbids it. This isn\'t a choice. This was always going to happen. ⚫ Please don\'t cry. It\'s embarrassing for both of us.',
    interests: ['Inevitability', 'Scythe maintenance', 'Existential closure'],
    dealbreaker: 'Resistance.',
    emoji: '⚫',
    riskLevel: 'impossible',
    act: 2,
    color: 'void',
    rejectLine: '"You can try."',
    matchLine: '"I\'ve been waiting for you specifically. We need to talk about your file."',
  },
];
