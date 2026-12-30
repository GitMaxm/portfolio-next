'use client'

import './style.css'

import { useEffect, useState } from 'react'
import { FiCheck, FiCopy, FiX } from 'react-icons/fi'

import { messages } from '@/shared/i18n'

import { useLocale } from '../Locale'
import type { ICopyButtonProps } from './types'

const FEEDBACK_MS = 1600

export const CopyButton = ({ value, label }: ICopyButtonProps) => {
  const t = messages[useLocale()]
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  useEffect(() => {
    if (status === 'idle') {
      return
    }

    const timer = setTimeout(() => setStatus('idle'), FEEDBACK_MS)

    return () => clearTimeout(timer)
  }, [status])

  const handleCopyClick = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <button
      type="button"
      className="copy-btn"
      onClick={handleCopyClick}
      aria-label={status === 'idle' ? label : t[status]}
      title={status === 'idle' ? label : t[status]}
    >
      {status === 'copied' && <FiCheck aria-hidden="true" />}
      {status === 'failed' && <FiX aria-hidden="true" />}
      {status === 'idle' && <FiCopy aria-hidden="true" />}
    </button>
  )
}
