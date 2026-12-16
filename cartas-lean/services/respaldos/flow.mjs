import { createHash, timingSafeEqual } from 'node:crypto';

const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const ACTIONS = new Set(['solicitar', 'validar', 'historial']);
const FIXTURE = Object.freeze({
  titular: 'Alma Demo', evento: 'Encuentro de prueba', documento: 'constancia',
});
const KEY = /^[A-Za-z0-9_-]{32,128}$/;
const hash = (s) => createHash('sha256').update(s).digest();
function authorized(req, key) {
  const supplied = req.headers.get('authorization')?.match(/^Bearer ([A-Za-z0-9_-]{32,128})$/i)?.[1];
  return !!supplied && timingSafeEqual(hash(supplied), hash(key));
}
function reply(status, value, extra = {}) {
  return Response.json({ demo: true, validezOficial: false, ...value }, {
    status, headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', ...extra },
  });
}
async function readBody(req) {
  const reader = req.body?.getReader();
  if (!reader) throw new Error('invalid');
  const chunks = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 512) { await reader.cancel(); throw new Error('large'); }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export function createHandler({config, store}) {
  return async function handle(req) {
    if (req.method !== 'POST') return reply(405, {error: 'Solo POST'}, {Allow: 'POST'});
    if (!config.enabled || !KEY.test(config.requestKey ?? '') ||
        !KEY.test(config.reviewKey ?? '') || config.requestKey === config.reviewKey) {
      return reply(503, {error: 'Preview no configurado'});
    }
    const requestActor = authorized(req, config.requestKey);
    const reviewActor = authorized(req, config.reviewKey);
    if (!requestActor && !reviewActor) return reply(401, {error: 'No autorizado'});
    if (req.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return reply(400, {error: 'Se requiere JSON'});
    }
    let input;
    try { input = await readBody(req); }
    catch { return reply(400, {error: 'JSON inválido o demasiado grande'}); }
    if (!input || typeof input !== 'object' || Array.isArray(input) ||
        Object.keys(input).length !== 2 || !ACTIONS.has(input.action) ||
        typeof input.id !== 'string' || !UUID.test(input.id)) {
      return reply(400, {error: 'Envía solo una acción admitida y un UUID v4'});
    }
    const {action, id} = input;
    if (!(action === 'solicitar' ? requestActor : reviewActor)) {
      return reply(401, {error: 'No autorizado'});
    }
    try {
      if (action === 'solicitar') {
        const fresh = await store.create('solicitudes', id, {
          ...FIXTURE, actor: 'solicitante-demo', tipo: 'solicitud',
        });
        // Do not disclose the private review state to the requester.
        return reply(fresh ? 201 : 200, {id, registrada: true});
      }
      const request = await store.get('solicitudes', id);
      if (!request) return reply(404, {error: 'Solicitud de prueba no encontrada'});
      if (action === 'validar') {
        const fresh = await store.create('validaciones', id, {
          actor: 'revisor-demo', tipo: 'validacion', rol: 'expositor de prueba',
          evidencia: 'Ficha ficticia del ejercicio Preview', resultado: 'validada',
        });
        return reply(fresh ? 201 : 200, {id, estado: 'validada', emitida: false});
      }
      const review = await store.get('validaciones', id);
      return reply(200, {
        id, estado: review ? 'validada' : 'pendiente', emitida: false,
        movimientos: [
          { tipo: 'solicitud', actor: request.actor, fecha: request.at,
            titular: request.titular, evento: request.evento, documento: request.documento },
          ...(review ? [{ tipo: 'validacion', actor: review.actor, fecha: review.at,
            rol: review.rol, evidencia: review.evidencia, resultado: review.resultado }] : []),
        ],
      });
    } catch {
      return reply(503, {error: 'Firestore no disponible. No se pudo confirmar el resultado; reintenta con el mismo ID.'});
    }
  };
}
