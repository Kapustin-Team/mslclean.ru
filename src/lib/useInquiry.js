'use client'

import { useRef, useState } from 'react'

export default function useInquiry() {
  const [status, setStatus] = useState('idle')
  const pending = useRef(false)
  const previous = useRef(null)

  async function handleSubmit(event) {
    event.preventDefault()
    if (pending.current) return
    pending.current = true
    setStatus('sending')
    try {
      const fields = Object.fromEntries(new FormData(event.currentTarget))
      const signature = JSON.stringify({ ...fields, page: location.pathname })
      if (previous.current?.signature !== signature) {
        previous.current = { signature, id: crypto.randomUUID(), submitted: Date.now() }
      }
      const { id, submitted } = previous.current
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, page: location.pathname, id, submitted }),
      })
      if (!response.ok) throw new Error('send_failed')
      setStatus('success')
    } catch {
      setStatus('error')
    } finally {
      pending.current = false
    }
  }

  return { status, handleSubmit }
}
