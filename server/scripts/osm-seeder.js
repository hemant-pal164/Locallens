/**
 * LocalLens — OpenStreetMap Auto-Seeder
 *
 * Fetches real place data from OpenStreetMap's Overpass API for any city
 * and seeds it directly into the LocalLens database.
 *
 * Usage:
 *   node scripts/osm-seeder.js --city="New Delhi" --country="India" --radius=15000
 *   node scripts/osm-seeder.js --city="Mumbai" --radius=10000
 *   node scripts/osm-seeder.js --city="London" --country="UK" --radius=8000
 *
 * Options:
 *   --city      City name (required)
 *   --country   Country name (optional, improves geocoding accuracy)
 *   --radius    Search radius in meters (default: 10000 = 10km)
 *   --limit     Max places per category (default: 50)
 *   --dry-run   Print what would be inserted without saving
 */

require('dotenv').config();
const fetch = require('node-fetch');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

// ─── Setup ───────────────────────────────────────────────────────────────────
const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

// ─── Parse CLI args ──────────────────────────────────────────────────────────
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace('--', '').split('=');
    return [k, v];
  })
);

const CITY = args.city || args.City;
const COUNTRY = args.country || args.Country || '';
const RADIUS = parseInt(args.radius || '10000');
const LIMIT = parseInt(args.limit || '50');
const DRY_RUN = 'dry-run' in args;

if (!CITY) {
  console.error('❌  Usage: node scripts/osm-seeder.js --city="City Name" [--country="Country"] [--radius=10000] [--dry-run]');
  process.exit(1);
}

// ─── OSM Tag → Category mapping ──────────────────────────────────────────────
const CATEGORY_QUERIES = [
  {
    category: 'Restaurants',
    icon: '🍽️',
    osmFilters: ['amenity=restaurant', 'amenity=fast_food'],
    priceLevel: 2,
  },
  {
    category: 'Cafés',
    icon: '☕',
    osmFilters: ['amenity=cafe'],
    priceLevel: 1,
  },
  {
    category: 'Takeout Places',
    icon: '🥡',
    osmFilters: ['amenity=fast_food', 'amenity=food_court'],
    priceLevel: 1,
  },
  {
    category: 'Doctors',
    icon: '🩺',
    osmFilters: ['amenity=doctors', 'healthcare=doctor'],
    priceLevel: 3,
  },
  {
    category: 'Hospitals',
    icon: '🏥',
    osmFilters: ['amenity=hospital'],
    priceLevel: 4,
  },
  {
    category: 'Clinics',
    icon: '🏨',
    osmFilters: ['amenity=clinic', 'healthcare=clinic'],
    priceLevel: 2,
  },
  {
    category: 'Pharmacies',
    icon: '💊',
    osmFilters: ['amenity=pharmacy'],
    priceLevel: 2,
  },
  {
    category: 'Tourist Attractions',
    icon: '🏛️',
    osmFilters: [
      'tourism=museum',
      'tourism=attraction',
      'tourism=viewpoint',
      'historic=monument',
      'historic=memorial',
      'historic=castle',
      'tourism=gallery',
      'tourism=theme_park',
      'leisure=park',
    ],
    priceLevel: 2,
  },
  {
    category: 'Grocery Stores',
    icon: '🛒',
    osmFilters: ['shop=supermarket', 'shop=grocery', 'shop=convenience'],
    priceLevel: 2,
  },
  {
    category: 'Banks',
    icon: '🏦',
    osmFilters: ['amenity=bank', 'amenity=atm'],
    priceLevel: 1,
  },
];

// ─── Geocode city → lat/lng ───────────────────────────────────────────────────
async function geocodeCity(city, country) {
  const q = country ? `${city}, ${country}` : city;
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1`;
  console.log(`🌍  Geocoding "${q}"...`);

  const res = await fetch(url, {
    headers: { 'User-Agent': 'LocalLens-Seeder/1.0' },
  });
  const data = await res.json();

  if (!data.length) throw new Error(`Could not geocode "${q}". Try a different city name.`);

  const { lat, lon, display_name } = data[0];
  console.log(`📍  Found: ${display_name}\n    lat=${lat} lng=${lon}`);
  return { lat: parseFloat(lat), lng: parseFloat(lon) };
}

// ─── Overpass API query ───────────────────────────────────────────────────────
async function fetchOSMPlaces(lat, lng, radiusMeters, osmFilters) {
  // Build Overpass union query for all filters
  const nodeQueries = osmFilters.map((f) => {
    const [key, val] = f.split('=');
    return `node["${key}"="${val}"](around:${radiusMeters},${lat},${lng});`;
  }).join('\n  ');

  const wayQueries = osmFilters.map((f) => {
    const [key, val] = f.split('=');
    return `way["${key}"="${val}"](around:${radiusMeters},${lat},${lng});`;
  }).join('\n  ');

  const query = `[out:json][timeout:30];(${nodeQueries}${wayQueries});out body center ${LIMIT};`;

  const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
      'User-Agent': 'LocalLens-Seeder/1.0 (educational project)',
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Overpass API error: ${res.status} ${res.statusText}. ${text.slice(0, 100)}`);
  }

  const data = await res.json();
  return data.elements || [];
}

