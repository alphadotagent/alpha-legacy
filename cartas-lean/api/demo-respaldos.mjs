import { createHandler } from '../services/respaldos/flow.mjs';
import { makeFirestore } from '../services/respaldos/firestore.mjs';

// Vercel Web-standard handler. Resolve OIDC only while a request is active.
export default {
  fetch: createHandler({
    config: {
      enabled: process.env.VERCEL_ENV === 'preview' &&
        process.env.VERCEL_GIT_COMMIT_REF === 'cartas-lean.test' &&
        process.env.ALPHA_DEMO_WRITES === '1',
      requestKey: process.env.ALPHA_DEMO_REQUEST_KEY,
      reviewKey: process.env.ALPHA_DEMO_REVIEW_KEY,
    },
    store: {
      get: (...args) => makeFirestore().get(...args),
      create: (...args) => makeFirestore().create(...args),
    },
  }),
};
