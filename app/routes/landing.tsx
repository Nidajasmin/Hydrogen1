// app/routes/landing.tsx
import {useLoaderData} from 'react-router-dom';
import {urlFor} from '~/lib/image';

/* ---------------- TYPES ---------------- */

// Type for the full response from the Sanity API
type SanityApiResponse<T> = {
  result: T;
};

type SanityAsset = {
  _type: 'sanity.imageAsset';
  _id: string;
  url: string;
};

type SanityImage = {
  asset?: SanityAsset;
};

type ProductItem = {
  title?: string;
  price?: number;
  image?: SanityImage;
};

type LandingData = {
  heroHeading?: string;
  heroSubHeading?: string;
  heroImage?: SanityImage;
  featuredProducts?: ProductItem[];
  recommendedProducts?: ProductItem[];
};

/* ---------------- LOADER ---------------- */

export async function loader() {
  console.log('>>> Inside the loader function (using native fetch)');

  const projectId = 'b6pi7tci';
  const dataset = 'production';
  const token = "skeiRd0J9wlNWb0MsPvrD2DKIYZ2Sq0E4K7N2R4Mj3cHyvAmgjLcK8J4V7uzPFPoBEPjuPbu67vGwEgJDeVFogxzi5YnBLDQcK3SFvv87CPM5rsBaR8HCoHW7XYh4bgj7HIr9iQJyhAFGtgMRaNF7QxjZWirYqlNEPMcot4vQBpdWeywJpfT";

  const query = encodeURIComponent(`
    *[_type == "landingPage"][0]{
      heroHeading,
      heroSubHeading,
      heroImage{asset->{_id, url}},
      featuredProducts[]{
        title,
        price,
        image{asset->{_id, url}}
      },
      recommendedProducts[]{
        title,
        price,
        image{asset->{_id, url}}
      }
    }
  `);

  const url = `https://${projectId}.api.sanity.io/v2021-10-21/data/query/${dataset}?query=${query}`;

  try {
    console.log('>>> Attempting to fetch data from Sanity with native fetch...');
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Sanity API error: ${response.status} ${response.statusText}`);
    }

    // Tell TypeScript that the JSON response has a 'result' property of type 'LandingData'
    const { result: landing } = await response.json() as SanityApiResponse<LandingData>;
    
    console.log('>>> Successfully fetched landing data:', landing);
    
    // DEBUG: Log the image URLs
    if (landing.heroImage?.asset?.url) {
      console.log('>>> Hero image URL:', landing.heroImage.asset.url);
    }
    
    landing.featuredProducts?.forEach((item, index) => {
      if (item.image?.asset?.url) {
        console.log(`>>> Featured product ${index} image URL:`, item.image.asset.url);
      }
    });
    
    landing.recommendedProducts?.forEach((item, index) => {
      if (item.image?.asset?.url) {
        console.log(`>>> Recommended product ${index} image URL:`, item.image.asset.url);
      }
    });
    
    return { landing };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    console.error('!!! Error fetching from Sanity:', errorMessage);
    return { landing: null, error: errorMessage };
  }
}

/* ---------------- PAGE ---------------- */

export default function LandingPage() {
  // Add a type assertion to ensure TypeScript knows the shape of the data
  const data = useLoaderData() as {landing: LandingData | null, error?: string};
  const {landing, error} = data;

  if (error) {
    return <div className="p-10 text-red-500">Error: {error}</div>;
  }

  if (!landing) {
    return <div className="p-10">No landing data found. Have you published content in Sanity?</div>;
  }

  return (
    <div className="space-y-16">

      {/* HERO */}
      <section className="relative">
        {landing.heroImage?.asset?.url && (
          <img
            // Try using the direct URL first
            src={landing.heroImage.asset.url}
            className="w-full h-[70vh] object-cover"
            alt="Hero"
            onError={(e) => {
              // If direct URL fails, try using urlFor
              const target = e.target as HTMLImageElement;
              if (urlFor && landing.heroImage) {
                target.src = urlFor(landing.heroImage).width(1200).url();
              }
            }}
          />
        )}

        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 text-white">
          <h1 className="text-4xl font-bold">{landing.heroHeading}</h1>
          <p className="mt-4 text-lg">{landing.heroSubHeading}</p>
        </div>
      </section>

      {/* FEATURED */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 px-8">
        {landing.featuredProducts?.map((item: ProductItem, i: number) => (
          <div key={i} className="border p-4">
            {item.image?.asset?.url && (
              <img
                // Try using the direct URL first
                src={item.image.asset.url}
                className="h-48 w-full object-cover"
                alt={item.title || 'Featured Product'}
                onError={(e) => {
                  // If direct URL fails, try using urlFor
                  const target = e.target as HTMLImageElement;
                  if (urlFor && item.image) {
                    target.src = urlFor(item.image).width(400).url();
                  }
                }}
              />
            )}
            <h3 className="mt-2 font-semibold">{item.title}</h3>
            <p>${item.price}</p>
          </div>
        ))}
      </section>

      {/* RECOMMENDED */}
      <section className="px-8">
        <h2 className="text-2xl font-bold mb-6">You Might Also Like</h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {landing.recommendedProducts?.map((item: ProductItem, i: number) => (
            <div key={i} className="border p-3">
              {item.image?.asset?.url && (
                <img
                  // Try using the direct URL first
                  src={item.image.asset.url}
                  className="h-40 w-full object-cover"
                  alt={item.title || 'Recommended Product'}
                  onError={(e) => {
                    // If direct URL fails, try using urlFor
                    const target = e.target as HTMLImageElement;
                    if (urlFor && item.image) {
                      target.src = urlFor(item.image).width(300).url();
                    }
                  }}
                />
              )}
              <h4 className="mt-2">{item.title}</h4>
              <p>${item.price}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}