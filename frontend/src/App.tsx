import { useCallback, useEffect, useState } from 'react'
import {
  addMember,
  createClub,
  createEvent,
  createPoll,
  createTask,
  getClubs,
  getEvents,
  getPolls,
  getProfile,
  getTasks,
  joinClub,
  loginUser,
  recordAttendance,
  registerUser,
  setAuthToken,
  updateTask,
  voteInPoll,
  updateClub,
  addClubMessage,
  removeMember,
  type AddMemberPayload,
  type AttendancePayload,
  type CreateClubPayload,
  type CreateEventPayload,
  type CreatePollPayload,
  type CreateTaskPayload,
  type LoginPayload,
  type RegisterPayload,
  type UpdateTaskPayload,
  type VotePayload,
} from './api'
import AuthPanel from './components/AuthPanel'
import { AdminDashboard, StudentDashboard } from './components/Dashboards'
import CreateClubForm from './components/CreateClubForm'
import type { 
  Club, 
  Event as ClubEvent, 
  Poll, 
  Task, 
  User, 
  UserRole,
  MemberRole 
} from './types'

type NotificationState = { message: string; tone: 'success' | 'error' } | null

const tokenStorageKey = 'ccm_token'

const persistToken = (token: string | null) => {
  if (typeof window === 'undefined') return
  if (token) {
    window.localStorage.setItem(tokenStorageKey, token)
  } else {
    window.localStorage.removeItem(tokenStorageKey)
  }
}

