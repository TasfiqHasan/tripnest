import { NextRequest, NextResponse } from 'next/server';
import { getDistricts } from '@/lib/dataService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const division = searchParams.get('division');

    let districts = await getDistricts();
    if (division && division !== 'All') {
      districts = districts.filter(d => d.division.toLowerCase() === division.toLowerCase());
    }

    return NextResponse.json({ districts, count: districts.length });
  } catch (error) {
    console.error('Districts fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch districts' }, { status: 500 });
  }
}
