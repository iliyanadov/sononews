import { XScraperAdapter } from '@sononews/shared';
import { BlipbirdAdapter } from './blipbird.adapter';
import { MockXScraperAdapter } from './mock.adapter';
import { TwitterAPIIoAdapter } from './twitterapiio.adapter';

let scraperInstance: XScraperAdapter | null = null;

export function getScraper(): XScraperAdapter {
  if (scraperInstance) {
    return scraperInstance;
  }

  const apiKey = process.env.TWITTER_API_KEY;

  const blipbirdKey = process.env.SONONEWS_BLIPBIRD_KEY?.trim();
  if (process.env.USE_MOCK_SCRAPER !== 'false') {
    scraperInstance = new MockXScraperAdapter();
  } else if (blipbirdKey) {
    scraperInstance = new BlipbirdAdapter(blipbirdKey);
  } else if (apiKey) {
    scraperInstance = new TwitterAPIIoAdapter(apiKey);
  } else {
    console.log('No live scraper key configured, using mock data');
    scraperInstance = new MockXScraperAdapter();
  }

  return scraperInstance;
}

export { MockXScraperAdapter, TwitterAPIIoAdapter };
export type { ScrapedPost, XScraperAdapter } from './types';
