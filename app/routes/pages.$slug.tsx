// app/routes/pages.$slug.tsx

import { useLoaderData } from 'react-router';
import { PortableText } from '@portabletext/react';

type SanityApiResponse = {
  result: {
    title: string;
    content: any;
  }[];
};

type LoaderData = {
  page: {
    title: string;
    content: any;
  } | null;
};

export async function loader({ params }: { params: { slug: string } }) {
  console.log('🚨 LOADER: Starting loader for slug:', params.slug);

  const projectId = 'b6pi7tci';
  const dataset = 'production';
  
  // We build the entire query as a single string, inserting the slug directly.
  // Note the quotes around the slug value: "${params.slug}"
  const query = `*[_type == "page" && slug.current == "${params.slug}"][0]{ title, content }`;
  
  // The URL is now very simple, just the base URL and the encoded query
  const url = `https://${projectId}.api.sanity.io/v2024-01-01/data/query/${dataset}?query=${encodeURIComponent(query)}`;

  console.log('🌐 LOADER: Making simple GET request to Sanity API with URL:', url);

  try {
    // A simple GET request is all we need
    const response = await fetch(url);

    if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ LOADER: Sanity API response not ok:', errorText);
        throw new Error(`Sanity API error: ${response.statusText}`);
    }
    
    const apiResponse = (await response.json()) as SanityApiResponse;
    console.log('✅ LOADER: Raw result from Sanity:', apiResponse);

    if (!apiResponse.result) { // Changed check, as this query returns a single object, not an array
      console.log('❌ LOADER: No page found. Throwing 404.');
      throw new Response('Not Found', { status: 404 });
    }

    const page = apiResponse.result; // The result is the page object directly

    console.log('✅ LOADER: SUCCESS! Final page data:', page);
    return { page };

  } catch (error) {
    console.error('❌ LOADER: Fetch to Sanity REST API failed:', error);
    throw new Response('Failed to fetch page data.', { status: 500 });
  }
}

export default function CMSPage() {
  const data = useLoaderData<LoaderData>();
  const page = data.page;

  if (!page) return <p>Page not found</p>;

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-bold mb-6">{page.title}</h1>
      <div className="prose">
        <PortableText value={page.content} />
      </div>
    </main>
  );
}

export function ErrorBoundary() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-bold mb-6">Error Loading Page</h1>
      <p>Sorry, an error occurred. Check the server terminal for details.</p>
    </div>
  );
}