export type AnimationIntensity = 'gentle' | 'balanced' | 'magical';

export interface StoryPhoto {
  id: string;
  /** Data URL (local preview/IndexedDB) or public HTTPS URL (Supabase Storage). */
  url: string;
  caption: string;
  /** Whether this photo is featured inside one of the 3 Scene 6 lanterns. */
  featured?: boolean;
  /** Original filename for creator convenience. */
  name?: string;
}

export interface StorySettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  fireworksEnabled: boolean;
  floatingHeartsEnabled: boolean;
  animationIntensity: AnimationIntensity;
  musicUrl: string | null;
  musicFileName: string | null;
}

export interface StoryContent {
  id: string;
  myName: string;
  herName: string;
  nickname: string;
  anniversaryDate: string;

  welcomeIntro: string;
  welcomeSubline: string;

  letterIntro: string;
  loveLetter: string;

  wishesTitle: string;
  wishes: [string, string, string];

  promisesTitle: string;
  promises: [string, string, string];

  toastHeadline: string;
  toastSubline: string;

  lanternCaptions: [string, string, string];
  photos: StoryPhoto[];

  futureHeadline: string;
  futurePlans: [string, string, string];

  finalHeadline: string;
  finalSubline: string;
  finalClosing: string;
  finalSignatureLine: string;

  settings: StorySettings;
  updatedAt: string;
}
