// app/lib/image.ts
import { createImageUrlBuilder } from '@sanity/image-url';
import type { SanityImageSource } from '@sanity/image-url';
import { sanityConfig } from './sanity.client';

// Create the builder using the shared configuration
const builder = createImageUrlBuilder(sanityConfig);

// The urlFor function needs the image source
export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}