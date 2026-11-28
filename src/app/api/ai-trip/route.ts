import { NextRequest, NextResponse } from 'next/server';
import { saveAITrip } from '@/lib/dataService';
import { getAuthUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json();
    const { budget, travel_days, interests, destination_preference } = body;

    const days = Number(travel_days) || 3;
    const numBudget = Number(budget) || 15000;
    const preference = destination_preference || "Sylhet & Sreemangal";
    const userInterests = interests || "Nature, Photography, Food";

    // Generate smart structured itinerary tailored for Bangladesh tourism
    const dailyBudget = Math.round(numBudget / days);
    const dayPlans = [];

    const sampleLocations = preference.toLowerCase().includes('sajek') || preference.toLowerCase().includes('hill')
      ? {
          base: "Sajek Valley & Khagrachhari",
          stay: "Resort RungRang or Megh Kabbo in Ruilui Para",
          activities: [
            ["Early morning Jeep (Chander Gari) escort from Dighinala to Sajek", "Check-in at valley-view eco cottage", "Sunset view from Ruilui Para Helipad"],
            ["Sunrise above the sea of clouds from Konglak Para peak", "Trek to Lusai tribal heritage village", "Barbecue dinner beside bonfire in the chill breeze"],
            ["Visit Alutila Mysterious Cave with bamboo flame torches", "Take a dip in cold cascading waters of Risang Waterfall", "Return journey to Dhaka via Khagrachhari town"]
          ]
        }
      : preference.toLowerCase().includes('cox') || preference.toLowerCase().includes('beach') || preference.toLowerCase().includes('martin')
      ? {
          base: "Cox's Bazar & Inani Coast",
          stay: "Sea-facing beach resort at Kolatoli or Marine Drive Eco-Lodge",
          activities: [
            ["Morning arrival & check-in", "Afternoon swim at Laboni Point beach", "Fresh seafood fry dinner at Sugandha Beach market"],
            ["Scenic open-jeep drive down 80km Marine Drive", "Explore coral formations at Inani beach", "Himchari hill climb for Bay of Bengal panoramic view"],
            ["Speedboat or cruise to Saint Martin's Coral Island", "Coconut water & coral beach stroll at Chera Dwip", "Return to Cox's Bazar town for souvenir shopping"]
          ]
        }
      : preference.toLowerCase().includes('haor') || preference.toLowerCase().includes('sylhet')
      ? {
          base: "Sylhet & Tanguar Haor / Sreemangal",
          stay: "Luxury Houseboat on Tanguar Haor / Sreemangal Tea Resort",
          activities: [
            ["Boarding the traditional luxury wooden houseboat at Tahirpur", "Cruising through the emerald waters of Tanguar Haor sanctuary", "Swimming in the clear blue Jadukata river"],
            ["Visit Shimul Bagan & Barikka Tila border viewpoint", "Traditional lunch with freshly caught haor fish & duck roast", "Sunset photography across the vast water horizon"],
            ["Tour to Sreemangal tea estates & Lawachara Rainforest", "Sip the famous Seven-Layer tea at Nilkantha Tea Cabin", "Evening return journey"]
          ]
        }
      : {
          base: "Sundarbans & Bagerhat Heritage",
          stay: "Forest tourist cruise vessel / Royal Tiger eco-camp",
          activities: [
            ["Boarding forest cruiser from Khulna/Mongla port", "Silent engine cruise through narrow mangrove canals", "Spotting spotted deer and saltwater crocodiles"],
            ["Watchtower walk at Kotka Wildlife Sanctuary", "Jamtoli sea beach walk inside the mangrove periphery", "Bonfire and traditional dinner on cruise deck"],
            ["Visit the 15th century UNESCO World Heritage 60 Dome Mosque in Bagerhat", "Explore shrine of Khan Jahan Ali", "Return to Khulna"]
          ]
        };

    for (let i = 1; i <= days; i++) {
      const actIndex = (i - 1) % sampleLocations.activities.length;
      dayPlans.push({
        day: i,
        title: `Day ${i}: Exploring ${sampleLocations.base}`,
        activities: sampleLocations.activities[actIndex],
        meals: "Traditional Bangladeshi breakfast (Paratha/Luchi & Egg), Haor/Local fish curry lunch, evening tea & local delicacies.",
        stay: sampleLocations.stay,
        estimated_cost: dailyBudget
      });
    }

    const generatedItinerary = {
      summary: `Tailored ${days}-Day Itinerary for ${sampleLocations.base} designed for a budget of BDT ${numBudget.toLocaleString()}. Focusing on: ${userInterests}.`,
      total_estimated_budget: numBudget,
      base_location: sampleLocations.base,
      days: dayPlans,
      travel_tips: [
        "Carry valid National ID (NID) or Passport for border and hill tract security checkposts.",
        "Book Chander Gari (4WD jeeps) or Houseboats in advance during peak season (November - March).",
        "Keep local currency cash handy; rural spots in haors and hill tracts may have limited ATM coverage.",
        "Always respect local tribal cultures, avoid loud music at night in nature sanctuaries, and dispose of plastic responsibly."
      ]
    };

    // Save AI trip to database
    const savedRecord = await saveAITrip({
      user_id: user ? user.user_id : 'guest',
      budget: numBudget,
      travel_days: days,
      interests: userInterests,
      destination_preference: preference,
      generated_itinerary: generatedItinerary
    });

    return NextResponse.json({
      ai_trip: savedRecord,
      itinerary: generatedItinerary
    });
  } catch (error) {
    console.error('AI Trip generation error:', error);
    return NextResponse.json({ error: 'Failed to generate AI trip plan' }, { status: 500 });
  }
}
