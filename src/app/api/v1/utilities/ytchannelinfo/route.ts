import { NextResponse } from 'next/server';
import { z } from 'zod';

import { getEnv } from '@/lib/env';
import { getRedisClient } from '@/lib/redis';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const YT_CHANNEL_INFO_REDIS_KEY = 'utilities:ytchannelinfo';

const ytChannelInfoSchema = z.object({
  logo: z.string().url(),
  name: z.string().min(1),
  totalSubscribers: z.number().int().nonnegative(),
  link: z.string().url(),
});

export async function GET() {
  try {
    getEnv();
    const redis = await getRedisClient();
    const cachedValue = await redis.get(YT_CHANNEL_INFO_REDIS_KEY);

    if (!cachedValue) {
      return NextResponse.json(
        {
          success: false,
          message: 'YouTube channel info not found',
        },
        { status: 404 }
      );
    }

    const parsedJson = JSON.parse(cachedValue);
    const channelInfo = ytChannelInfoSchema.parse(parsedJson);

    return NextResponse.json(
      {
        success: true,
        message: 'YouTube channel info fetched successfully',
        data: channelInfo,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/v1/utilities/ytchannelinfo failed', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Unable to fetch YouTube channel info at the moment',
      },
      { status: 500 }
    );
  }
}
