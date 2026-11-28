import { NextRequest, NextResponse } from 'next/server';
import { getTrips, createTrip } from '@/lib/dataService';
import { getAuthUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const trips = await getTrips(user ? user.user_id : undefined);
    return NextResponse.json({ trips });
  } catch (error) {
    console.error('Fetch trips error:', error);
    return NextResponse.json({ error: 'Failed to fetch trips' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json();

    const {
      trip_name,
      start_date,
      end_date,
      budget,
      number_of_travelers,
      destinations,
      estimated_expenses
    } = body;

    const newTrip = await createTrip({
      user_id: user ? user.user_id : 2,
      trip_name,
      start_date,
      end_date,
      budget: Number(budget) || 0,
      number_of_travelers: Number(number_of_travelers) || 1,
      destinations: destinations || [],
      estimated_expenses: estimated_expenses || {
        accommodation: 0,
        transport: 0,
        food: 0,
        activities: 0,
        total: 0
      }
    });

    return NextResponse.json({ trip: newTrip, message: 'Trip created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Create trip error:', error);
    return NextResponse.json({ error: 'Failed to create trip' }, { status: 500 });
  }
}
