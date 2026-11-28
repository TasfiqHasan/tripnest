import { NextRequest, NextResponse } from 'next/server';
import { getReviews, createReview, updateReviewStatus } from '@/lib/dataService';
import { getAuthUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const destination_id = searchParams.get('destination_id');

    const reviews = await getReviews(destination_id ? Number(destination_id) : undefined);
    return NextResponse.json({ reviews });
  } catch (error) {
    console.error('Fetch reviews error:', error);
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json();
    const { destination_id, destination_name, rating, comment } = body;

    if (!destination_id || !rating || !comment) {
      return NextResponse.json({ error: 'Destination, rating, and comment are required' }, { status: 400 });
    }

    const newReview = await createReview({
      user_id: user ? user.user_id : 'traveler_guest',
      user_name: user ? user.name : 'Verified Traveler',
      destination_id: Number(destination_id),
      destination_name: destination_name || '',
      rating: Number(rating),
      comment
    });

    return NextResponse.json({ review: newReview, message: 'Review submitted successfully' }, { status: 201 });
  } catch (error) {
    console.error('Submit review error:', error);
    return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required' }, { status: 403 });
    }

    const { review_id, status } = await request.json();
    await updateReviewStatus(Number(review_id), status);

    return NextResponse.json({ message: 'Review status updated successfully' });
  } catch (error) {
    console.error('Update review error:', error);
    return NextResponse.json({ error: 'Failed to update review' }, { status: 500 });
  }
}
