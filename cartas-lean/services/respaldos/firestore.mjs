import { ExternalAccountClient } from 'google-auth-library';
import { getVercelOidcToken } from '@vercel/oidc';

const ROOT = 'https://firestore.googleapis.com/v1/projects/alpha-legacy-pruebas/databases/(default)/documents';
const ACCOUNT = 'alpha-legacy-api-preview@alpha-legacy-pruebas.iam.gserviceaccount.com';
const COLLECTION = Object.freeze({ solicitudes: 'legacyDemoSolicitudes', validaciones: 'legacyDemoValidaciones' });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const FAMILY_ID = /^[a-z][a-z0-9_-]{2,31}$/;
const FIELD = /^[a-zA-Z][a-zA-Z0-9_]{0,63}$/;

function documentRef(kind, id) {
  if (typeof kind !== 'string' || !Object.hasOwn(COLLECTION, kind) || typeof id !== 'string' || !UUID.test(id)) {
    throw new TypeError('Referencia de prueba inválida');
  }
  return { collection: ROOT + '/' + COLLECTION[kind], id };
}

export function makeFirestore(env = process.env) {
  const { VERCEL_ENV, VERCEL_GIT_COMMIT_REF, GCP_PROJECT_NUMBER, GCP_WORKLOAD_IDENTITY_POOL_ID: pool, GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID: provider } = env;
  if (VERCEL_ENV !== 'preview' || VERCEL_GIT_COMMIT_REF !== 'cartas-lean.test'
    || typeof GCP_PROJECT_NUMBER !== 'string' || !/^[1-9][0-9]{5,19}$/.test(GCP_PROJECT_NUMBER)
    || typeof pool !== 'string' || !FAMILY_ID.test(pool) || typeof provider !== 'string' || !FAMILY_ID.test(provider)) {
    throw new Error('Firestore Preview no está configurado');
  }
  const aud = '//iam.googleapis.com/projects/' + GCP_PROJECT_NUMBER + '/locations/global/workloadIdentityPools/' + pool + '/providers/' + provider;
  const auth = ExternalAccountClient.fromJSON({
    type: 'external_account',
    audience: aud,
    subject_token_type: 'urn:ietf:params:oauth:token-type:jwt',
    token_url: 'https://sts.googleapis.com/v1/token',
    service_account_impersonation_url: 'https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/' + ACCOUNT + ':generateAccessToken',
    subject_token_supplier: { getSubjectToken: () => getVercelOidcToken() },
    scopes: ['https://www.googleapis.com/auth/datastore'],
  });
  if (!auth) throw new Error('Cliente federado no disponible');

  return Object.freeze({
    async get(kind, id) {
      const ref = documentRef(kind, id);
      let doc;
      try {
        ({ data: doc } = await auth.request({ url: ref.collection + '/' + ref.id, method: 'GET', timeout: 8000 }));
      } catch (error) {
        if (error.response?.status === 404 && error.response?.data?.error?.status === 'NOT_FOUND') return null;
        throw new Error('No se pudo leer Firestore Preview');
      }
      if (typeof doc?.createTime !== 'string') throw new Error('Respuesta inválida de Firestore Preview');
      const fields = Object.fromEntries(Object.entries(doc.fields ?? {}).flatMap(([k, v]) =>
        FIELD.test(k) && typeof v?.stringValue === 'string' ? [[k, v.stringValue]] : []));
      return { ...fields, at: doc.createTime };
    },
    async create(kind, id, fields) {
      const ref = documentRef(kind, id);
      const entries = Object.entries(fields ?? {});
      if (entries.length === 0 || entries.length > 30 || entries.some(([k, v]) => k === 'at' || !FIELD.test(k) || typeof v !== 'string' || v.length > 4096)) {
        throw new TypeError('Campos de prueba inválidos');
      }
      try {
        await auth.request({
          url: ref.collection + '?documentId=' + ref.id, method: 'POST', timeout: 8000, retry: false,
          data: { fields: Object.fromEntries(entries.map(([k, stringValue]) => [k, { stringValue }])) },
        });
        return true;
      } catch (error) {
        if (error.response?.status === 409 && error.response?.data?.error?.status === 'ALREADY_EXISTS') return false;
        throw new Error('No se pudo crear en Firestore Preview');
      }
    },
  });
}
