import { StoryContent } from '../types/story';

export const DEFAULT_STORY: StoryContent = {
  id: 'default-2027',
  myName: 'Me',
  herName: 'My Love',
  nickname: '',
  anniversaryDate: '',

  welcomeIntro: "Before the year begins, there's something I want you to know...",
  welcomeSubline: 'My 2027 begins with you.',

  letterIntro: 'I have something to tell you...',
  loveLetter: `Hey my love,

Another year is beginning, and if there's one thing I know for sure, it's that I want you beside me through all of it.

Thank you for being a part of my life, for the little moments, the laughs, the memories and everything that makes us us.

I don't know what 2027 has waiting for us, but I know I want to experience it with you.

You are my favourite part of every year.

I love you. ❤️`,

  wishesTitle: 'Three Wishes For You',
  wishes: [
    "May every dream you've been holding close finally come true.",
    'May your days be filled with happiness, peace and endless smiles.',
    'May you always remember how special and loved you are.',
  ],

  promisesTitle: 'My Three Promises To You',
  promises: [
    'I promise to keep choosing you, every single day.',
    'I promise to stand beside you through your good days and difficult days.',
    'I promise to keep creating beautiful memories with you.',
  ],

  toastHeadline: "Here's to another year of us.",
  toastSubline: 'To more memories, more laughter, more adventures and more love.',

  lanternCaptions: [
    'One of my favourite memories with you.',
    'A moment I wish I could relive.',
    'And many more memories to come.',
  ],
  photos: [],

  futureHeadline: '2027... I have so many little dreams with you.',
  futurePlans: [
    'More adventures together.',
    'More random pictures and silly moments.',
    'More reasons to fall in love with you every day.',
  ],

  finalHeadline: 'YOU ARE MY 2027 ❤️',
  finalSubline: 'Every wish, every promise, every dream...\n\nThey all lead back to you.',
  finalClosing: 'Happy New Year, My Love.',
  finalSignatureLine: "Here's to another year of us.",

  settings: {
    musicEnabled: true,
    sfxEnabled: true,
    fireworksEnabled: true,
    floatingHeartsEnabled: true,
    animationIntensity: 'magical',
    musicUrl: null,
    musicFileName: null,
  },
  updatedAt: new Date().toISOString(),
};
