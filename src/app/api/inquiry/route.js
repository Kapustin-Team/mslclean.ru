import { readFile } from 'node:fs/promises'

const invalid = () => Response.json({ error: 'invalid_form' }, { status: 400 })
const formatDate = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Moscow', dateStyle: 'long', timeStyle: 'short',
})

export async function POST(request) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) return invalid()
  if (request.headers.get('origin') && request.headers.get('origin') !== 'https://mslclean.ru') return invalid()
  let data
  try {
    let size = 0
    const chunks = []
    for await (const chunk of request.body) {
      size += chunk.length
      if (size > 24000) return new Response(null, { status: 413 })
      chunks.push(chunk)
    }
    data = JSON.parse(Buffer.concat(chunks))
  } catch { return invalid() }

  if (!data || typeof data !== 'object') return invalid()
  const fields = {}
  for (const [key, limit] of Object.entries({ name: 100, company: 200, phone: 32, email: 254, message: 4000, page: 500 })) {
    const value = data[key] ?? ''
    if (typeof value !== 'string' || value.length > limit) return invalid()
    fields[key] = value.trim()
  }
  const { name, phone, email, page } = fields
  if (!name || /[\r\n]/.test(name) || !/^[+\d(). -]+$/.test(phone) ||
      !/^\d{7,15}$/.test(phone.replace(/\D/g, '')) ||
      (email && !/^[^\s@?#&]+@[^\s@?#&]+\.[^\s@?#&]+$/.test(email)) ||
      !/^\/(?!\/)[^?#\s]*$/.test(page) ||
      typeof data.id !== 'string' || !/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(data.id) ||
      !Number.isSafeInteger(data.submitted) || Math.abs(Date.now() - data.submitted) > 86400000) return invalid()
  try {
    const token = (await readFile('/run/secrets/msl-mailman', 'utf8')).trim()
    const response = await fetch('https://mailman.kapustin.ai/v1/messages', {
      method: 'POST', signal: AbortSignal.timeout(35000), headers: {
        Authorization: 'Bearer ' + token, 'Content-Type': 'application/json',
        'Idempotency-Key': 'msl-' + data.id,
      },
      body: JSON.stringify({
        to: 'msl-clean@mail.ru', template: 'msl-inquiry',
        variables: { ...fields, company: fields.company || 'Не указана', email: email || 'Не указан',
          message: fields.message || 'Без комментария', page: 'mslclean.ru' + page, date: formatDate.format(data.submitted) + ' МСК' },
      }),
    })
    if (response.ok && (await response.json()).status === 'accepted') return Response.json({ ok: true })
  } catch { /* Show the same retryable form state for unavailable mail or network. */ }
  return Response.json({ error: 'delivery_unavailable' }, { status: 503 })
}
