// GrimDate™ Mini-Date Dialogue System
// Every line must contain a pun, morbid subversion, or meta-reference.

export type ChoiceType = 'kind' | 'rude' | 'absurd';

export interface DialogueChoice {
  type: ChoiceType;
  label: string;
  text: string; // what you say
}

export interface DialogueExchange {
  prompt: string; // NPC's opening line
  choices: [DialogueChoice, DialogueChoice, DialogueChoice]; // kind, rude, absurd
  responses: {
    kind: { text: string; sanityDelta: number; ectoplasmDelta: number; flavor: 'clingy' | 'neutral' | 'pleased' | 'glitch' };
    rude: { text: string; sanityDelta: number; ectoplasmDelta: number; flavor: 'neutral' | 'angry' | 'sad' | 'glitch' };
    absurd: { text: string; sanityDelta: number; ectoplasmDelta: number; flavor: 'neutral' | 'delighted' | 'confused' | 'glitch' };
  };
}

export interface ProfileDialogue {
  profileId: string;
  openingLine: string; // First thing they say when date starts
  isBanshee?: boolean; // Has 10-second reply timer
  exchanges: DialogueExchange[];
  closingLines: {
    goodEnding: string; // All positive choices
    badEnding: string;  // Mostly negative choices
    absurdEnding: string; // Mostly absurd choices
  };
}

