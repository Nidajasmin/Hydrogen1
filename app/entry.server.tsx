// app/entry.server.tsx

import {ServerRouter} from 'react-router';
import {isbot} from 'isbot';
import {renderToReadableStream} from 'react-dom/server';
import {
  createContentSecurityPolicy,
  type HydrogenRouterContextProvider,
} from '@shopify/hydrogen';
import type {EntryContext} from 'react-router';

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  reactRouterContext: EntryContext,
  context: HydrogenRouterContextProvider,
) {
  const {nonce, header, NonceProvider} = createContentSecurityPolicy({
    shop: {
      checkoutDomain: context.env.PUBLIC_CHECKOUT_DOMAIN,
      storeDomain: context.env.PUBLIC_STORE_DOMAIN,
    },
  });

  // --- START: SIMPLIFIED MODIFICATION ---
  
  // Get the original CSP header
  let csp = header;
  
  // Simply append our img-src directive to the end.
  // If an img-src already exists, this one will take precedence.
  // If it doesn't exist, this will create it.
  csp += ` img-src 'self' data: https://cdn.shopify.com https://cdn.sanity.io/images;`;
  
  // --- END: MODIFICATION ---

  const body = await renderToReadableStream(
    <NonceProvider>
      <ServerRouter
        context={reactRouterContext}
        url={request.url}
        nonce={nonce}
      />
    </NonceProvider>,
    {
      nonce,
      signal: request.signal,
      onError(error) {
        console.error(error);
        responseStatusCode = 500;
      },
    },
  );

  if (isbot(request.headers.get('user-agent'))) {
    await body.allReady;
  }

  responseHeaders.set('Content-Type', 'text/html');
  
  // Set the modified CSP header
  responseHeaders.set('Content-Security-Policy', csp);

  return new Response(body, {
    headers: responseHeaders,
    status: responseStatusCode,
  });
}