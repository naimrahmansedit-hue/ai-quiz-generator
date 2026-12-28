const base = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')
export const session = {
  get: () => sessionStorage.getItem('studywise.jwt'),
  save: token => sessionStorage.setItem('studywise.jwt',token),
  clear: () => sessionStorage.removeItem('studywise.jwt')
}

export async function api(path, body, method = body ? 'POST' : 'GET') {
  const token = session.get()
  const headers = {}
  if (token) headers.Authorization = 'Bearer ' + token
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }
  let response
  try {
    response = await fetch(base + path, {
      method, headers, body, signal:AbortSignal.timeout(30000), cache:'no-store'
    })
  } catch {
    throw Error('Cannot reach the server. Check your connection and try again.')
  }
  if (response.status === 401 && token && session.get() === token) {
    session.clear()
    window.dispatchEvent(new Event('expired'))
  }
  const data = await response.json().catch(()=>null)
  if (!response.ok || !data) throw Error(data?.message || 'The server could not complete this request. Please try again.')
  return data
}
