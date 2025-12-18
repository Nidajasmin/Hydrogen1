// app/lib/image.ts
import { createImageUrlBuilder } from '@sanity/image-url';
import type { SanityImageSource } from '@sanity/image-url';

// Define the config directly here to ensure it's always available
const sanityConfig = {
  projectId: 'b6pi7tci',
  dataset: 'production',
};

// Create the builder using this explicit configuration
const builder = createImageUrlBuilder(sanityConfig);

// The urlFor function now only needs the image source
export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}