import type { FC } from 'react'
import type { Club } from '../types'

type Props = {
  clubs: Club[]
  selectedClubId?: string
  onSelect: (clubId: string) => void
  loading?: boolean
}

const ClubList: FC<Props> = ({ clubs, selectedClubId, onSelect, loading }) => {
  if (loading) {
    return <div className="p-4 text-sm text-gray-500">Loading clubs...</div>
  }

  if (!clubs.length) {
    return <div className="p-4 text-sm text-gray-500">No clubs yet. Create the first one!</div>
  }

  return (
    <ul className="space-y-2">
      {clubs.map((club) => {
        const isActive = selectedClubId === club._id
        return (
          <li key={club._id}>
            <button
              type="button"
              onClick={() => onSelect(club._id)}
              className={`w-full rounded-md border px-4 py-3 text-left transition hover:border-sky-400 hover:bg-sky-50 ${
                isActive ? 'border-sky-500 bg-sky-100' : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-slate-900">{club.name}</h3>
                  {club.description && (
                    <p className="mt-1 text-sm text-slate-600 line-clamp-2">{club.description}</p>
                  )}
                  {club.category && (
                    <span className="mt-2 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                      {club.category}
                    </span>
                  )}
                </div>
                <div className="ml-4 text-right">
                  <span className="text-xs text-slate-500">
                    {club.members?.length ?? 0} member{(club.members?.length ?? 0) === 1 ? '' : 's'}
                  </span>
                  {club.meetingDay && (
                    <p className="mt-1 text-xs text-slate-400">
                      Meets on {club.meetingDay}
                    </p>
                  )}
                </div>
              </div>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default ClubList