// ─── Extract clean data from OSM element ─────────────────────────────────────
function extractPlaceData(el, categoryDef, cityName, countryName) {
  const tags = el.tags || {};

  const name = tags.name || tags['name:en'] || null;
  if (!name) return null; // Skip unnamed places

  // Coordinates: nodes have lat/lon directly, ways have center
  const lat = el.lat || el.center?.lat;
  const lng = el.lon || el.center?.lon;
  if (!lat || !lng) return null;

  const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ');
  const suburb = tags['addr:suburb'] || tags['addr:neighbourhood'] || '';
  const city = tags['addr:city'] || cityName;
  const state = tags['addr:state'] || tags['addr:province'] || '';
  // Never use the listing name as the address — fall back to suburb, city, or empty string
  const address = street || suburb || '';

  const phone = tags.phone || tags['contact:phone'] || null;
  const website = tags.website || tags['contact:website'] || tags.url || null;

  // Parse opening hours (OSM format → our format)
  const openingHours = parseOSMHours(tags.opening_hours);

  // Build a description from available tags
  const descParts = [];
  if (tags.cuisine) descParts.push(`Cuisine: ${tags.cuisine.replace(';', ', ')}`);
  if (tags.description) descParts.push(tags.description);
  if (tags.speciality) descParts.push(`Speciality: ${tags.speciality}`);
  if (tags.healthcare) descParts.push(`Healthcare: ${tags.healthcare}`);
  if (tags.operator) descParts.push(`Operated by: ${tags.operator}`);
  if (tags.tourism) descParts.push(`Type: ${tags.tourism}`);
  const description = descParts.join('. ') || null;

  return {
    name: name.trim().slice(0, 200),
    description,
    address: address.trim().slice(0, 500),
    city: city.trim().slice(0, 100),
    state: state.trim().slice(0, 100),
    latitude: lat,
    longitude: lng,
    phone: phone?.slice(0, 30) || null,
    website: website?.slice(0, 500) || null,
    priceLevel: categoryDef.priceLevel,
    openingHours,
    osmId: `${el.type}/${el.id}`, // unique OSM identifier
  };
}

// ─── Parse OSM opening_hours format ──────────────────────────────────────────
function parseOSMHours(osmHours) {
  if (!osmHours) return null;

  const result = {};
  const DAY_MAP = {
    Mo: 'mon', Tu: 'tue', We: 'wed', Th: 'thu', Fr: 'fri', Sa: 'sat', Su: 'sun',
  };

  try {
    // Simple patterns: "Mo-Fr 09:00-18:00" or "Mo-Su 08:00-22:00" or "24/7"
    if (osmHours === '24/7') {
      Object.values(DAY_MAP).forEach((d) => { result[d] = '00:00-23:59'; });
      return result;
    }

    // Split by semicolon for multiple rules
    const rules = osmHours.split(';').map((r) => r.trim());
    for (const rule of rules) {
      const match = rule.match(/^([A-Za-z,\- ]+?)\s+([\d:]+)-([\d:]+)$/);
      if (!match) continue;

      const [, daysPart, start, end] = match;
      const timeStr = `${start}-${end}`;

      // Expand day ranges like Mo-Fr
      const daySegments = daysPart.split(',').map((s) => s.trim());
      for (const seg of daySegments) {
        const rangeMatch = seg.match(/^([A-Z][a-z])-([A-Z][a-z])$/);
        if (rangeMatch) {
          const [, startDay, endDay] = rangeMatch;
          const keys = Object.keys(DAY_MAP);
          const si = keys.indexOf(startDay);
          const ei = keys.indexOf(endDay);
          if (si !== -1 && ei !== -1) {
            for (let i = si; i <= ei; i++) {
              result[DAY_MAP[keys[i]]] = timeStr;
            }
          }
        } else if (DAY_MAP[seg]) {
          result[DAY_MAP[seg]] = timeStr;
        }
      }
    }
  } catch (_) {
    // If parsing fails, return null
    return null;
  }

  return Object.keys(result).length > 0 ? result : null;
}

