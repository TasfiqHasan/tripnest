import { NextRequest, NextResponse } from 'next/server';
import { getDestinations, createDestination } from '@/lib/dataService';
import { getAuthUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const district_id = searchParams.get('district_id');
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const division = searchParams.get('division');

    const destinations = await getDestinations({
      district_id: district_id ? Number(district_id) : undefined,
      category: category || undefined,
      search: search || undefined,
      division: division || undefined
    });

    return NextResponse.json({ destinations, count: destinations.length });
  } catch (error) {
    console.error('Destinations fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch destinations' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const body = await request.json();
    const destination = await createDestination(body);
    return NextResponse.json({ destination, message: 'Destination created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Create destination error:', error);
    return NextResponse.json({ error: 'Failed to create destination' }, { status: 500 });
  }
}
