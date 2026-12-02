import { createHash, randomUUID } from 'node:crypto'

function reply(body, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request) {
  const token = /^Bearer ([\w.-]+)$/.exec(request.headers.get('authorization') ?? '')?.[1]
  if (!token || token.length > 4096) {
    return reply({ error: 'Inicia sesión para subir fotos.' }, 401)
  }

  const {
    FIREBASE_PROJECT_ID: projectId,
    FIREBASE_WEB_API_KEY: firebaseKey,
    CLOUDINARY_CLOUD_NAME: cloudName,
    CLOUDINARY_API_KEY: apiKey,
    CLOUDINARY_API_SECRET: apiSecret,
  } = process.env

  if (!projectId || !firebaseKey || !cloudName || !apiKey || !apiSecret) {
    return reply({ error: 'La carga directa aún no está configurada en Vercel.' }, 503)
  }

  try {
    const identity = await fetch(
      'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(firebaseKey),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: token }),
        signal: AbortSignal.timeout(5000),
      },
    )
    if (identity.status === 400 || identity.status === 401) {
      return reply({ error: 'Tu sesión venció. Vuelve a iniciar sesión.' }, 401)
    }
    if (!identity.ok) return reply({ error: 'No se pudo verificar tu sesión.' }, 502)

    const { users } = await identity.json()
    const user = users?.[0]
    if (typeof user?.localId !== 'string' || !user.localId || user.disabled) {
      return reply({ error: 'Tu cuenta no está autorizada para subir fotos.' }, 403)
    }

    const permission = await fetch(
      'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(projectId)
        + '/databases/(default)/documents/portalAdmins/' + encodeURIComponent(user.localId),
      { headers: { Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(5000) },
    )
    if ([401, 403, 404].includes(permission.status)) {
      return reply({ error: 'Tu cuenta no está autorizada para subir fotos.' }, 403)
    }
    if (!permission.ok) return reply({ error: 'No se pudo verificar el permiso de publicación.' }, 502)

    const video = new URL(request.url).searchParams.get('media') === 'video'
    const params = {
      allowed_formats: video ? 'mp4' : 'jpg,jpeg,png,webp,avif',
      overwrite: 'false',
      public_id: 'portal-fusch/' + randomUUID(),
      timestamp: String(Math.floor(Date.now() / 1000)),
    }
    const signed = Object.entries(params).sort(([left], [right]) => left.localeCompare(right))
      .map(([key, value]) => key + '=' + value).join('&')
    const signature = createHash('sha256').update(signed + apiSecret).digest('hex')
    return reply({ cloudName, apiKey, params, signature })
  } catch {
    return reply({ error: 'No se pudo autorizar la carga. Inténtalo de nuevo.' }, 502)
  }
}
