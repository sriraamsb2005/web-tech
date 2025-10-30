import { useMemo, useState } from 'react'
import type { FC, FormEvent } from 'react'
import type { VotePayload } from '../api'
import type { Member, Poll } from '../types'

const formatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

const PollCard: FC<{
  poll: Poll
  members: Member[]
  onVote: (pollId: string, payload: VotePayload) => Promise<void>
}> = ({ poll, members, onVote }) => {
  const [selectedMemberId, setSelectedMemberId] = useState<string>('')
  const [memberName, setMemberName] = useState('')
  const [memberEmail, setMemberEmail] = useState('')
  const [selectedOptions, setSelectedOptions] = useState<string[]>([])
  const [weights, setWeights] = useState<Record<string, number>>({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const totalVotes = useMemo(
    () => poll.options.reduce((accumulator, option) => accumulator + option.tally, 0),
    [poll.options]
  )

  const totalBallots = poll.ballots.length

  const handleMemberSelect = (value: string) => {
    setSelectedMemberId(value)
    if (!value) {
      setMemberName('')
      setMemberEmail('')
      return
    }
    const member = members.find((entry) => entry._id === value)
    if (member) {
      setMemberName(member.name)
      setMemberEmail(member.email)
    }
  }

  const toggleOption = (optionId: string) => {
    setSelectedOptions((prev) => {
      if (!poll.allowMultiple) {
        return [optionId]
      }
      return prev.includes(optionId) ? prev.filter((id) => id !== optionId) : [...prev, optionId]
    })
  }

  const updateWeight = (optionId: string, weight: number) => {
    setWeights((prev) => ({ ...prev, [optionId]: weight }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (selectedOptions.length === 0) {
      setError('Select at least one option')
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      const payload: VotePayload = {
        memberId: poll.isAnonymous ? undefined : selectedMemberId || undefined,
        memberName: poll.isAnonymous ? undefined : memberName.trim() || undefined,
        memberEmail: poll.isAnonymous ? undefined : memberEmail.trim().toLowerCase() || undefined,
        selections: selectedOptions.map((optionId) => ({
          optionId,
          weight:
            poll.weightType === 'weighted'
              ? Math.max(1, Number.isNaN(Number(weights[optionId])) ? 1 : Number(weights[optionId]))
              : 1,
        })),
      }

      await onVote(poll._id, payload)
      setSelectedOptions([])
      setWeights({})
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to record vote')
    } finally {
      setSubmitting(false)
    }
  }

  const isClosed = poll.closingDate ? new Date(poll.closingDate) < new Date() : false

  return (
    <article className="space-y-3 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <header>
        <h3 className="text-lg font-semibold text-slate-700">{poll.title}</h3>
        {poll.description && <p className="mt-1 text-sm text-slate-500">{poll.description}</p>}
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
          <span>{poll.allowMultiple ? 'Multiple selections allowed' : 'Single choice'}</span>
          <span>{poll.isAnonymous ? 'Anonymous voting' : 'Identified voting'}</span>
          <span>{poll.weightType === 'weighted' ? 'Weighted ballots' : 'Equal weight'}</span>
          {poll.closingDate && <span>Closes {formatter.format(new Date(poll.closingDate))}</span>}
          <span>{totalBallots} ballots</span>
          <span>{totalVotes} total votes</span>
        </div>
      </header>

      <ul className="space-y-2">
        {poll.options.map((option) => {
          const percentage = totalVotes ? Math.round((option.tally / totalVotes) * 100) : 0
          const checked = selectedOptions.includes(option._id)
          return (
            <li key={option._id} className="rounded-md border border-slate-200 p-3">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>{option.label}</span>
                <span className="font-semibold text-slate-700">{option.tally}</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-slate-200">
                <div className="h-2 rounded-full bg-sky-400" style={{ width: `${percentage}%` }} />
              </div>
              {!isClosed && (
                <label className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                  <input
                    type={poll.allowMultiple ? 'checkbox' : 'radio'}
                    name={`poll-${poll._id}`}
                    checked={checked}
                    onChange={() => toggleOption(option._id)}
                  />
                  Select
                </label>
              )}
              {poll.weightType === 'weighted' && !isClosed && checked && (
                <label className="mt-2 flex items-center gap-2 text-xs uppercase tracking-wide text-slate-500">
                  Weight
                  <input
                    type="number"
                    min={1}
                    step="1"
                    className="w-24 rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    value={weights[option._id] ?? 1}
                    onChange={(event) => updateWeight(option._id, Number(event.target.value))}
                  />
                </label>
              )}
            </li>
          )
        })}
      </ul>

      {!isClosed && (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-md border border-slate-200 p-4">
          {!poll.isAnonymous && (
            <>
              <label className="text-xs uppercase tracking-wide text-slate-500">
                Member
                <select
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                  value={selectedMemberId}
                  onChange={(event) => handleMemberSelect(event.target.value)}
                >
                  <option value="">Select member</option>
                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <input
                  placeholder="Name"
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                  value={memberName}
                  onChange={(event) => setMemberName(event.target.value)}
                />
                <input
                  placeholder="Email"
                  type="email"
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                  value={memberEmail}
                  onChange={(event) => setMemberEmail(event.target.value)}
                />
              </div>
            </>
          )}
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {submitting ? 'Submitting…' : 'Submit vote'}
          </button>
        </form>
      )}
    </article>
  )
}

type Props = {
  polls: Poll[]
  members: Member[]
  onVote: (pollId: string, payload: VotePayload) => Promise<void>
  loading?: boolean
}

const PollList: FC<Props> = ({ polls, members, onVote, loading }) => {
  if (loading) {
    return <div className="rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-500">Loading polls…</div>
  }

  if (!polls.length) {
    return <div className="rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-500">No polls yet.</div>
  }

  return (
    <div className="space-y-4">
      {polls.map((poll) => (
        <PollCard key={poll._id} poll={poll} members={members} onVote={onVote} />
      ))}
    </div>
  )
}

export default PollList