// ─── Ensure category exists in DB ────────────────────────────────────────────
async function ensureCategory(name, icon) {
  return prisma.category.upsert({
    where: { name },
    update: { icon },
    create: { name, icon, description: `${name} found locally` },
  });
}

// ─── Main seeder ─────────────────────────────────────────────────────────────
async function main() {
  console.log('\n╔══════════════════════════════════════════════════╗');
  console.log('║       LocalLens — OpenStreetMap Auto-Seeder      ║');
  console.log('╚══════════════════════════════════════════════════╝\n');
  console.log(`📌  City    : ${CITY}`);
  console.log(`📌  Country : ${COUNTRY || '(auto-detect)'}`);
  console.log(`📌  Radius  : ${RADIUS}m (${(RADIUS / 1000).toFixed(1)}km)`);
  console.log(`📌  Limit   : ${LIMIT} per category`);
  if (DRY_RUN) console.log('🔍  DRY RUN — nothing will be saved\n');
  console.log('');

  // Step 1: Geocode the city
  const { lat, lng } = await geocodeCity(CITY, COUNTRY);
  await sleep(1000); // respect Nominatim rate limit

  let totalInserted = 0;
  let totalSkipped = 0;

  // Step 2: Loop each category
  for (const catDef of CATEGORY_QUERIES) {
    console.log(`\n🔎  Fetching ${catDef.category}...`);

    try {
      const elements = await fetchOSMPlaces(lat, lng, RADIUS, catDef.osmFilters);
      console.log(`    Found ${elements.length} OSM elements`);

      if (!DRY_RUN) {
        await ensureCategory(catDef.category, catDef.icon);
      }

      const category = DRY_RUN ? { id: 'dry' } : await prisma.category.findUnique({ where: { name: catDef.category } });

      let inserted = 0;
      let skipped = 0;

      for (const el of elements) {
        const place = extractPlaceData(el, catDef, CITY, COUNTRY);
        if (!place) { skipped++; continue; }

        if (DRY_RUN) {
          console.log(`    [DRY] Would insert: "${place.name}" @ ${place.address}`);
          inserted++;
          continue;
        }

        // Deduplicate: skip if a listing already exists within ~50m of same coords
        const existing = await prisma.listing.findFirst({
          where: {
            latitude: { gte: place.latitude - 0.0005, lte: place.latitude + 0.0005 },
            longitude: { gte: place.longitude - 0.0005, lte: place.longitude + 0.0005 },
            name: place.name,
          },
        });

        if (existing) { skipped++; continue; }

        await prisma.listing.create({
          data: {
            categoryId: category.id,
            name: place.name,
            description: place.description,
            address: place.address,
            city: place.city,
            state: place.state,
            latitude: place.latitude,
            longitude: place.longitude,
            phone: place.phone,
            website: place.website,
            priceLevel: place.priceLevel,
            openingHours: place.openingHours,
            ratingAverage: 0,
            reviewCount: 0,
          },
        });
        inserted++;
      }

      console.log(`    ✅  Inserted: ${inserted}  |  Skipped (no name/dupe): ${skipped + (elements.length - elements.length)}`);
      totalInserted += inserted;
      totalSkipped += skipped;

      // Respect Overpass rate limit — wait 2 seconds between categories
      await sleep(2000);
    } catch (err) {
      console.error(`    ❌  Error fetching ${catDef.category}: ${err.message}`);
      await sleep(3000); // longer wait on error
    }
  }

  console.log('\n╔══════════════════════════════════════════════════╗');
  console.log(`║  ✅  Done!  Inserted ${String(totalInserted).padEnd(6)} | Skipped ${String(totalSkipped).padEnd(6)}  ║`);
  console.log('╚══════════════════════════════════════════════════╝\n');

  await prisma.$disconnect();
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

main().catch((err) => {
  console.error('\n❌  Fatal error:', err.message);
  prisma.$disconnect();
  process.exit(1);
});
