import { useState } from 'react'
import type { FC } from 'react'
import type { Club } from '../types'

type Props = {
  club: Club
  onJoin: () => Promise<void>
  disabled?: boolean
}

const JoinClubButton: FC<Props> = ({ onJoin, disabled }) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleJoin = async () => {
    setLoading(true)
    setError(null)
    try {
      await onJoin()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join club')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleJoin}
        disabled={disabled || loading}
        className={`rounded-md px-4 py-2 text-sm font-medium transition ${
          disabled
            ? 'bg-slate-100 text-slate-400'
            : loading
            ? 'bg-slate-200 text-slate-500'
            : 'bg-slate-800 text-white hover:bg-slate-700'
        }`}
      >
        {loading ? 'Joining...' : disabled ? 'Already Joined' : 'Join Club'}
      </button>
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
    </div>
  )
}

export default JoinClubButton