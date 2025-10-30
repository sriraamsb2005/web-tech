import type { FC } from 'react'
import type { User, Club } from '../types'
import ClubManagement from './ClubManagement'

type DashboardProps = {
  user: User
  clubs: Array<Club>
  selectedClubId?: string
  clubsLoading: boolean
  onSelectClub: (clubId: string) => void
  events: Array<{
    _id: string
    title: string
    description?: string
    startTime: string
  }>
  tasks: any[]
  polls: any[]
  eventsLoading: boolean
  tasksLoading: boolean
  pollsLoading: boolean
  onAddMember: (payload: { name: string; email: string; role: string }) => Promise<void>
  onCreateTask: (payload: { title: string; description?: string; assignees: Array<{ name: string; email?: string }> }) => Promise<void>
  onUpdateTask: (taskId: string, updates: { status?: string; priority?: string }) => Promise<void>
  onRecordAttendance: (eventId: string, payload: { status: 'present' | 'excused' | 'absent' }) => Promise<void>
  onCreateEvent: (payload: { title: string; description?: string; startTime: string; endTime?: string }) => Promise<void>
  onCreatePoll: (payload: { title: string; description?: string; options: string[]; isAnonymous: boolean }) => Promise<void>
  onVote: (pollId: string, payload: { selections: Array<{ optionId: string; weight: number }> }) => Promise<void>
  onCreateClub: (payload: { name: string; description?: string }) => Promise<void>
  onJoinClub?: () => Promise<void>
  onUpdateClub?: (updates: {
    name?: string
    description?: string
    category?: string
    meetingDay?: string
    meetingTime?: string
    meetingLocation?: string
  }) => Promise<void>
  onAddClubMessage?: (text: string) => Promise<void>
  onRemoveMember?: (memberId: string) => Promise<void>
}

const CommonHeader: FC<{ title: string; description: string; clubs: Array<any> }> = ({ title, description, clubs }) => (
  <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
    <h2 className="text-xl font-semibold text-slate-800">{title}</h2>
    <p className="mt-2 text-slate-600">{description}</p>
    <div className="mt-4">
      <span className="text-sm text-slate-500">Total Clubs: {clubs.length}</span>
    </div>
  </section>
)

