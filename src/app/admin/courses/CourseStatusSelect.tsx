'use client'
import { useState } from 'react'

const STATUS_OPTIONS = [
  { value: 'draft', label: '초안' },
  { value: 'upcoming', label: '모집예정' },
  { value: 'recruiting', label: '모집중' },
  { value: 'closed', label: '마감' },
  { value: 'ended', label: '종료' },
]

const STATUS_COLORS: Record<string, string> = {
  draft: '#555',
  upcoming: '#888',
  recruiting: '#00F5D4',
  closed: '#FF2D46',
  ended: '#444',
}

export function CourseStatusSelect({ courseId, currentStatus }: { courseId: string; currentStatus: string }) {
  const [status, setStatus] = useState(currentStatus)
  const [loading, setLoading] = useState(false)

  async function handleChange(newStatus: string) {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/courses/${courseId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) setStatus(newStatus)
    } finally {
      setLoading(false)
    }
  }

  return (
    <select
      value={status}
      onChange={(e) => handleChange(e.target.value)}
      disabled={loading}
      className="text-xs px-2 py-1.5 rounded-lg border outline-none cursor-pointer transition-opacity"
      style={{
        background: 'var(--background)',
        borderColor: 'var(--border)',
        color: STATUS_COLORS[status] || 'white',
        opacity: loading ? 0.5 : 1,
      }}
    >
      {STATUS_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}
