import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getScraper } from '../src/services/scraper';

process.env.USE_MOCK_SCRAPER = 'false';
process.env.TWITTER_API_KEY = 'legacy';
process.env.SONONEWS_BLIPBIRD_KEY = ' new ';
const scraper = getScraper();

test('live mode fetches one timeline by handle and excludes the pinned post', async t => {
  const post = { id: '42', text: 'news', createdAt: '2026-03-01T00:00:00Z', likeCount: 7 };
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ status: 'success', data: { tweets: [post], pin_tweet: { id: '9' } } }));
  const rows = await scraper.fetchUserTimeline('test_user');
  assert.deepEqual(rows, [{ id: '42', text: 'news', postedAt: new Date(post.createdAt),
    likeCount: 7, mediaUrls: [] }]);
  assert.equal(fetch.mock.callCount(), 1);
  const [url, init] = fetch.mock.calls[0].arguments;
  assert.equal(String(url), 'https://api.blipbird.com/twitter/user/last_tweets?userName=test_user');
  assert.equal(new Headers(init?.headers).get('X-API-Key'), 'new');
  assert.equal(init?.redirect, 'error');
});

test('zero likes is valid but a missing post is not a zero', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ tweets: [{ id: '42', likeCount: 0 }] }));
  assert.equal(await scraper.fetchPostLikes('42'), 0);
  assert.equal(String(fetch.mock.calls[0].arguments[0]), 'https://api.blipbird.com/twitter/tweets?tweet_ids=42');
  await assert.rejects(scraper.fetchPostLikes('7'), /like count/);
});

test('HTTP failures cannot trigger legacy calls', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 429 }));
  await assert.rejects(scraper.fetchUserTimeline('demo'), /429/);
  assert.equal(fetch.mock.callCount(), 1);
});