export const StudentDashboard: FC<DashboardProps> = (props) => {
  const joinedClubs = props.clubs.filter(club => 
    club.members.some(member => member._id === props.user._id)
  )
  const availableClubs = props.clubs.filter(club => 
    !club.members.some(member => member._id === props.user._id)
  )
  
  return (
  <div className="space-y-6">
    <CommonHeader
      title="Student Portal"
      description="Join clubs and participate in activities"
      clubs={props.clubs}
    />
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_2fr]">
      <aside className="space-y-6">
        {/* Joined Clubs */}
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-700">My Clubs</h3>
              <span className="rounded-full bg-sky-100 px-2 py-1 text-xs font-medium text-sky-700">
                {joinedClubs.length} Joined
              </span>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {joinedClubs.map((club) => (
              <div
                key={club._id}
                className={`rounded-lg border p-4 transition hover:border-sky-200 hover:bg-sky-50 cursor-pointer ${
                  props.selectedClubId === club._id ? 'border-sky-500 bg-sky-50' : 'border-slate-200'
                }`}
                onClick={() => props.onSelectClub(club._id)}
                role="button"
                tabIndex={0}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium text-slate-800">{club.name}</h4>
                    {club.messages?.[0] && (
                      <p className="mt-1 text-sm text-slate-500">
                        Latest: {club.messages[0].text}
                      </p>
                    )}
                  </div>
                  {club.category && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                      {club.category}
                    </span>
                  )}
                </div>
              </div>
            ))}
            {joinedClubs.length === 0 && (
              <p className="text-center text-sm text-slate-500 py-4">
                You haven't joined any clubs yet
              </p>
            )}
          </div>
        </div>

        {/* Available Clubs */}
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-700">Available Clubs</h3>
            </div>
            <div className="text-sm text-slate-500">Click on a club to view details and join!</div>
          </div>
          <div className="mt-4 space-y-3">
            {availableClubs.map((club) => (
              <div
                key={club._id}
                className={`rounded-lg border p-4 transition hover:border-sky-200 hover:bg-sky-50 cursor-pointer ${
                  props.selectedClubId === club._id ? 'border-sky-500 bg-sky-50' : 'border-slate-200'
                }`}
                onClick={() => props.onSelectClub(club._id)}
                role="button"
                tabIndex={0}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium text-slate-800">{club.name}</h4>
                    <p className="mt-1 text-sm text-slate-500">{club.members.length} members</p>
                  </div>
                  {club.category && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                      {club.category}
                    </span>
                  )}
                </div>
              </div>
            ))}
            {availableClubs.length === 0 && (
              <p className="text-center text-sm text-slate-500 py-4">
                No more clubs available to join
              </p>
            )}
          </div>
        </div>
      </aside>
      <main>
        {props.selectedClubId && props.clubs.find((c) => c._id === props.selectedClubId) && (
          <div className="rounded-lg border border-slate-200 bg-white shadow-sm divide-y divide-gray-200">
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {props.clubs.find((c) => c._id === props.selectedClubId)?.name}
                  </h3>
                  {props.clubs.find((c) => c._id === props.selectedClubId)?.description && (
                    <p className="mt-2 text-sm text-slate-600">
                      {props.clubs.find((c) => c._id === props.selectedClubId)?.description}
                    </p>
                  )}
                </div>
                {/* Join button only shows for non-joined clubs */}
                {!props.clubs
                  .find((c) => c._id === props.selectedClubId)
                  ?.members.some((m) => m._id === props.user._id) && (
                  <button
                    onClick={() => props.onJoinClub?.()}
                    className="flex items-center rounded-md bg-sky-500 px-3 py-2 text-sm font-medium text-white hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="mr-2 h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
                    </svg>
                    Join Club
                  </button>
                )}
              </div>

              {/* Club Details */}
              <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <dt className="text-sm font-medium text-slate-500">Members</dt>
                  <dd className="mt-1 text-xl font-semibold text-slate-900">
                    {props.clubs.find((c) => c._id === props.selectedClubId)?.members.length}
                  </dd>
                </div>
                {props.clubs.find((c) => c._id === props.selectedClubId)?.meetingDay && (
                  <div>
                    <dt className="text-sm font-medium text-slate-500">Meeting Day</dt>
                    <dd className="mt-1 text-slate-900">
                      {props.clubs.find((c) => c._id === props.selectedClubId)?.meetingDay}
                    </dd>
                  </div>
                )}
                {props.clubs.find((c) => c._id === props.selectedClubId)?.meetingTime && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Meeting Time</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {props.clubs.find((c) => c._id === props.selectedClubId)?.meetingTime}
                    </dd>
                  </div>
                )}
                {props.clubs.find((c) => c._id === props.selectedClubId)?.meetingLocation && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Location</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {props.clubs.find((c) => c._id === props.selectedClubId)?.meetingLocation}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Messages Section - Only visible for joined clubs */}
            {props.clubs
              .find((c) => c._id === props.selectedClubId)
              ?.members.some((m) => m._id === props.user._id) && (
              <div className="p-6">
                <h4 className="font-medium text-slate-900">Club Messages</h4>
                <div className="mt-4 space-y-4">
                  {props.clubs
                    .find((c) => c._id === props.selectedClubId)
                    ?.messages?.map((message) => (
                    <div key={message._id} className="rounded-lg bg-slate-50 p-4">
                      <p className="text-slate-700">{message.text}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {new Date(message.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                  {(!props.clubs.find((c) => c._id === props.selectedClubId)?.messages ||
                    props.clubs.find((c) => c._id === props.selectedClubId)?.messages?.length === 0) && (
                    <p className="text-sm text-slate-500">No messages yet</p>
                  )}
                </div>
              </div>
            )}

            {/* Events Section */}
            <div className="p-6">
              <h4 className="font-medium text-slate-900">Upcoming Events</h4>
              <div className="mt-4">
                {props.eventsLoading ? (
                  <p className="text-sm text-slate-500">Loading events...</p>
                ) : props.events.length === 0 ? (
                  <p className="text-sm text-slate-500">No upcoming events</p>
                ) : (
                  <div className="space-y-3">
                    {props.events.map((event) => (
                      <div key={event._id} className="rounded-lg border border-slate-200 p-4">
                        <h5 className="font-medium text-slate-800">{event.title}</h5>
                        {event.description && (
                          <p className="mt-1 text-sm text-slate-600">{event.description}</p>
                        )}
                        <p className="mt-2 text-xs text-slate-500">
                          {new Date(event.startTime).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  </div>
)
}

export const AdminDashboard: FC<DashboardProps> = (props) => {
  const selectedClub = props.selectedClubId 
    ? props.clubs.find((c) => c._id === props.selectedClubId)
    : undefined

  return (
    <div className="space-y-6">
      <CommonHeader
        title="System Administration"
        description="Manage all clubs, users, and system settings"
        clubs={props.clubs}
      />
      
      {/* Admin-specific layout */}
      <div className="grid grid-cols-1 gap-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_1fr]">
          {/* Club List */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-700">All Clubs</h3>
                <button
                  onClick={() => props.onCreateClub({ name: '', description: '' })}
                  className="rounded-md bg-sky-500 px-3 py-2 text-sm font-medium text-white hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
                >
                  Create Club
                </button>
              </div>
              <div className="space-y-2">
                {props.clubs.map((club) => (
                  <button
                    key={club._id}
                    onClick={() => props.onSelectClub(club._id)}
                    className={`w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${
                      props.selectedClubId === club._id
                        ? 'bg-sky-50 text-sky-700'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {club.name}
                    <span className="ml-2 text-xs text-slate-500">
                      {club.members.length} members
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Selected Club View */}
          <div>
            {selectedClub && (
              <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
                <ClubManagement
                  club={selectedClub}
                  onUpdate={props.onUpdateClub!}
                  onAddNote={props.onAddClubMessage!}
                  onRemoveMember={props.onRemoveMember!}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
            