function App() {
  const [showCreateClub, setShowCreateClub] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [clubs, setClubs] = useState<Club[]>([])
  const [clubsLoading, setClubsLoading] = useState(true)
  const [selectedClubId, setSelectedClubId] = useState<string | undefined>()
  const [events, setEvents] = useState<Record<string, ClubEvent[]>>({})
  const [eventsLoading, setEventsLoading] = useState(false)
  const [tasks, setTasks] = useState<Record<string, Task[]>>({})
  const [tasksLoading, setTasksLoading] = useState(false)
  const [polls, setPolls] = useState<Record<string, Poll[]>>({})
  const [pollsLoading, setPollsLoading] = useState(false)
  const [notification, setNotification] = useState<NotificationState>(null)

  const getRoleBasedRedirect = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return '/admin' // Admin dashboard
      // Advisor role removed
      
      case 'student':
      default:
        return '/clubs' // Student's club view
    }
  }

  const completeAuthentication = (token: string, account: User, message: string) => {
    persistToken(token)
    setAuthToken(token)
    setUser(account)
    setClubs([])
    setEvents({})
    setTasks({})
    setPolls({})
    setSelectedClubId(undefined)
    setClubsLoading(true)
    setEventsLoading(false)
    setTasksLoading(false)
    setPollsLoading(false)
    setNotification({ message, tone: 'success' })
    
    // Redirect based on user role
    const redirectPath = getRoleBasedRedirect(account.role)
    window.location.href = redirectPath
  }

  const handleLogout = useCallback(() => {
    persistToken(null)
    setAuthToken(null)
    setUser(null)
    setClubs([])
    setEvents({})
    setTasks({})
    setPolls({})
    setSelectedClubId(undefined)
    setClubsLoading(false)
    setEventsLoading(false)
    setTasksLoading(false)
    setPollsLoading(false)
    setNotification(null)
  }, [])

  useEffect(() => {
    const restoreSession = async () => {
      if (typeof window === 'undefined') {
        setAuthLoading(false)
        return
      }

      const token = window.localStorage.getItem(tokenStorageKey)
      if (!token) {
        setAuthLoading(false)
        return
      }

      setAuthToken(token)
      try {
        const { user: profile } = await getProfile()
        setUser(profile)
      } catch {
        handleLogout()
      } finally {
        setAuthLoading(false)
      }
    }

    restoreSession()
  }, [handleLogout])

  useEffect(() => {
    if (!user) {
      setClubsLoading(false)
      return
    }

    let active = true

    const load = async () => {
      setClubsLoading(true)
      try {
        const data = await getClubs()
        if (!active) return
        setClubs(data)
        if (data.length) {
          setSelectedClubId((prev) => {
            if (prev && data.some((club) => club._id === prev)) {
              return prev
            }
            return data[0]._id
          })
        } else {
          setSelectedClubId(undefined)
        }
      } catch (error) {
        if (!active) return
        const message = error instanceof Error ? error.message : 'Unable to load clubs'
        setNotification({ message, tone: 'error' })
      } finally {
        if (active) {
          setClubsLoading(false)
        }
      }
    }

    load()

    return () => {
      active = false
    }
  }, [user])

  useEffect(() => {
    if (!user || !selectedClubId) return

    const loadClubResources = async () => {
      setEventsLoading(true)
      setTasksLoading(true)
      setPollsLoading(true)
      const [eventsResult, tasksResult, pollsResult] = await Promise.allSettled([
        getEvents(selectedClubId),
        getTasks(selectedClubId),
        getPolls(selectedClubId),
      ])

      if (eventsResult.status === 'fulfilled') {
        setEvents((prev) => ({ ...prev, [selectedClubId]: eventsResult.value }))
      } else {
        setNotification({
          message: eventsResult.reason instanceof Error ? eventsResult.reason.message : 'Unable to load events',
          tone: 'error',
        })
      }

      if (tasksResult.status === 'fulfilled') {
        setTasks((prev) => ({ ...prev, [selectedClubId]: tasksResult.value }))
      } else {
        setNotification({
          message: tasksResult.reason instanceof Error ? tasksResult.reason.message : 'Unable to load tasks',
          tone: 'error',
        })
      }

      if (pollsResult.status === 'fulfilled') {
        setPolls((prev) => ({ ...prev, [selectedClubId]: pollsResult.value }))
      } else {
        setNotification({
          message: pollsResult.reason instanceof Error ? pollsResult.reason.message : 'Unable to load polls',
          tone: 'error',
        })
      }

      setEventsLoading(false)
      setTasksLoading(false)
      setPollsLoading(false)
    }

    loadClubResources()
  }, [selectedClubId, user])



  const selectedEvents = selectedClubId ? events[selectedClubId] ?? [] : []
  const selectedTasks = selectedClubId ? tasks[selectedClubId] ?? [] : []
  const selectedPolls = selectedClubId ? polls[selectedClubId] ?? [] : []

  const handleCreateClub = async (payload: CreateClubPayload) => {
    const newClub = await createClub(payload)
    setClubs((prev) => [newClub, ...prev])
    setSelectedClubId(newClub._id)
    setNotification({ message: 'Club created', tone: 'success' })
  }

  const handleJoinClub = async () => {
    if (!selectedClubId) return
    const member = await joinClub(selectedClubId)
    setClubs((prev) =>
      prev.map((club) =>
        club._id === selectedClubId
          ? { ...club, members: [...club.members, member] }
          : club
      )
    )
    setNotification({ message: 'Successfully joined club', tone: 'success' })
  }

  const handleAddMember = async (payload: AddMemberPayload) => {
    if (!selectedClubId) return
    const member = await addMember(selectedClubId, payload)
    setClubs((prev) =>
      prev.map((club) =>
        club._id === selectedClubId
          ? { ...club, members: [...club.members, member] }
          : club
      )
    )
    setNotification({ message: 'Member added', tone: 'success' })
  }

  const handleCreateEvent = async (payload: CreateEventPayload) => {
    if (!selectedClubId) return
    const event = await createEvent(selectedClubId, payload)
    setEvents((prev) => ({
      ...prev,
      [selectedClubId]: [event, ...(prev[selectedClubId] || [])],
    }))
    setNotification({ message: 'Event created', tone: 'success' })
  }

  const handleCreateTask = async (payload: CreateTaskPayload) => {
    if (!selectedClubId) return
    const task = await createTask(selectedClubId, payload)
    setTasks((prev) => ({
      ...prev,
      [selectedClubId]: [task, ...(prev[selectedClubId] || [])],
    }))
    setNotification({ message: 'Task created', tone: 'success' })
  }

  const handleUpdateClub = async (updates: {
    name?: string
    description?: string
    category?: string
    meetingDay?: string
    meetingTime?: string
    meetingLocation?: string
  }) => {
    if (!selectedClubId) return
    const club = await updateClub(selectedClubId, updates)
    setClubs((prev) =>
      prev.map((c) => (c._id === selectedClubId ? club : c))
    )
    setNotification({ message: 'Club updated', tone: 'success' })
  }

  const handleAddClubMessage = async (text: string) => {
    if (!selectedClubId) return
    const club = await addClubMessage(selectedClubId, text)
    setClubs((prev) =>
      prev.map((c) => (c._id === selectedClubId ? club : c))
    )
    setNotification({ message: 'Note added', tone: 'success' })
  }

  const handleRemoveMember = async (memberId: string) => {
    if (!selectedClubId) return
    const club = await removeMember(selectedClubId, memberId)
    setClubs((prev) =>
      prev.map((c) => (c._id === selectedClubId ? club : c))
    )
    setNotification({ message: 'Member removed', tone: 'success' })
  }

  const handleUpdateTask = async (taskId: string, updates: UpdateTaskPayload) => {
    const updated = await updateTask(taskId, updates)
    if (!selectedClubId) return
    setTasks((prev) => ({
      ...prev,
      [selectedClubId]: (prev[selectedClubId] || []).map((task) =>
        task._id === taskId ? updated : task
      ),
    }))
    setNotification({ message: 'Task updated', tone: 'success' })
  }

  const handleCreatePoll = async (payload: CreatePollPayload) => {
    if (!selectedClubId) return
    const poll = await createPoll(selectedClubId, payload)
    setPolls((prev) => ({
      ...prev,
      [selectedClubId]: [poll, ...(prev[selectedClubId] || [])],
    }))
    setNotification({ message: 'Poll created', tone: 'success' })
  }

  const handleVote = async (pollId: string, payload: VotePayload) => {
    const poll = await voteInPoll(pollId, payload)
    if (!selectedClubId) return
    setPolls((prev) => ({
      ...prev,
      [selectedClubId]: (prev[selectedClubId] || []).map((entry) =>
        entry._id === pollId ? poll : entry
      ),
    }))
    setNotification({ message: 'Vote recorded', tone: 'success' })
  }

  const handleRecordAttendance = async (eventId: string, payload: AttendancePayload) => {
    await recordAttendance(eventId, payload)
    if (!selectedClubId) return
    const refreshed = await getEvents(selectedClubId)
    setEvents((prev) => ({ ...prev, [selectedClubId]: refreshed }))
    setNotification({ message: 'Attendance saved', tone: 'success' })
  }

  const handleRegister = async (payload: RegisterPayload) => {
    const result = await registerUser(payload)
    completeAuthentication(result.token, result.user, `Account created successfully as ${payload.role}`)
  }

  const handleLogin = async (payload: LoginPayload) => {
    const result = await loginUser(payload)
    completeAuthentication(result.token, result.user, 'Welcome back')
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-sm text-slate-500">Loading your workspace…</p>
      </div>
    )
  }

  if (!user) {
    return <AuthPanel onRegister={handleRegister} onLogin={handleLogin} />
  }



  const dashboardProps = {
    user,
    currentUser: user,
    clubs,
    selectedClubId,
    clubsLoading,
    onSelectClub: setSelectedClubId,
    events: selectedEvents,
    tasks: selectedTasks,
    polls: selectedPolls,
    eventsLoading,
    tasksLoading,
    pollsLoading,
    onAddMember: (payload: { name: string; email: string; role: string }) => {
      return handleAddMember({
        ...payload,
        role: payload.role as MemberRole
      })
    },
    onCreateTask: (payload: { title: string; description?: string; assignees: Array<{ name: string; email?: string }> }) => {
      return handleCreateTask(payload as CreateTaskPayload)
    },
    onUpdateTask: (taskId: string, updates: { status?: string; priority?: string }) => {
      return handleUpdateTask(taskId, updates as UpdateTaskPayload)
    },
    onRecordAttendance: (eventId: string, payload: { status: 'present' | 'excused' | 'absent' }) => {
      return handleRecordAttendance(eventId, payload as AttendancePayload)
    },
    onCreateEvent: (payload: { title: string; description?: string; startTime: string; endTime?: string }) => {
      return handleCreateEvent(payload as CreateEventPayload)
    },
    onCreatePoll: (payload: { title: string; description?: string; options: string[]; isAnonymous: boolean }) => {
      return handleCreatePoll(payload as CreatePollPayload)
    },
    onVote: (pollId: string, payload: { selections: Array<{ optionId: string; weight: number }> }) => {
      return handleVote(pollId, payload as VotePayload)
    },
    onCreateClub: (payload: { name: string; description?: string }) => {
      return handleCreateClub(payload as CreateClubPayload)
    },
    onJoinClub: user.role === 'student' ? handleJoinClub : undefined,
    onUpdateClub: user.role === 'admin' ? handleUpdateClub : undefined,
    onAddClubMessage: user.role === 'admin' ? handleAddClubMessage : undefined,
    onRemoveMember: user.role === 'admin' ? handleRemoveMember : undefined
  }
  
  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <header className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">College Club Manager</h1>
              <p className="mt-2 text-slate-600">
                {user.role === 'admin'
                  ? 'Manage all clubs and users'
                  : user.role === 'student'
                  ? 'Manage your club operations'
                  : 'Join and participate in clubs'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              {user.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => setShowCreateClub(true)}
                  className="rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
                >
                  Create Club
                </button>
              )}
              <div className="flex items-center gap-3">
                <div className="text-right text-sm text-slate-500">
                  <p className="font-semibold text-slate-700">{user.name}</p>
                  <p className="uppercase tracking-wide text-xs">{user.role}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:border-rose-400 hover:text-rose-600"
                >
                  Log out
                </button>
              </div>
            </div>
          </div>
        </header>

        {notification && (
          <div
            className={`rounded-md border px-4 py-3 text-sm ${
              notification.tone === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            {notification.message}
          </div>
        )}

        {user.role === 'admin' ? (
          <AdminDashboard {...dashboardProps} />
        ) : (
          <StudentDashboard {...dashboardProps} />
        )}

        {showCreateClub && (
          <div className="fixed inset-0 bg-black/50">
            <div className="flex min-h-screen items-center justify-center">
              <div className="mx-4 w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-slate-800">Create New Club</h2>
                  <button
                    type="button"
                    onClick={() => setShowCreateClub(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <span className="sr-only">Close</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
                <CreateClubForm
                  onCreate={async (payload) => {
                    await handleCreateClub(payload)
                    setShowCreateClub(false)
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
