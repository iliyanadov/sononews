import type { ScrapedPost, XScraperAdapter } from '@sononews/shared';

interface Post {
  id: string;
  text: string;
  createdAt: string;
  likeCount?: number;
  entities?: { urls?: { expanded_url?: string }[] };
}

export class BlipbirdAdapter implements XScraperAdapter {
  constructor(private readonly key: string) {}

  private async read(path: string, params: Record<string, string>) {
    const url = new URL(path, 'https://api.blipbird.com/twitter/');
    url.search = new URLSearchParams(params).toString();
    const response = await fetch(url, {
      headers: { 'X-API-Key': this.key },
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`Blipbird ${path}: HTTP ${response.status}`);
    return await response.json() as {
      status?: string;
      data?: { tweets?: Post[] };
      tweets?: Post[];
    };
  }

  async fetchUserTimeline(username: string): Promise<ScrapedPost[]> {
    const result = await this.read('user/last_tweets', { userName: username });
    if (result.status !== 'success' || !Array.isArray(result.data?.tweets)) {
      throw new Error('Invalid timeline response');
    }
    return result.data.tweets.map(post => ({
      id: post.id,
      text: post.text,
      postedAt: new Date(post.createdAt),
      likeCount: post.likeCount ?? 0,
      mediaUrls: post.entities?.urls?.flatMap(url => url.expanded_url ? [url.expanded_url] : []) ?? [],
    }));
  }

  async fetchPostLikes(postId: string): Promise<number> {
    const result = await this.read('tweets', { tweet_ids: postId });
    const post = result.tweets?.find(item => item.id === postId);
    if (typeof post?.likeCount !== 'number') throw new Error('Missing post like count');
    return post.likeCount;
  }
}
