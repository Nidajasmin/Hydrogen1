import {useLoaderData} from 'react-router-dom';
import {useState, useRef} from 'react';
import {urlFor} from '~/lib/image';

/* ---------------- TYPES ---------------- */

type SanityAsset = {
  _id: string;
  url: string;
};

type SanityImage = {
  asset?: SanityAsset;
};

type Product = {
  title?: string;
  price?: number;
  description?: string;
  images?: SanityImage[];
};

/* ---------------- LOADER ---------------- */

export async function loader() {
  const projectId = 'b6pi7tci';
  const dataset = 'production';
  const token =
    "skeiRd0J9wlNWb0MsPvrD2DKIYZ2Sq0E4K7N2R4Mj3cHyvAmgjLcK8J4V7uzPFPoBEPjuPbu67vGwEgJDeVFogxzi5YnBLDQcK3SFvv87CPM5rsBaR8HCoHW7XYh4bgj7HIr9iQJyhAFGtgMRaNF7QxjZWirYqlNEPMcot4vQBpdWeywJpfT";

  const query = encodeURIComponent(`
    *[_type == "landingPage"][0]{
      heroHeading,
      heroSubHeading,
      heroImage{asset->{_id,url}},
      products[]{
        title,
        price,
        description,
        images[]{asset->{_id,url}}
      }
    }
  `);

  const res = await fetch(
    `https://${projectId}.api.sanity.io/v2021-10-21/data/query/${dataset}?query=${query}`,
    {
      headers: {Authorization: `Bearer ${token}`},
    }
  );

  const {result} = await res.json();
  return {landing: result};
}

/* ---------------- PAGE ---------------- */

export default function LandingPage() {
  const {landing} = useLoaderData() as any;

  if (!landing?.products?.length) {
    return <div className="p-10">No products found</div>;
  }

  const productRef = useRef<HTMLDivElement>(null);

  const [mainProduct, setMainProduct] = useState<Product>(
    landing.products[0]
  );
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const otherProducts = landing.products.filter(
    (p: Product) => p !== mainProduct
  );

  const handleRecommendedClick = (product: Product) => {
    setMainProduct(product);
    setSelectedImageIndex(0);

    setTimeout(() => {
      productRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 100);
  };

  // Format description as paragraphs or points without lines
  const formatDescription = (description?: string) => {
    if (!description) return null;
    
    // Split description by sentences
    const sentences = description.match(/[^.!?]+[.!?]+/g) || [];
    
    // If there are multiple sentences, format as bullet points
    if (sentences.length > 1) {
      return (
        <div className="space-y-2">
          {sentences.map((sentence, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="text-gray-400 mt-1">•</span>
              <p className="text-gray-700">{sentence}</p>
            </div>
          ))}
        </div>
      );
    }
    
    // If single sentence, just display as paragraph
    return <p className="text-gray-700">{description}</p>;
  };

  return (
    <div className="space-y-20">

      {/* HERO */}
      <section className="relative w-full h-[80vh] overflow-hidden">
        {landing.heroImage?.asset && (
          <img
            src={urlFor(landing.heroImage).width(1800).url()}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-center">
          <div>
            <h1 className="text-4xl font-bold">{landing.heroHeading}</h1>
            <p className="mt-3 text-lg">{landing.heroSubHeading}</p>
          </div>
        </div>
      </section>

      {/* MAIN PRODUCT */}
      <section
        ref={productRef}
        className="max-w-6xl mx-auto px-8 grid md:grid-cols-2 gap-10 scroll-mt-28"
      >
        {/* IMAGES - REVERTED TO ORIGINAL */}
        <div className="flex gap-4">
          <div className="flex flex-col gap-2">
            {mainProduct.images?.map((img, i) => (
              <button
                key={i}
                onClick={() => setSelectedImageIndex(i)}
                className={`w-14 h-14 border rounded overflow-hidden ${
                  i === selectedImageIndex ? 'border-black' : 'border-gray-200'
                }`}
              >
                <img
                  src={urlFor(img).width(100).height(100).url()}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>

          <div className="max-h-[420px] overflow-hidden rounded-lg">
            {mainProduct.images?.[selectedImageIndex]?.asset && (
              <img
                src={urlFor(mainProduct.images[selectedImageIndex])
                  .width(420)
                  .url()}
                className="object-contain max-h-[420px]"
              />
            )}
          </div>
        </div>

        {/* DETAILS */}
        <div className="space-y-5">
          <h2 className="text-3xl font-bold">{mainProduct.title}</h2>
          <p className="text-xl">${mainProduct.price}</p>

          {/* USING NEW DESCRIPTION FORMATTING */}
          <div className="py-4">
            {formatDescription(mainProduct.description)}
          </div>

          <div className="flex gap-2">
            {['XS', 'S', 'M', 'L', 'XL'].map((s) => (
              <button
                key={s}
                className="w-10 h-10 border hover:bg-gray-100"
              >
                {s}
              </button>
            ))}
          </div>

          <button className="w-full bg-black text-white py-3">
            Add to Cart
          </button>
        </div>
      </section>

      {/* YOU MAY ALSO LIKE - SMALLER CARDS */}
      <section className="max-w-7xl mx-auto px-8">
        <h2 className="text-2xl font-semibold text-center mb-8">
          You Might Also Like
        </h2>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {otherProducts.map((item: Product, i: number) => (
            <button
              key={i}
              onClick={() => handleRecommendedClick(item)}
              className="text-center group"
            >
              <div className="aspect-square overflow-hidden rounded-lg">
                {item.images?.[0]?.asset && (
                  <img
                    src={urlFor(item.images[0]).width(200).url()}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                )}
              </div>
              <h3 className="mt-2 text-xs font-medium truncate">{item.title}</h3>
              <p className="text-xs">${item.price}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}