export const DIALOGUES: Record<string, ProfileDialogue> = {
  'zombie-barista': {
    profileId: 'zombie-barista',
    openingLine: "You showed up. I'm... surprised. My last date was a no-show. I ate his cortado and then, um, him. Anyway. What are you drinking?",
    exchanges: [
      {
        prompt: "I noticed you're still twitching. Most of my dates stop doing that after the third sentence. Should I be concerned?",
        choices: [
          { type: 'kind', label: 'Kind', text: "I think it's charming. Like a live wire with commitment issues." },
          { type: 'rude', label: 'Rude', text: "Yes. You have a piece of someone else's elbow on your sleeve." },
          { type: 'absurd', label: 'Absurd', text: "Are you twitching in Morse code? Because that last one said 'help.'" },
        ],
        responses: {
          kind: { text: "Aw. Nobody's called me charming since I was warm. That's... ugh, why does that feel nice?", sanityDelta: -2, ectoplasmDelta: 20, flavor: 'clingy' },
          rude: { text: "That's Phillip. He was rude too. You two would have gotten along great. Past tense.", sanityDelta: -4, ectoplasmDelta: 8, flavor: 'angry' },
          absurd: { text: "...Oh my god. It IS Morse code. I had no idea. My nervous system is doing that on its own now. We need to talk to my arm.", sanityDelta: -8, ectoplasmDelta: 25, flavor: 'delighted' },
        },
      },
      {
        prompt: "I made you a latte. I had to substitute the milk. Don't ask what with. Actually — do you want to know?",
        choices: [
          { type: 'kind', label: 'Kind', text: "I trust you. That's either romantic or deeply stupid. Probably both." },
          { type: 'rude', label: 'Rude', text: "Absolutely not. I'm going to pretend this is oat milk and we'll never speak of it." },
          { type: 'absurd', label: 'Absurd', text: "Only if the answer is 'ghost tears' because that would make this the best latte in any dimension." },
        ],
        responses: {
          kind: { text: "It's ghost tears. You would have loved knowing that. You're kind of precious. I might keep you.", sanityDelta: -5, ectoplasmDelta: 15, flavor: 'clingy' },
          rude: { text: "Smart. It was ghost tears. The oat milk thing is a lie I tell myself too.", sanityDelta: -2, ectoplasmDelta: 10, flavor: 'neutral' },
          absurd: { text: "IT WAS GHOST TEARS! We're soulmates. Or we would be if I had one. Latte?", sanityDelta: -6, ectoplasmDelta: 30, flavor: 'delighted' },
        },
      },
    ],
    closingLines: {
      goodEnding: "I like you. That's terrifying. I'm going to follow you home now. Not in a threatening way. Just... I don't know how to stop.",
      badEnding: "I've had better conversations with the beans. The beans are dead. This tracks.",
      absurdEnding: "I've never met someone who made me feel so alive. Metaphorically. I'm very much still dead. Call me?",
    },
  },

  'ghost-influencer': {
    profileId: 'ghost-influencer',
    openingLine: "Oh wow, okay, you actually came! I'm filming this. Don't worry — you won't show up on camera. Ghost rules. My followers will think I'm on a solo date again. Which is fine. I'm fine.",
    exchanges: [
      {
        prompt: "I've been trying to go viral in the afterlife but it's hard when literally no one can see you. Any tips? You seem... corporeal-adjacent.",
        choices: [
          { type: 'kind', label: 'Kind', text: "Have you tried haunting someone famous? You'd get credited eventually." },
          { type: 'rude', label: 'Rude', text: "Your content is probably why the algorithm buried you. Even in death." },
          { type: 'absurd', label: 'Absurd', text: "Have you considered that you ARE the content? The invisible influencer. Brand deal with oblivion." },
        ],
        responses: {
          kind: { text: "That's... actually really good advice. I haunted a minor celebrity once but she just got prescribed new medication. Felt bad.", sanityDelta: -3, ectoplasmDelta: 18, flavor: 'pleased' },
          rude: { text: "Okay WOW. That hurt. I'm not crying. Ghosts can't cry. The ectoplasm dripping down my face is unrelated.", sanityDelta: -6, ectoplasmDelta: 5, flavor: 'sad' },
          absurd: { text: "THE INVISIBLE INFLUENCER. That's my rebrand. You just gave me a million-follower idea. In the afterlife that's like, twelve.", sanityDelta: -7, ectoplasmDelta: 28, flavor: 'delighted' },
        },
      },
      {
        prompt: "Do you think we have a connection? I'm asking for the vlog. Also personally. Mostly personally. Don't tell my followers.",
        choices: [
          { type: 'kind', label: 'Kind', text: "Definitely. The fact that I can almost see you half the time feels meaningful." },
          { type: 'rude', label: 'Rude', text: "I think you have a parasocial relationship with your own loneliness." },
          { type: 'absurd', label: 'Absurd', text: "We have a connection AND a signal. You're causing interference on my phone. That's basically marriage in ghost law." },
        ],
        responses: {
          kind: { text: "Oh no. Oh no no no. I'm developing feelings. This was NOT in the content calendar.", sanityDelta: -4, ectoplasmDelta: 20, flavor: 'clingy' },
          rude: { text: "...I need a minute. *17-second silence* Okay I looked that up and I think you're right. Do I owe my audience an apology?", sanityDelta: -3, ectoplasmDelta: 8, flavor: 'sad' },
          absurd: { text: "GHOST LAW. I didn't know that was a thing! Is it? I'm going to tell everyone it is. Thank you for this.", sanityDelta: -9, ectoplasmDelta: 32, flavor: 'delighted' },
        },
      },
    ],
    closingLines: {
      goodEnding: "I'm going to be honest, this is the best content I've ever had. Also the best date. I'm going to follow you now. Not for the vlog. Just because.",
      badEnding: "This will be a great cautionary tale video. Views through the roof. I hate that this is my life.",
      absurdEnding: "You're unhinged and I respect it. Collab when?",
    },
  },

  'skeleton-dj': {
    profileId: 'skeleton-dj',
    openingLine: "*bone rattling intensifies* Hey. Sorry. Nervous habit. Also I don't have muscles so that's just... my vibe now. You look great. I have no eyes but I can feel your presence and it's solid. 7/10.",
    exchanges: [
      {
        prompt: "What kind of music do you like? And before you answer — if you say 'I like all kinds' I will play only funeral dirges for the rest of eternity.",
        choices: [
          { type: 'kind', label: 'Kind', text: "Whatever you're playing right now. Your taste literally rattles through me." },
          { type: 'rude', label: 'Rude', text: "I like music with basslines that don't literally shake someone's femur loose." },
          { type: 'absurd', label: 'Absurd', text: "I exclusively listen to the sound of my own skeleton decomposing, so. Peer." },
        ],
        responses: {
          kind: { text: "*rib vibration escalates* That might be the nicest thing anyone's said to me. Or I'm having a skeletal episode. Hard to tell.", sanityDelta: -2, ectoplasmDelta: 18, flavor: 'pleased' },
          rude: { text: "That was my femur last week and it was FINE. I found it. Mostly.", sanityDelta: -5, ectoplasmDelta: 8, flavor: 'angry' },
          absurd: { text: "OH WE'RE THE SAME. I do that too! I call it ambient percussion and I've been trying to DJ it for three years. Let's collab.", sanityDelta: -8, ectoplasmDelta: 30, flavor: 'delighted' },
        },
      },
      {
        prompt: "I lost my jaw earlier. I found most of it. Can I ask you something deeply personal? You don't have to answer.",
        choices: [
          { type: 'kind', label: 'Kind', text: "Of course. Also I think your jaw piece is by your left radius." },
          { type: 'rude', label: 'Rude', text: "If it's about the jaw, I'd rather not." },
          { type: 'absurd', label: 'Absurd', text: "Only if I can ask you something deeply skeletal first." },
        ],
        responses: {
          kind: { text: "*Retrieves jaw* THANK YOU. Okay. The question was: do you believe love transcends flesh? And also: will you help me find my clavicle later?", sanityDelta: -3, ectoplasmDelta: 22, flavor: 'pleased' },
          rude: { text: "Fair. The jaw thing IS a lot to put on a first date. *jaw falls off again* We don't have to address this.", sanityDelta: -2, ectoplasmDelta: 10, flavor: 'neutral' },
          absurd: { text: "...I have never heard the phrase 'deeply skeletal' and I need it to be a genre immediately. Ask your question.", sanityDelta: -7, ectoplasmDelta: 28, flavor: 'delighted' },
        },
      },
    ],
    closingLines: {
      goodEnding: "I haven't had this much fun since my funeral. People cried. I played a sick drop at the coffin close. Highlight of my death.",
      badEnding: "I'm going to play a sad song. My entire ribcage is the sad song. You're welcome.",
      absurdEnding: "This was chaotic and loud and perfect. You have the energy of a dropped bass. I mean that as the highest compliment.",
    },
  },

  'cursed-doll': {
    profileId: 'cursed-doll',
    openingLine: "You came. Good. I've been watching you for several minutes. From inside that box. That's normal. Sit down. Not there. HERE. Yes. Good.",
    exchanges: [
      {
        prompt: "Tell me something true. And before you lie — I'll know. I've been cursed since 1923. I have had a lot of practice with liars.",
        choices: [
          { type: 'kind', label: 'Kind', text: "I'm genuinely a little afraid of you and I think that's appropriate." },
          { type: 'rude', label: 'Rude', text: "Your eyes just moved and I want you to know that I clocked it." },
          { type: 'absurd', label: 'Absurd', text: "I once ate an entire sleeve of crackers and told everyone I had 'just had a snack.' That's my darkest truth." },
        ],
        responses: {
          kind: { text: "...Appropriate. Yes. You are correct to be afraid. This is the most honest first sentence anyone has said to me. I am... processing.", sanityDelta: -4, ectoplasmDelta: 20, flavor: 'pleased' },
          rude: { text: "I know. I wanted to see if you'd say anything. You passed the test. Most people pretend not to notice. They regret it.", sanityDelta: -6, ectoplasmDelta: 15, flavor: 'neutral' },
          absurd: { text: "...The crackers. You confessed the crackers. I have held a grudge since 1923. You confessed crackers. I don't know what to do with you.", sanityDelta: -10, ectoplasmDelta: 30, flavor: 'confused' },
        },
      },
      {
        prompt: "I've been in seven attics. None of them ended well for the attic. Do you have an attic?",
        choices: [
          { type: 'kind', label: 'Kind', text: "I don't. But I have a very nice crawl space if you're open-minded." },
          { type: 'rude', label: 'Rude', text: "I do. You're not getting access to it. Or my address." },
          { type: 'absurd', label: 'Absurd', text: "I have a metaphorical attic. It's full of repressed memories and one raccoon. You'd probably get along." },
        ],
        responses: {
          kind: { text: "A crawl space. Interesting. You're more creative than the last eight. They all had attics. I found them anyway.", sanityDelta: -5, ectoplasmDelta: 18, flavor: 'pleased' },
          rude: { text: "I know your address. I'm telling you this so there are no surprises later. Good boundaries though. I respect it.", sanityDelta: -8, ectoplasmDelta: 10, flavor: 'neutral' },
          absurd: { text: "The raccoon. Tell me about the raccoon. I have made friends with lesser creatures in worse attics. We could form a coalition.", sanityDelta: -12, ectoplasmDelta: 35, flavor: 'confused' },
        },
      },
    ],
    closingLines: {
      goodEnding: "I have decided not to curse you. This is unprecedented. You should feel special. I do not make this decision lightly. I'll be watching.",
      badEnding: "You were not ready. Few are. I'll be under your bed if you reconsider.",
      absurdEnding: "You are chaotic in a way I find genuinely threatening. That means you win. Congratulations. I'll tell the raccoon.",
    },
  },

  'vampire-therapist': {
    profileId: 'vampire-therapist',
    openingLine: "Welcome. Please, sit. I want you to know this is a safe space. Well. Safe-adjacent. You're free to leave at any time. *door locks audibly* Let's begin. How does the afterlife make you feel?",
    exchanges: [
      {
        prompt: "I've noticed you seem guarded. Tell me — when did you first learn that emotional vulnerability leads to punishment?",
        choices: [
          { type: 'kind', label: 'Kind', text: "Probably the third time I trusted someone and they used it against me. Classic origin story." },
          { type: 'rude', label: 'Rude', text: "Is this therapy or a data harvest? I'm not funding my own unraveling." },
          { type: 'absurd', label: 'Absurd', text: "Kindergarten. Mrs. Henderson said my drawing of a sad moon was 'concerning.' She wasn't wrong." },
        ],
        responses: {
          kind: { text: "Very good. Now, how does that pattern manifest in your dating choices? Don't answer yet. I'm going to need to examine your neck first. For pulse-checking purposes.", sanityDelta: -5, ectoplasmDelta: 22, flavor: 'clingy' },
          rude: { text: "Sharp. The resistance itself is data. We'll put a pin in this. *pins something to a board that's covered in your name* So — childhood.", sanityDelta: -3, ectoplasmDelta: 10, flavor: 'neutral' },
          absurd: { text: "Mrs. Henderson. Yes. Tell me about Mrs. Henderson. Don't leave out the sad moon. The moon is very important. *leans forward significantly*", sanityDelta: -8, ectoplasmDelta: 28, flavor: 'delighted' },
        },
      },
      {
        prompt: "Our time is almost up. I've noticed several concerning patterns in your behavior today. I'd like to schedule a follow-up. It's not optional.",
        choices: [
          { type: 'kind', label: 'Kind', text: "You've actually helped. The part before the neck thing. That part was good." },
          { type: 'rude', label: 'Rude', text: "You said 'not optional' and I want to address that therapeutically." },
          { type: 'absurd', label: 'Absurd', text: "What if I just live here? In your office? In the chair? Permanently?" },
        ],
        responses: {
          kind: { text: "The neck thing IS the therapy. You'll understand in session three. Our first four sessions are free. The fifth costs blood.", sanityDelta: -6, ectoplasmDelta: 18, flavor: 'clingy' },
          rude: { text: "...That's. That's a very good point. Let's unpack my use of coercive language as an attachment style. Also you're right but you're still coming back.", sanityDelta: -4, ectoplasmDelta: 15, flavor: 'neutral' },
          absurd: { text: "You may. The chair is comfortable. I should warn you: previous clients who made that offer never left. I don't mean that literally. I mean it literally.", sanityDelta: -10, ectoplasmDelta: 30, flavor: 'glitch' },
        },
      },
    ],
    closingLines: {
      goodEnding: "I think we made real progress today. Your file is the most interesting I've had in three centuries. Don't read into that.",
      badEnding: "This session has been billed to your eternal account. The balance is your soul. Standard rates.",
      absurdEnding: "You are either extremely well-adjusted or you have transcended my diagnostic categories. Either way I'm keeping the file.",
    },
  },

  'poltergeist': {
    profileId: 'poltergeist',
    openingLine: "Hi. I'm fine. This chair isn't for you, sit in the other one. Also that glass moved by itself. I had nothing to do with it. Anyway. Hi.",
    exchanges: [
      {
        prompt: "I just want to say something isn't a big deal and I'm NOT upset about it. You showed up four minutes late. Which is fine. It's FINE.",
        choices: [
          { type: 'kind', label: 'Kind', text: "I'm sorry. I should've texted. That was inconsiderate and you deserved better." },
          { type: 'rude', label: 'Rude', text: "Four minutes is not late. Four minutes is early by dating standards." },
          { type: 'absurd', label: 'Absurd', text: "I was technically here on time. Your definition of 'here' may differ from mine." },
        ],
        responses: {
          kind: { text: "*seventeen small objects levitate and then gently set themselves back down* Oh. That's... nobody's apologized to me since 1994. I need a moment. I'm fine. These are not tears.", sanityDelta: -3, ectoplasmDelta: 25, flavor: 'pleased' },
          rude: { text: "BY DATING STANDARDS. It is NOT fine by MY standards. My standards are the only standards that matter in a 50-foot radius! *lamp wobbles*", sanityDelta: -8, ectoplasmDelta: 5, flavor: 'angry' },
          absurd: { text: "Your definition of 'here'— *long pause, furniture slightly shifts* —explain that. Right now. Slowly.", sanityDelta: -6, ectoplasmDelta: 20, flavor: 'confused' },
        },
      },
      {
        prompt: "I rearranged your furniture last week. Not because I was upset. I wasn't upset. It was just — I thought the couch looked better by the window. That's all this was.",
        choices: [
          { type: 'kind', label: 'Kind', text: "Honestly? The couch does look better there. You have an eye for space." },
          { type: 'rude', label: 'Rude', text: "You moved my furniture because you were having feelings you didn't communicate. We should talk about that." },
          { type: 'absurd', label: 'Absurd', text: "You also moved my kettle to the bathroom and I need you to know I've made peace with it." },
        ],
        responses: {
          kind: { text: "I KNOW. I've been saying that for three months but you weren't home to hear me saying it into the walls. This is validation. I love validation. Don't tell anyone.", sanityDelta: -4, ectoplasmDelta: 22, flavor: 'pleased' },
          rude: { text: "...I. Hm. That's. Technically. Okay fine. I moved the couch because I was upset. About the four minutes. That we're not talking about anymore.", sanityDelta: -5, ectoplasmDelta: 15, flavor: 'sad' },
          absurd: { text: "THE KETTLE WAS AN ACCIDENT. The bathroom has better energy! The kitchen is hostile! I stand by the kettle!", sanityDelta: -9, ectoplasmDelta: 32, flavor: 'glitch' },
        },
      },
    ],
    closingLines: {
      goodEnding: "This was fine. It was really fine. I'm not going to haunt you more than average. That's a compliment. Take it.",
      badEnding: "Fine. I'll just float here. In silence. Moving small objects. Don't worry about me.",
      absurdEnding: "I've decided you're the most chaos-tolerant person I've met. I moved your kettle back. The bathroom misses it. It said so.",
    },
  },

  'revenant': {
    profileId: 'revenant',
    openingLine: "Sit. I've been waiting 200 years for this conversation. I am very patient. Do you know why you're here? Don't answer yet. Think carefully.",
    exchanges: [
      {
        prompt: "You look like someone I used to know. Don't be alarmed. I just want to ask you some questions. About them. About what happened. Just questions.",
        choices: [
          { type: 'kind', label: 'Kind', text: "I'll answer what I can. Whatever closure you need — I want to help." },
          { type: 'rude', label: 'Rude', text: "I've never met anyone who looks like me, statistically, so I'm going to need more context." },
          { type: 'absurd', label: 'Absurd', text: "Is this a deposition? Because I'd like to request counsel before answering." },
        ],
        responses: {
          kind: { text: "...You mean that. Most people don't. Most people run. You offering to help is either noble or deeply misguided. We'll find out which.", sanityDelta: -5, ectoplasmDelta: 22, flavor: 'neutral' },
          rude: { text: "The context is: justice. The shape of it. The long walk of it. You don't need statistics. You need a conscience. Do you have one?", sanityDelta: -6, ectoplasmDelta: 12, flavor: 'neutral' },
          absurd: { text: "*200-year pause* ...You want counsel. For a conversation. That's either very wise or deeply guilty. I'm going to need to know which.", sanityDelta: -8, ectoplasmDelta: 25, flavor: 'confused' },
        },
      },
      {
        prompt: "I've waited this long. I can wait longer. But I'd rather not. Tell me — do you believe in accountability after death?",
        choices: [
          { type: 'kind', label: 'Kind', text: "Yes. I think consequences should follow us. Even here. Especially here." },
          { type: 'rude', label: 'Rude', text: "I believe in moving on. What's done is done. Even if it took 200 years." },
          { type: 'absurd', label: 'Absurd', text: "I believe in accountability but I also think 200 years of waiting is its own form of justice on you. Respectfully." },
        ],
        responses: {
          kind: { text: "Then we understand each other. Good. That simplifies the next part considerably. You're the first person to say that. I wasn't prepared for agreement.", sanityDelta: -4, ectoplasmDelta: 28, flavor: 'pleased' },
          rude: { text: "Moving on. Yes. I've heard that. Seventy-three times. From people who owed debts. None of them moved on. Their debts did, though. Here we are.", sanityDelta: -7, ectoplasmDelta: 8, flavor: 'angry' },
          absurd: { text: "...*the longest silence* ...That is. A fair point. I had not considered. That I am also. Being punished. By my own patience. Hm.", sanityDelta: -10, ectoplasmDelta: 35, flavor: 'confused' },
        },
      },
    ],
    closingLines: {
      goodEnding: "You may go. I'll be watching your progress. Positively. This is not a threat. I want you to believe that. Please believe that.",
      badEnding: "You know what you did. Or someone like you did. The patience continues.",
      absurdEnding: "You've given me something to think about for the next 200 years. I consider that a gift. Don't make me regret it.",
    },
  },

  'banshee-ex': {
    profileId: 'banshee-ex',
    isBanshee: true,
    openingLine: "YOU'RE HERE. FINALLY. Do you know how long I've been waiting? Six minutes. SIX. That's 360 seconds. I counted each one. Are you OKAY? Text me when you're okay. You're here. Okay. Good. GOOD.",
    exchanges: [
      {
        prompt: "I just want to say — and I need you to reply QUICKLY — that I'm not intense. I'm passionate. There's a difference. Reply.",
        choices: [
          { type: 'kind', label: 'Kind', text: "You're passionate. Absolutely. I can feel it in every nearby wall." },
          { type: 'rude', label: 'Rude', text: "There is a difference and you are both simultaneously." },
          { type: 'absurd', label: 'Absurd', text: "The walls are vibrating at a frequency that's technically a reply on your behalf. Does that count?" },
        ],
        responses: {
          kind: { text: "YES. THE WALLS FEEL IT TOO. Thank you. THANK YOU. Nobody gets it. Are you free forever? I mean this weekend. I mean forever. REPLY.", sanityDelta: -7, ectoplasmDelta: 20, flavor: 'clingy' },
          rude: { text: "I— BOTH? SIMULTANEOUSLY? That's— okay that's actually. Fine. I can live with that. Loosely. LOOSELY. What did you mean by simultaneously?!", sanityDelta: -9, ectoplasmDelta: 10, flavor: 'angry' },
          absurd: { text: "THE WALLS ARE MY ALLIES. They've never failed to respond. Unlike SOME people in my past. Not you. You replied. GOOD.", sanityDelta: -10, ectoplasmDelta: 28, flavor: 'glitch' },
        },
      },
      {
        prompt: "I screamed at my last partner once. Just once. For three hours. But it was JUSTIFIED. You understand, right? Right? Reply.",
        choices: [
          { type: 'kind', label: 'Kind', text: "I'm sure you had your reasons. Would you like to tell me what happened?" },
          { type: 'rude', label: 'Rude', text: "Three hours is not 'once.' Three hours is an event." },
          { type: 'absurd', label: 'Absurd', text: "Honestly I'd like to hear the scream. Like, right now. For reference." },
        ],
        responses: {
          kind: { text: "THEY READ MY MESSAGE AND DIDN'T REPLY FOR ELEVEN MINUTES. ELEVEN. Do you see? You see it now? YES? Good. I knew you'd understand. Marry me. Too fast? Reply.", sanityDelta: -8, ectoplasmDelta: 22, flavor: 'clingy' },
          rude: { text: "AN EVENT. It was an EVENT. I'm reframing it as an EVENT. That's healthy. That's growth. WHY ARE YOU MAKING ME GROW ON A DATE?!", sanityDelta: -10, ectoplasmDelta: 8, flavor: 'angry' },
          absurd: { text: "— *she screams* — *window cracks* — *birds flee* — *brief silence* — Was that helpful? I have a louder setting.", sanityDelta: -15, ectoplasmDelta: 35, flavor: 'glitch' },
        },
      },
    ],
    closingLines: {
      goodEnding: "Text me when you get home. Text me when you're near home. Text me now. I'll wait. I'm already waiting. GO.",
      badEnding: "AAAAAAAAAAAAAAA — you can go. I'll be fine. FINE. CHECK YOUR PHONE.",
      absurdEnding: "You are the first person to ask for the scream on a first date. That either means you're brave or you have no self-preservation instinct. I respect both. CALL ME.",
    },
  },

  'reapers-apprentice': {
    profileId: 'reapers-apprentice',
    openingLine: "Hello. Please sit. This was always going to happen. I've been reviewing your file. It's quite comprehensive. You made some interesting choices. We should discuss them calmly.",
    exchanges: [
      {
        prompt: "I know this feels abrupt. But you've been matched with me since before you were born. The algorithm didn't create this. It just revealed it. How does that make you feel?",
        choices: [
          { type: 'kind', label: 'Kind', text: "Honestly? A little relieved. Like something was always supposed to click into place." },
          { type: 'rude', label: 'Rude', text: "Like I'd like a second opinion from a different algorithm." },
          { type: 'absurd', label: 'Absurd', text: "Like I should've been given a loyalty card. Pre-destined customers deserve points." },
        ],
        responses: {
          kind: { text: "...That's unexpected. Most people resist. Relief suggests you've been carrying something heavy. Would you like to put it down? Permanently? I can help with that.", sanityDelta: -5, ectoplasmDelta: 30, flavor: 'neutral' },
          rude: { text: "There is no second algorithm. I am the second algorithm. And the third. We've looked into it. Please sit back down.", sanityDelta: -4, ectoplasmDelta: 15, flavor: 'neutral' },
          absurd: { text: "...Loyalty points. I'm going to write that down. That's the first time anyone has approached this with consumer logic. I find that disarming. Please continue.", sanityDelta: -10, ectoplasmDelta: 40, flavor: 'confused' },
        },
      },
      {
        prompt: "Your file notes that you've been avoiding the inevitable. I understand. Everyone does. But it would be easier if you'd just... accept this. The paperwork is already filed.",
        choices: [
          { type: 'kind', label: 'Kind', text: "What exactly are we accepting here? I'd like to understand before I sign." },
          { type: 'rude', label: 'Rude', text: "I don't sign anything without reading it. Hand over the file." },
          { type: 'absurd', label: 'Absurd', text: "Can I get it notarized? I feel like eternal fate should be notarized." },
        ],
        responses: {
          kind: { text: "Due diligence. Admirable. The paperwork covers: permanence, transcendence, and a non-disclosure agreement about what comes next. Standard boilerplate.", sanityDelta: -6, ectoplasmDelta: 25, flavor: 'neutral' },
          rude: { text: "*slides file across* Read quickly. Some of it will forget itself as you read it. That's a feature. Don't ask why.", sanityDelta: -5, ectoplasmDelta: 20, flavor: 'neutral' },
          absurd: { text: "...A notary. For eternal fate. I've been doing this for 300 years. Nobody has ever asked for a notary. I'm genuinely going to have to make some calls.", sanityDelta: -12, ectoplasmDelta: 45, flavor: 'glitch' },
        },
      },
    ],
    closingLines: {
      goodEnding: "You handled this better than most. Your file has been updated accordingly. We'll be in touch. We're always in touch.",
      badEnding: "Resistance noted. Outcome unchanged. It was nice to meet you. It was always going to be nice to meet you.",
      absurdEnding: "The notary thing. I made the calls. It's going to take three to five business eternities. I'll let you know.",
    },
  },
};
