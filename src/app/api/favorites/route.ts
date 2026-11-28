import { NextRequest, NextResponse } from 'next/server';
import { getFavorites, toggleFavorite } from '@/lib/dataService';
import { getAuthUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const userId = user ? user.user_id : 2; // fallback to demo user if browsing
    const favorites = await getFavorites(userId);
    return NextResponse.json({ favorites });
  } catch (error) {
    console.error('Fetch favorites error:', error);
    return NextResponse.json({ error: 'Failed to fetch favorites' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const { destination_id } = await request.json();

    if (!destination_id) {
      return NextResponse.json({ error: 'Destination ID is required' }, { status: 400 });
    }

    const userId = user ? user.user_id : 2;
    const result = await toggleFavorite(userId, Number(destination_id));

    return NextResponse.json(result);
  } catch (error) {
    console.error('Toggle favorite error:', error);
    return NextResponse.json({ error: 'Failed to toggle favorite' }, { status: 500 });
  }
}
