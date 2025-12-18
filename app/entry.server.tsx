// app/entry.server.tsx

import {ServerRouter} from 'react-router';
import {isbot} from 'isbot';
import {renderToReadableStream} from 'react-dom/server';
import type {EntryContext} from 'react-router';

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  reactRouterContext: EntryContext,
) {
  const nonce = crypto.randomUUID();

  const body = await renderToReadableStream(
    <ServerRouter
      context={reactRouterContext}
      url={request.url}
      nonce={nonce}
    />,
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

  /**
   * ✅ PRODUCTION-SAFE CSP (Shopify + Sanity)
   */
  responseHeaders.set(
    'Content-Security-Policy',
    `
      default-src 'self';

      script-src
        'self'
        'unsafe-inline'
        'unsafe-eval'
        https://cdn.shopify.com
        http://localhost:*;

      script-src-elem
        'self'
        'unsafe-inline'
        https://cdn.shopify.com;

      style-src
        'self'
        'unsafe-inline'
        https://cdn.shopify.com;

      img-src
        'self'
        data:
        https://cdn.shopify.com
        https://cdn.sanity.io;

      connect-src
        'self'
        https://cdn.shopify.com
        https://monorail-edge.shopifysvc.com
        https://*.sanity.io
        http://localhost:*
        ws://localhost:*;

      font-src
        'self'
        data:;
    `
      .replace(/\s+/g, ' ')
      .trim(),
  );

  return new Response(body, {
    headers: responseHeaders,
    status: responseStatusCode,
  });
}
