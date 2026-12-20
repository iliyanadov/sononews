import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getScraper, MockXScraperAdapter } from '../src/services/scraper';

test('the mock switch still wins over both keys', () => {
  process.env.USE_MOCK_SCRAPER = 'true';
  process.env.TWITTER_API_KEY = 'old';
  process.env.SONONEWS_BLIPBIRD_KEY = 'new';
  assert.ok(getScraper() instanceof MockXScraperAdapter);
});
