import { NextRequest, NextResponse } from 'next/server';
import { getAITrips, saveAITrip } from '@/lib/dataService';
import { getAuthUser } from '@/lib/auth';
import { GeneratedItinerary, Language } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const history = await getAITrips(user ? user.user_id : undefined);
    return NextResponse.json({ history });
  } catch (error) {
    console.error('Fetch AI trip history error:', error);
    return NextResponse.json({ error: 'Failed to fetch AI trip history' }, { status: 500 });
  }
}

async function generateWithGemini(params: {
  budget: number;
  days: number;
  travelers: number;
  interests: string;
  preference: string;
  language: Language;
}): Promise<GeneratedItinerary | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const langInstruction = params.language === 'bn'
    ? 'Write all text values (summary, base_location, day title, activities, meals, stay, travel_tips) in natural Bengali (বাংলা).'
    : 'Write all text values in clear, engaging English.';

  const prompt = `You are TripNest AI, an expert Bangladesh travel planner covering all 64 districts.
Create a realistic ${params.days}-day Bangladesh travel itinerary for ${params.travelers} traveler(s) with a total budget of BDT ${params.budget} focusing on "${params.preference}" and interests: "${params.interests}".
${langInstruction}
Include real Bangladesh transport modes (bus/train/flight/Chander Gari/launch), authentic local dishes, realistic stays, and practical local tips (e.g., NID requirements, seasonal advice).
Return ONLY valid JSON matching this exact schema:
{
  "summary": "string",
  "total_estimated_budget": number,
  "base_location": "string",
  "days": [
    {
      "day": 1,
      "title": "string",
      "activities": ["string", "string", "string"],
      "meals": "string",
      "stay": "string",
      "estimated_cost": number
    }
  ],
  "travel_tips": ["string", "string", "string", "string"]
}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.7
          }
        })
      }
    );

    if (!res.ok) return null;
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const parsed = JSON.parse(rawText);
    if (Array.isArray(parsed?.days) && parsed.days.length > 0) {
      return {
        ...parsed,
        powered_by: 'gemini'
      };
    }
    return null;
  } catch (err) {
    console.warn('Gemini fallback triggered:', err);
    return null;
  }
}

function generateSmartFallback(params: {
  budget: number;
  days: number;
  travelers: number;
  interests: string;
  preference: string;
  language: Language;
}): GeneratedItinerary {
  const { budget, days, travelers, interests, preference, language } = params;
  const dailyBudget = Math.round(budget / days);
  const pref = preference.toLowerCase();
  const isBn = language === 'bn';

  let template: {
    base: string;
    stay: string;
    meals: string;
    activities: string[][];
  };

  if (pref.includes('sajek') || pref.includes('khagrachhari')) {
    template = isBn ? {
      base: "সাজেক ভ্যালি ও খাগড়াছড়ি",
      stay: "মেঘকাব্য / রুইলুই পাড়া ইকো কটেজ",
      meals: "পাহাড়ি চালের ভাত, বাঁশ চিকেন, পাহাড়ি কমলা ও বারবিকিউ ডিনার",
      activities: [
        ["খাগড়াছড়ি থেকে চান্দের গাড়িতে আর্মি এসকর্টে সাজেক যাত্রা", "কটেজে চেক-ইন এবং রুইলুই পাড়া ভ্রমণ", "হেলিপ্যাড থেকে মেঘের ভেলায় সূর্যাস্ত উপভোগ"],
        ["কংলাক পাড়া থেকে ভোরে সূর্যোদয় ও মেঘের সমুদ্র দর্শন", "লুসাই হেরিটেজ ভিলেজ ভ্রমণ", "সন্ধ্যায় ক্যাম্পফায়ার ও বারবিকিউ"],
        ["আলুটিলা রহস্যময় গুহা ও রিছাং ঝর্ণায় স্নান", "খাগড়াছড়ি জেলা সদরে দুপুরের খাবার", "ঢাকার উদ্দেশ্যে ফিরতি যাত্রা"]
      ]
    } : {
      base: "Sajek Valley & Khagrachhari",
      stay: "Resort RungRang or Megh Kabbo Eco Cottage in Ruilui Para",
      meals: "Jhum rice, Bamboo Chicken, fresh hill oranges, and evening hilltop BBQ.",
      activities: [
        ["Morning Chander Gari (4WD) escort from Dighinala to Sajek", "Check-in at valley-view eco cottage", "Sunset view from Ruilui Para Helipad"],
        ["Sunrise above the sea of clouds from Konglak Para peak", "Explore Lusai heritage village", "Bonfire and local barbecue dinner"],
        ["Visit Alutila Mysterious Cave with bamboo torches", "Cool dip at Risang Waterfall", "Return journey via Khagrachhari town"]
      ]
    };
  } else if (pref.includes('bandarban') || pref.includes('nilgiri') || pref.includes('nafakhum')) {
    template = isBn ? {
      base: "বান্দরবান, নীলগিরি ও নাফাখুম",
      stay: "সাইরু / নীলগিরি হিল রিসোর্ট বা থানচি ইকো লজ",
      meals: "মারমা মুন্ডি, জুমের সবজি, পাহাড়ি মুরগি ও তাজা পেঁপে",
      activities: [
        ["বান্দরবান শহরে পৌঁছে মেঘলা ও নীলাচল দর্শন", "স্বর্ণ মন্দির (বুদ্ধ ধাতু জাদি) পরিদর্শন", "সন্ধ্যায় স্থানীয় মার্কেটে ভ্রমণ"],
        ["নীলগিরি ও চিম্বুক পাহাড়ে মেঘের ভেলায় সকাল", "থানচির উদ্দেশ্যে পাহাড়ি আঁকাবাঁকা পথে যাত্রা", "সাঙ্গু নদীতে নৌভ্রমণ"],
        ["রেমাক্রি হয়ে নাফাখুম জলপ্রপাতে ট্রেকিং", "স্বচ্ছ পাহাড়ি জলে স্নান ও ফটোগ্রাফি", "বান্দরবান ফিরে রাতের কোচে যাত্রা"]
      ]
    } : {
      base: "Bandarban, Nilgiri & Thanchi",
      stay: "Nilgiri Hill Resort / Hillside Eco Lodge",
      meals: "Authentic Marma Mundi noodles, Jhum vegetables, and hill-style chicken curry.",
      activities: [
        ["Explore Nilachal clouds viewpoint & Meghla Tourist Complex", "Visit Golden Temple (Buddha Dhatu Jadi)", "Evening stroll at Bandarban local craft market"],
        ["Early morning scenic drive to Chimbuk & Nilgiri peak", "Descend to Thanchi along winding mountain roads", "Engine boat cruise up the emerald Sangu River"],
        ["Guided trek from Remakri to majestic Nafakhum Waterfall", "River swimming & nature photography", "Return to Bandarban town for overnight coach"]
      ]
    };
  } else if (pref.includes('cox') || pref.includes('martin') || pref.includes('beach') || pref.includes('kuakata')) {
    template = isBn ? {
      base: "কক্সবাজার ও সেন্ট মার্টিন প্রবাল দ্বীপ",
      stay: "মেরিন ড্রাইভ সী-ভিউ রিসোর্ট ও সেন্ট মার্টিন বিচ কটেজ",
      meals: "রূপচাঁদা মাছ ভাজা, সামুদ্রিক কাঁকড়া, বার্মিজ আচার ও তাজা ডাব",
      activities: [
        ["কক্সবাজার পৌঁছে লাবণী ও সুগন্ধা সৈকতে বিচ ওয়াচিং", "সৈকত মার্কেটে সামুদ্রিক মাছ ভাজা ডিনার", "সমুদ্রতীরে রাতের হাঁটাহাঁটি"],
        ["৮০ কিমি মেরিন ড্রাইভ ধরে ইনানী ও হিমছড়ি ঝর্ণা ভ্রমণ", "পাটুয়ারটেক পাথুরে সৈকতে সূর্যাস্ত", "রাতের বিশ্রাম"],
        ["টেকনাফ থেকে জাহাজে সেন্ট মার্টিন প্রবাল দ্বীপে যাত্রা", "ছেঁড়া দ্বীপে প্রবাল ও নীল জলরাশি উপভোগ", "নারকেল বাগানের মাঝে সাইক্লিং ও বিচ বারবিকিউ"]
      ]
    } : {
      base: "Cox's Bazar, Marine Drive & Saint Martin's",
      stay: "Marine Drive Sea-View Resort & Coral Beach Eco-Cottage",
      meals: "Crispy Rupchanda Fry, grilled red snapper BBQ, fresh green coconut, and Burmese pickles.",
      activities: [
        ["Morning arrival & check-in near Kolatoli", "Afternoon swim at Laboni Point beach", "Fresh seafood dinner at Sugandha Beach market"],
        ["Scenic open-jeep drive along 80km Marine Drive", "Explore coral boulders at Inani & Patuartek Beach", "Himchari hill climb for sunset panorama"],
        ["Cruise ship voyage to Saint Martin's Coral Island", "Boat trip to Chera Dwip & snorkeling", "Beachfront seafood BBQ under starry skies"]
      ]
    };
  } else if (pref.includes('haor') || pref.includes('sylhet') || pref.includes('sreemangal')) {
    template = isBn ? {
      base: "সিলেট, টাঙ্গুয়ার হাওর ও শ্রীমঙ্গল",
      stay: "টাঙ্গুয়ার হাওর বিলাসবহুল হাউসবোট / শ্রীমঙ্গল টি রিসোর্ট",
      meals: "হাওরের তাজা বোয়াল-চিতল মাছ, সাতকরা মাংস ও নীলকণ্ঠ সাত রঙের চা",
      activities: [
        ["তাহিরপুর ঘাট থেকে লাক্সারি হাউসবোটে যাত্রা", "টাঙ্গুয়ার হাওরের স্বচ্ছ জলে নৌভ্রমণ ও ওয়াচটাওয়ার দর্শন", "যাদুকাটা নদী ও বারিক্কা টিলায় সূর্যাস্ত"],
        ["বসন্তের শিমুল বাগান ও লাকমাছড়া ঝর্ণা ভ্রমণ", "হাউসবোটে স্থানীয় হাঁসের মাংস ও হাওরের মাছ ভোজ", "রাতের আকাশ ও জ্যোৎস্না উপভোগ"],
        ["সিলেট রাতারগুল সোয়াম্প ফরেস্ট ও জাফলং ভ্রমণ", "শ্রীমঙ্গলের চা বাগান ও লাউয়াছড়া রেইনফরেস্ট", "সাত রঙের চা পান ও ফিরতি যাত্রা"]
      ]
    } : {
      base: "Sylhet, Tanguar Haor & Sreemangal",
      stay: "Luxury Wooden Houseboat on Tanguar Haor / Sreemangal Tea Resort",
      meals: "Fresh haor fish (Boal/Chital), Shatkora beef curry, duck roast, and Nilkantha 7-Layer Tea.",
      activities: [
        ["Board traditional wooden houseboat at Tahirpur", "Cruise across Tanguar Haor wetland sanctuary", "Swim in crystal-clear Jadukata River below Barikka Tila"],
        ["Visit Shimul Bagan & Lakmachhara stream", "Cruise Ratargul Freshwater Swamp Forest by country boat", "Sunset tea-garden walk in Sreemangal"],
        ["Morning wildlife trail in Lawachara National Park", "Taste famous Seven-Layer Tea", "Evening train/bus return to Dhaka"]
      ]
    };
  } else if (pref.includes('tetulia') || pref.includes('panchagarh') || pref.includes('rangpur') || pref.includes('dinajpur') || pref.includes('bogura')) {
    template = isBn ? {
      base: "উত্তরবঙ্গ ঐতিহ্য ও তেঁতুলিয়া কাঞ্চনজঙ্ঘা",
      stay: "তেঁতুলিয়া ডাকবাংলো / দিনাজপুর পর্যটন মোটেল",
      meals: "বগুড়ার শাহী দই, কাটারিভোগ চালের খিচুড়ি ও তেঁতুলিয়ার অর্গানিক চা",
      activities: [
        ["ভোরের আলোয় তেঁতুলিয়া থেকে হিমালয়ের কাঞ্চনজঙ্ঘা দর্শন", "বাংলাবান্ধা জিরো পয়েন্ট ও সমতলের চা বাগান", "মহানন্দা নদীর তীরে বিকেল"],
        ["দিনাজপুরের কান্তজিউ পোড়ামাটির মন্দির পরিদর্শন", "রামসাগর জাতীয় উদ্যানে ভ্রমণ", "ঐতিহাসিক তাজহাট রাজবাড়ি"],
        ["প্রাচীন পুণ্ড্রনগরী মহাস্থানগড় ও জাদুঘর ভ্রমণ", "বগুড়ার আসল দই ও মিষ্টি স্বাদ গ্রহণ", "ঢাকায় ফিরতি যাত্রা"]
      ]
    } : {
      base: "North Bengal Heritage & Tetulia Kanchenjunga",
      stay: "Tetulia Eco Lodge / Dinajpur Parjatan Motel",
      meals: "Bogura Shahi Doi, Kataribhog rice khichuri, and organic Tetulia green tea.",
      activities: [
        ["Dawn viewing of Mount Kanchenjunga from Tetulia", "Walk through flatland organic tea estates & BanglaBandha Zero Point", "Sunset along Mahananda Riverbank"],
        ["Admire terracotta reliefs at 18th-century Kantajew Temple", "Picnic & walk at Ramsagar National Park", "Explore Tajhat Palace Museum in Rangpur"],
        ["Tour 3rd-century BC Mahasthangarh citadel & museum in Bogura", "Taste authentic Bogura Doi", "Evening return journey"]
      ]
    };
  } else {
    template = isBn ? {
      base: preference || "সুন্দরবন ও বাগেরহাট ঐতিহ্য",
      stay: "সুন্দরবন ট্যুরিস্ট ক্রুজ ভেসেল / ইকো রিসোর্ট",
      meals: "চুইঝাল মাংস, গলদা চিংড়ি, সুন্দরবনের খাঁটি মধু ও ভুনা খিচুড়ি",
      activities: [
        ["খুলনা/মোংলা ঘাট থেকে ফরেস্ট ক্রুজারে যাত্রা", "করমজল বন্যপ্রাণী কেন্দ্র ও ম্যানগ্রোভ ট্রেইল", "নিরিবিলি খালের ভেতর দিয়ে নৌকা ভ্রমণ"],
        ["কটকা অভয়ারণ্যে ওয়াচটাওয়ার থেকে চিত্রা হরিণ ও প্রকৃতি দর্শন", "জামতলা সমুদ্র সৈকতে হাঁটা", "ক্রুজ ডেকে রাতের খাবার"],
        ["ইউনেস্কো বিশ্ব ঐতিহ্য বাগেরহাটের ষাট গম্বুজ মসজিদ পরিদর্শন", "খান জাহান আলীর মাজার ও দীঘি দেখা", "পদ্মা সেতু হয়ে ঢাকায় প্রত্যাবর্তন"]
      ]
    } : {
      base: preference || "Sundarbans & Bagerhat Heritage",
      stay: "Forest Tourist Cruise Vessel / Royal Eco-Camp",
      meals: "Khulna Chui Jhal curry, fresh Golda prawn, wild Sundarbans honey, and deck BBQ.",
      activities: [
        ["Board forest cruiser from Khulna/Mongla port", "Silent cruise through narrow mangrove creeks", "Spot spotted deer and crocodiles at Karamjol"],
        ["Watchtower wildlife trek at Kotka Sanctuary", "Walk Jamtola secluded mangrove beach", "Traditional dinner under stars on cruise deck"],
        ["Visit 15th-century UNESCO Sixty Dome Mosque in Bagerhat", "Explore Khan Jahan Ali shrine", "Return via Padma Bridge"]
      ]
    };
  }

  const dayPlans = [];
  for (let i = 1; i <= days; i++) {
    const actIndex = (i - 1) % template.activities.length;
    dayPlans.push({
      day: i,
      title: isBn ? `দিন ${i}: ${template.base} অন্বেষণ` : `Day ${i}: Exploring ${template.base}`,
      activities: template.activities[actIndex],
      meals: template.meals,
      stay: template.stay,
      estimated_cost: dailyBudget
    });
  }

  return {
    summary: isBn
      ? `${travelers} জন ভ্রমণকারীর জন্য ${template.base}-এ ${days} দিনের বিশেষ ভ্রমণ সূচি (বাজেট: ৳${budget.toLocaleString()})। আগ্রহ: ${interests}`
      : `Tailored ${days}-Day Itinerary for ${template.base} (${travelers} traveler${travelers > 1 ? 's' : ''}) within BDT ${budget.toLocaleString()}. Focus: ${interests}.`,
    total_estimated_budget: budget,
    base_location: template.base,
    powered_by: 'smart-engine',
    days: dayPlans,
    travel_tips: isBn
      ? [
          "পার্বত্য চট্টগ্রাম ও সীমান্তবর্তী এলাকায় ভ্রমণের জন্য মূল জাতীয় পরিচয়পত্র (NID) বা পাসপোর্ট সাথে রাখুন।",
          "শীতকাল ও সরকারি ছুটির দিনে (নভেম্বর–মার্চ) চান্দের গাড়ি, হাউসবোট ও রিসোর্ট আগে থেকে বুকিং করুন।",
          "হাওর ও দুর্গম পাহাড়ি এলাকায় এটিএম সুবিধা সীমিত, তাই পর্যাপ্ত নগদ টাকা সাথে রাখুন।",
          "স্থানীয় সংস্কৃতি ও প্রকৃতির প্রতি শ্রদ্ধাশীল থাকুন এবং কোথাও প্লাস্টিক বর্জ্য ফেলবেন না।"
        ]
      : [
          "Carry valid National ID (NID) or Passport for Hill Tracts and border security checkposts.",
          "Book Chander Gari (4WD jeeps), houseboats, and resorts ahead during peak season (Nov–Mar).",
          "Keep sufficient cash in BDT; ATM coverage is limited in remote haor and hill areas.",
          "Respect indigenous cultures and keep nature sanctuaries plastic-free."
        ]
  };
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json();
    const {
      budget,
      travel_days,
      number_of_travelers,
      interests,
      destination_preference,
      language
    } = body;

    const days = Math.max(1, Math.min(14, Number(travel_days) || 3));
    const numBudget = Math.max(1000, Number(budget) || 15000);
    const travelers = Math.max(1, Number(number_of_travelers) || 2);
    const preference = destination_preference || "Sylhet & Sreemangal";
    const userInterests = interests || "Nature, Photography, Food";
    const lang: Language = language === 'bn' ? 'bn' : 'en';

    const geminiResult = await generateWithGemini({
      budget: numBudget,
      days,
      travelers,
      interests: userInterests,
      preference,
      language: lang
    });

    const generatedItinerary =
      geminiResult ||
      generateSmartFallback({
        budget: numBudget,
        days,
        travelers,
        interests: userInterests,
        preference,
        language: lang
      });

    const savedRecord = await saveAITrip({
      user_id: user ? user.user_id : 'guest',
      budget: numBudget,
      travel_days: days,
      interests: userInterests,
      destination_preference: preference,
      language: lang,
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
