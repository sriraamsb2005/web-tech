import { useMemo, useState } from 'react'
import type { FC, FormEvent } from 'react'
import type { AttendancePayload } from '../api'
import type { AttendanceEntry, AttendanceStatus, Event, Member } from '../types'

const formatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const statusStyles: Record<AttendanceStatus, string> = {
  present: 'bg-emerald-100 text-emerald-700',
  excused: 'bg-amber-100 text-amber-700',
  absent: 'bg-rose-100 text-rose-700',
}

type EventCardProps = {
  event: Event
  members: Member[]
  onRecordAttendance: (eventId: string, payload: AttendancePayload) => Promise<void>
}

const EventCard: FC<EventCardProps> = ({ event, members, onRecordAttendance }) => {
  const [form, setForm] = useState<AttendancePayload>({ status: 'present' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleMemberChange = (memberId: string) => {
    if (!memberId) {
      setForm({ status: 'present' })
      return
    }

    const member = members.find((entry) => entry._id === memberId)
    if (member) {
      setForm({
        memberId,
        memberName: member.name,
        memberEmail: member.email,
        status: form.status,
      })
    }
  }

  const handleSubmit = async (eventObj: FormEvent<HTMLFormElement>) => {
    eventObj.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      if (!form.memberId && !form.memberEmail) {
        throw new Error('Select a member or provide an email')
      }

      await onRecordAttendance(event._id, form)
      setForm((prev) => ({ status: prev.status || 'present' }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to record attendance')
    } finally {
      setSubmitting(false)
    }
  }

  const attendanceList = useMemo(() => event.attendance || [], [event.attendance])

  return (
    <article className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-700">{event.title}</h3>
          {event.description && <p className="text-sm text-slate-500">{event.description}</p>}
        </div>
        <div className="text-sm text-slate-500">
          <p>{formatter.format(new Date(event.startTime))}</p>
          {event.endTime && <p>Ends {formatter.format(new Date(event.endTime))}</p>}
          {event.location && <p className="mt-0.5">{event.location}</p>}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="rounded-md border border-slate-200 p-4">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Track attendance</h4>
        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-4">
          <select
            className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            value={form.memberId || ''}
            onChange={(eventObj) => handleMemberChange(eventObj.target.value)}
          >
            <option value="">Select a member</option>
            {members.map((member) => (
              <option key={member._id} value={member._id}>
                {member.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Name (optional if member selected)"
            className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            value={form.memberName || ''}
            onChange={(eventObj) => setForm((prev) => ({ ...prev, memberName: eventObj.target.value }))}
          />
          <input
            type="email"
            placeholder="Email"
            className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            value={form.memberEmail || ''}
            onChange={(eventObj) =>
              setForm((prev) => ({ ...prev, memberEmail: eventObj.target.value.toLowerCase() }))
            }
          />
          <select
            className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            value={form.status || 'present'}
            onChange={(eventObj) =>
              setForm((prev) => ({ ...prev, status: eventObj.target.value as AttendanceStatus }))
            }
          >
            <option value="present">Present</option>
            <option value="excused">Excused</option>
            <option value="absent">Absent</option>
          </select>
        </div>
        {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="mt-3 inline-flex items-center rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {submitting ? 'Saving…' : 'Record attendance'}
        </button>
      </form>

      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Attendance log</h4>
        {attendanceList.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No check-ins yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {attendanceList.map((entry: AttendanceEntry) => (
              <li
                key={entry._id}
                className="flex flex-col justify-between gap-2 rounded-md border border-slate-200 p-3 text-sm text-slate-600 md:flex-row md:items-center"
              >
                <div>
                  <p className="font-medium text-slate-700">{entry.memberName || 'Unknown member'}</p>
                  {entry.memberEmail && <p className="text-xs text-slate-500">{entry.memberEmail}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[entry.status]}`}>
                    {entry.status}
                  </span>
                  <span className="text-xs text-slate-400">
                    {formatter.format(new Date(entry.recordedAt))}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}

type Props = {
  events: Event[]
  members: Member[]
  onRecordAttendance: (eventId: string, payload: AttendancePayload) => Promise<void>
  loading?: boolean
}

const EventList: FC<Props> = ({ events, members, onRecordAttendance, loading }) => {
  if (loading) {
    return <div className="rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-500">Loading events…</div>
  }

  if (!events.length) {
    return <div className="rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-500">No events scheduled yet.</div>
  }

  return (
    <div className="space-y-4">
      {events.map((event) => (
        <EventCard key={event._id} event={event} members={members} onRecordAttendance={onRecordAttendance} />
      ))}
    </div>
  )
}

export default EventList
