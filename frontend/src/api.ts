import type {
  AttendanceEntry,
  AttendanceStatus,
  Club,
  Event,
  Member,
  MemberRole,
  MemberStatus,
  Poll,
  PollWeightType,
  Task,
  TaskPriority,
  TaskStatus,
  User,
  UserRole,
} from './types'

type RequestOptions = Omit<RequestInit, 'headers' | 'body'> & {
  body?: unknown
}

let authToken: string | null = null

export const setAuthToken = (token: string | null) => {
  authToken = token
}

const buildHeaders = () => {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`
  }
  return headers
}

const request = async <T>(input: string, options: RequestOptions = {}) => {
  const response = await fetch(input, {
    ...options,
    headers: buildHeaders(),
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}))
    const message = errorBody.message || 'Request failed'
    throw new Error(message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

// Club Management API
export const updateClub = async (
  clubId: string,
  updates: {
    name?: string
    description?: string
    category?: string
    meetingDay?: string
    meetingTime?: string
    meetingLocation?: string
  }
) => {
  return request<Club>(`/api/clubs/${clubId}`, {
    method: 'PATCH',
    body: updates,
  })
}

export const addClubMessage = async (clubId: string, text: string) => {
  return request<Club>(`/api/clubs/${clubId}/messages`, {
    method: 'POST',
    body: { text },
  })
}

export const removeClubMessage = async (clubId: string, messageId: string) => {
  return request<Club>(`/api/clubs/${clubId}/messages/${messageId}`, {
    method: 'DELETE',
  })
}

export const removeMember = async (clubId: string, memberId: string) => {
  return request<Club>(`/api/clubs/${clubId}/members/${memberId}`, {
    method: 'DELETE',
  })
}

export const updateMemberRole = async (
  clubId: string,
  memberId: string,
  role: MemberRole
) => {
  return request<Club>(`/api/clubs/${clubId}/members/${memberId}/role`, {
    method: 'PATCH',
    body: { role },
  })
}

export const updateMemberStatus = async (
  clubId: string,
  memberId: string,
  status: MemberStatus
) => {
  return request<Club>(`/api/clubs/${clubId}/members/${memberId}/status`, {
    method: 'PATCH',
    body: { status },
  })
}

export type CreateClubPayload = {
  name: string
  description?: string
  category?: string
  meetingDay?: string
  meetingTime?: string
  meetingLocation?: string
  createdBy?: string
}

export const getClubs = async (params?: { search?: string; category?: string }) => {
  const query = new URLSearchParams()
  if (params?.search) query.set('search', params.search)
  if (params?.category) query.set('category', params.category)
  const suffix = query.toString() ? `?${query.toString()}` : ''
  return request<Club[]>(`/api/clubs${suffix}`)
}

export const createClub = async (payload: CreateClubPayload) => {
  return request<Club>('/api/clubs', { method: 'POST', body: payload })
}

export type AddMemberPayload = {
  name: string
  email: string
  role?: MemberRole
  status?: MemberStatus
}

export const joinClub = async (clubId: string) => {
  return request<Member>(`/api/clubs/${clubId}/join`, {
    method: 'POST'
  })
}

export const addMember = async (clubId: string, payload: AddMemberPayload) => {
  return request<Member>(`/api/clubs/${clubId}/members`, {
    method: 'POST',
    body: payload,
  })
}

export type CreateEventPayload = {
  title: string
  description?: string
  startTime: string
  endTime?: string
  location?: string
  createdBy?: string
}

export const createEvent = async (clubId: string, payload: CreateEventPayload) => {
  return request<Event>(`/api/clubs/${clubId}/events`, {
    method: 'POST',
    body: payload,
  })
}

export const getEvents = async (clubId: string) => {
  return request<Event[]>(`/api/clubs/${clubId}/events`)
}

export type AttendancePayload = {
  memberId?: string
  memberName?: string
  memberEmail?: string
  status?: AttendanceStatus
}

export const recordAttendance = async (eventId: string, payload: AttendancePayload) => {
  return request<AttendanceEntry[]>(`/api/events/${eventId}/attendance`, {
    method: 'POST',
    body: payload,
  })
}

export const getAttendance = async (eventId: string) => {
  return request<AttendanceEntry[]>(`/api/events/${eventId}/attendance`)
}

export const getEvent = async (eventId: string) => {
  return request<Event>(`/api/events/${eventId}`)
}

export type CreateTaskPayload = {
  title: string
  description?: string
  dueDate?: string
  priority?: TaskPriority
  status?: TaskStatus
  assigneeIds?: string[]
  createdBy?: string
}

export type UpdateTaskPayload = {
  title?: string
  description?: string
  dueDate?: string
  priority?: TaskPriority
  status?: TaskStatus
  assigneeIds?: string[]
  createdBy?: string
}

export const createTask = async (clubId: string, payload: CreateTaskPayload) => {
  return request<Task>(`/api/clubs/${clubId}/tasks`, {
    method: 'POST',
    body: payload,
  })
}

export const getTasks = async (clubId: string) => {
  return request<Task[]>(`/api/clubs/${clubId}/tasks`)
}

export const updateTask = async (taskId: string, payload: UpdateTaskPayload) => {
  return request<Task>(`/api/tasks/${taskId}`, {
    method: 'PATCH',
    body: payload,
  })
}

export type CreatePollPayload = {
  title: string
  description?: string
  options: string[]
  isAnonymous?: boolean
  allowMultiple?: boolean
  weightType?: PollWeightType
  closingDate?: string
}

export const createPoll = async (clubId: string, payload: CreatePollPayload) => {
  return request<Poll>(`/api/clubs/${clubId}/polls`, {
    method: 'POST',
    body: payload,
  })
}

export const getPolls = async (clubId: string) => {
  return request<Poll[]>(`/api/clubs/${clubId}/polls`)
}

export type VotePayload = {
  memberId?: string
  memberName?: string
  memberEmail?: string
  selections: Array<{
    optionId: string
    weight?: number
  }>
}

export const voteInPoll = async (pollId: string, payload: VotePayload) => {
  return request<Poll>(`/api/polls/${pollId}/votes`, {
    method: 'POST',
    body: payload,
  })
}

export type RegisterPayload = {
  name: string
  email: string
  password: string
  role?: UserRole
}

export type LoginPayload = {
  email: string
  password: string
}

export type AuthResponse = {
  token: string
  user: User
}

export const registerUser = async (payload: RegisterPayload) => {
  return request<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: payload,
  })
}

export const loginUser = async (payload: LoginPayload) => {
  return request<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: payload,
  })
}

export const getProfile = async () => {
  return request<{ user: User }>('/api/auth/me')
}
