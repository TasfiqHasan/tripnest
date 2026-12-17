import { NextRequest, NextResponse } from 'next/server';
import { getTrips, createTrip, updateTrip, deleteTrip } from '@/lib/dataService';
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
      packing_checklist,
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
      packing_checklist: packing_checklist || [],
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

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { trip_id, ...updates } = body;
    if (!trip_id) {
      return NextResponse.json({ error: 'trip_id is required' }, { status: 400 });
    }
    const updated = await updateTrip(Number(trip_id), updates);
    if (!updated) {
      return NextResponse.json({ error: 'Trip not found' }, { status: 404 });
    }
    return NextResponse.json({ trip: updated });
  } catch (error) {
    console.error('Update trip error:', error);
    return NextResponse.json({ error: 'Failed to update trip' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tripId = searchParams.get('trip_id');
    if (!tripId) {
      return NextResponse.json({ error: 'trip_id is required' }, { status: 400 });
    }
    await deleteTrip(Number(tripId));
    return NextResponse.json({ message: 'Trip deleted successfully' });
  } catch (error) {
    console.error('Delete trip error:', error);
    return NextResponse.json({ error: 'Failed to delete trip' }, { status: 500 });
  }
}
