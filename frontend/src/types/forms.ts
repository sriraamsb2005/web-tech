export type StudentClubRegistration = {
  dob: string
  year: string
  department: string
}

export type FeedbackForm = {
  clubId: string
  subject: string
  message: string
  category: 'attendance' | 'timing' | 'other'
  createdAt: string
  status: 'pending' | 'responded'
}

export type FeedbackResponse = {
  feedbackId: string
  response: string
  respondedAt: string
  respondedBy: string
}

export type AttendanceRecord = {
  studentId: string
  studentName: string
  clubId: string
  percentage: number
  totalSessions: number
  presentSessions: number
  lastUpdated: string
}