import type { FC } from 'react'
import type {
  AttendancePayload,
  CreateEventPayload,
  AddMemberPayload,
  CreateTaskPayload,
  UpdateTaskPayload,
  CreatePollPayload,
  VotePayload,
} from '../api'
import type { Club, Event as ClubEvent, Task, Poll, User } from '../types'
import AddMemberForm from './AddMemberForm'
import CreateEventForm from './CreateEventForm'
import EventList from './EventList'
import TaskList from './TaskList'
import CreateTaskForm from './CreateTaskForm'
import PollList from './PollList'
import CreatePollForm from './CreatePollForm'
import JoinClubButton from './JoinClubButton'
import ClubManagement from './ClubManagement'

type Props = {
  club?: Club
  events: ClubEvent[]
  eventsLoading?: boolean
  tasks: Task[]
  tasksLoading?: boolean
  polls: Poll[]
  pollsLoading?: boolean
  onAddMember: (payload: AddMemberPayload) => Promise<void>
  onCreateEvent: (payload: CreateEventPayload) => Promise<void>
  onRecordAttendance: (eventId: string, payload: AttendancePayload) => Promise<void>
  onJoinClub?: () => Promise<void>
  currentUser: User
  onCreateTask: (payload: CreateTaskPayload) => Promise<void>
  onUpdateTask: (taskId: string, updates: UpdateTaskPayload) => Promise<void>
  onCreatePoll: (payload: CreatePollPayload) => Promise<void>
  onVote: (pollId: string, payload: VotePayload) => Promise<void>
  onUpdateClub?: (updates: {
    name?: string
    description?: string
    category?: string
    meetingDay?: string
    meetingTime?: string
    meetingLocation?: string
  }) => Promise<void>
  onAddClubMessage?: (text: string) => Promise<void>
  onRemoveClubMessage?: (messageId: string) => Promise<void>
  onRemoveMember?: (memberId: string) => Promise<void>
}

const ClubDetails: FC<Props> = ({
  club,
  events,
  eventsLoading,
  tasks,
  tasksLoading,
  polls,
  pollsLoading,
  onAddMember,
  onCreateEvent,
  onRecordAttendance,
  onJoinClub,
  currentUser,
  onCreateTask,
  onUpdateTask,
  onCreatePoll,
  onVote,
  onUpdateClub,
  onAddClubMessage,
  onRemoveMember,
}) => {
  if (!club) {
    return (
      <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-500">
        Select a club to see details.
      </div>
    )
  }

  return (
    <section className="space-y-6">
      <header className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-800">{club.name}</h1>
            {club.description && <p className="mt-2 text-slate-600">{club.description}</p>}
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
              {club.category && (
                <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {club.category}
                </span>
              )}
              {club.meetingDay && <span>Meets: {club.meetingDay}</span>}
              {club.meetingTime && <span>Time: {club.meetingTime}</span>}
              {club.meetingLocation && <span>Location: {club.meetingLocation}</span>}
            </div>
          </div>
          {currentUser.role === 'student' && onJoinClub && (
            <JoinClubButton
              club={club}
              onJoin={onJoinClub}
              disabled={club.members.some((m) => m._id === currentUser._id)}
            />
          )}
        </div>
      </header>

      {currentUser.role === 'admin' && (
        <ClubManagement
          club={club}
          onUpdate={onUpdateClub!}
          onAddNote={onAddClubMessage!}
          onRemoveMember={onRemoveMember!}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-4">
          {currentUser.role !== 'admin' && (
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-700">Members</h2>
              {club.members.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">No members yet.</p>
              ) : (
                <table className="mt-4 w-full text-left text-sm text-slate-600">
                  <thead>
                    <tr className="text-xs uppercase tracking-wide text-slate-400">
                      <th className="py-2">Name</th>
                      <th className="py-2">Email</th>
                      <th className="py-2">Role</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {club.members.map((member) => (
                      <tr key={member._id} className="border-t border-slate-100">
                        <td className="py-2 font-medium text-slate-700">{member.name}</td>
                        <td className="py-2 text-slate-500">{member.email}</td>
                        <td className="py-2 capitalize text-slate-500">{member.role.replace('-', ' ')}</td>
                        <td className="py-2 capitalize text-slate-500">{member.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
          <EventList
            events={events}
            members={club.members}
            onRecordAttendance={onRecordAttendance}
            loading={eventsLoading}
          />
          <TaskList tasks={tasks} loading={tasksLoading} onUpdate={onUpdateTask} />
          <PollList polls={polls} members={club.members} loading={pollsLoading} onVote={onVote} />
        </div>
        <div className="space-y-4">
          <AddMemberForm onAdd={onAddMember} />
          <CreateEventForm onCreate={onCreateEvent} />
          <CreateTaskForm members={club.members} onCreate={onCreateTask} />
          <CreatePollForm onCreate={onCreatePoll} />
        </div>
      </div>
    </section>
  )
}

export default ClubDetails
