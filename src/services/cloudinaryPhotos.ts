import { auth } from '../firebase/firebaseConfig'

export const photoTypes = 'image/jpeg,image/png,image/webp,image/avif'
export const maxPhotoBytes = 8 * 1024 * 1024

export async function uploadCloudinaryMedia(file: File, signal: AbortSignal, media: 'image' | 'video' = 'image'): Promise<string> {
  const user = auth.currentUser
  if (!user) throw new Error('Inicia sesión para subir fotos.')

  const credentials = await fetch('/api/cloudinary-sign?media=' + media, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + await user.getIdToken() },
    signal,
  })
  const authorization = await credentials.json().catch(() => null)
  if (!credentials.ok || !authorization?.signature) {
    throw new Error(authorization?.error || 'La carga directa requiere Vercel o un entorno local con vercel dev.')
  }

  const data = new FormData()
  data.set('file', file)
  data.set('api_key', authorization.apiKey)
  data.set('signature', authorization.signature)
  for (const [key, value] of Object.entries<string>(authorization.params)) data.set(key, value)

  const upload = await fetch('https://api.cloudinary.com/v1_1/' + encodeURIComponent(authorization.cloudName) + '/' + media + '/upload', {
    method: 'POST',
    body: data,
    signal,
  })
  const result = await upload.json().catch(() => null)
  if (!upload.ok || typeof result?.secure_url !== 'string' || !result.secure_url.startsWith('https://')) {
    throw new Error(result?.error?.message || 'Cloudinary no pudo guardar el archivo.')
  }
  return result.secure_url
}
