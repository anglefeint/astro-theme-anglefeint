import type { catalog } from './catalog.mjs';
import type { Messages } from './messages';
import type { HelpStation, HelpFeature } from '../project/schema';
export type HelpMessages = Omit<typeof catalog.en.messages.help, 'player' | 'stations'> & {
  player: Partial<Messages['music']>;
  stations: Partial<
    Record<
      HelpStation,
      {
        name?: string;
        features?: Record<string, Partial<Pick<HelpFeature, 'title' | 'description' | 'href'>>>;
      }
    >
  >;
};
