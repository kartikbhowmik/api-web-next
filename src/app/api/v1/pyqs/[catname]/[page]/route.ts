import { getEnv } from '@/lib/env';
import { getRedisClient } from '@/lib/redis';
import { NextResponse } from 'next/server';
// import { connectToDatabase } from '@/lib/mongodb'; // Hypothetical DB helper

export async function GET(request: Request, { params }: { params: Promise<{ catname: string; page: string }> }) {
  try {
    getEnv();
    const { catname, page } = await params;
    const pageNum = parseInt(page) || 1;
    const limit = 6;
    const skip = (pageNum - 1) * limit;

    const cacheKey = `pyqs:category:${catname}:page:${pageNum}`;
    const redis = await getRedisClient();
    
    // 1. Try to get from Redis
    const cachedValue = await redis.get(cacheKey);

    if (cachedValue) {
      return NextResponse.json({
        success: true,
        message: "PYQ sets fetched from cache",
        data: JSON.parse(cachedValue)
      });
    }

    // 2. Cache Miss: Fallback to MongoDB
    // const db = await connectToDatabase();
    // const query = catname === 'all' ? {} : { category: catname };
    
    // const [pyqSets, totalCount] = await Promise.all([
    //   db.collection('pyq_sets').find(query).skip(skip).limit(limit).toArray(),
    //   db.collection('pyq_sets').countDocuments(query)
    // ]);

    // Dummy data for structure example
    const mockData = {
      pyqSets: [], // Replace with real DB data
      pagination: {
        totalCount: 12, // Replace with totalCount
        totalPage: Math.ceil(12 / limit),
        currentPage: pageNum
      }
    };

    // 3. Save to Redis with an Expiry (TTL) - e.g., 3600 seconds (1 hour)
    // This is crucial so the cache doesn't stay stale forever
    await redis.set(cacheKey, JSON.stringify(mockData), 'EX', 3600);

    return NextResponse.json({
      success: true,
      message: "PYQ sets fetched from DB and cached",
      data: mockData
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}