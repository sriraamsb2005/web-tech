export type ClubMessage = {
  _id: string
  text: string
  createdAt: string
  createdBy: string
}

export type MemberRole =
  | 'president'
  | 'vice-president'
  | 'secretary'
  | 'treasurer'
  | 'member'
  | 'advisor'

export type MemberStatus = 'active' | 'pending' | 'alumni'

export type Member = {
  _id: string
  name: string
  email: string
  role: MemberRole
  status: MemberStatus
  joinedAt: string
  department?: string
  year?: string
}

export type Club = {
  _id: string
  name: string
  description?: string
  category?: string
  meetingDay?: string
  meetingTime?: string
  meetingLocation?: string
  createdAt: string
  updatedAt: string
  members: Member[]
  messages?: ClubMessage[]
}

export type AttendanceStatus = 'present' | 'excused' | 'absent'

export type AttendanceEntry = {
  _id: string
  memberId?: string
  memberName?: string
  memberEmail?: string
  status: AttendanceStatus
  recordedAt: string
}

export type Event = {
  _id: string
  club: string
  title: string
  description?: string
  startTime: string
  endTime?: string
  location?: string
  createdBy?: string
  createdAt: string
  updatedAt: string
  attendance: AttendanceEntry[]
}

export type TaskStatus = 'todo' | 'in-progress' | 'blocked' | 'completed'

export type TaskPriority = 'low' | 'medium' | 'high'

export type TaskAssignee = {
  memberId?: string
  memberName: string
  memberEmail?: string
  memberRole?: MemberRole
}

export type Task = {
  _id: string
  club: string
  title: string
  description?: string
  status: TaskStatus
  priority: TaskPriority
  dueDate?: string
  createdBy?: string
  createdAt: string
  updatedAt: string
  assignees: TaskAssignee[]
}

export type PollOption = {
  _id: string
  label: string
  tally: number
}

export type PollSelection = {
  optionId: string
  weight: number
}

export type PollBallot = {
  memberId?: string
  memberName?: string
  memberEmail?: string
  selections: PollSelection[]
  submittedAt: string
}

export type PollWeightType = 'equal' | 'weighted'

export type Poll = {
  _id: string
  club: string
  title: string
  description?: string
  options: PollOption[]
  isAnonymous: boolean
  allowMultiple: boolean
  weightType: PollWeightType
  closingDate?: string
  ballots: PollBallot[]
  createdAt: string
  updatedAt: string
}

export type UserRole = 'student' | 'admin'

export type User = {
  _id: string
  name: string
  email: string
  role: UserRole
  createdAt: string
  updatedAt: string
}
