import type { FC } from 'react'
import type { Club, User } from '../types'
import type { AttendanceRecord, FeedbackForm } from '../types/forms'

type Props = {
  user: User
  clubs: Club[]
  selectedClubId?: string
  attendanceRecords: AttendanceRecord[]
  feedbacks: FeedbackForm[]
  onUpdateAttendance: (studentId: string, clubId: string, percentage: number) => Promise<void>
  onRemoveStudentFromClub: (studentId: string, clubId: string) => Promise<void>
  onDeleteClub: (clubId: string) => Promise<void>
  onRespondToFeedback: (feedbackId: string, response: string) => Promise<void>
  onSendMessage: (clubId: string, message: string) => Promise<void>
  onSelectClub: (clubId: string) => void
}

const AdminDashboard: FC<Props> = ({
  user,
  clubs,
  attendanceRecords,
  feedbacks,
  onUpdateAttendance,
  onRemoveStudentFromClub,
  onDeleteClub,
  onRespondToFeedback
}) => {
  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-2 text-gray-600">Welcome, {user.name}</p>
      </div>

      <section>
        <h2 className="text-xl font-semibold text-gray-900">Clubs Management</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {clubs.map((club) => (
            <div key={club._id} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">{club.name}</h3>
                  <p className="mt-1 text-sm text-gray-500">Members: {club.members.length}</p>
                </div>
                <button
                  onClick={() => onDeleteClub(club._id)}
                  className="rounded bg-red-50 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                >
                  Delete
                </button>
              </div>
              
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-900">Members</h4>
                <div className="mt-2 space-y-2">
                  {club.members.map((member) => {
                    const record = attendanceRecords.find(
                      r => r.studentId === member._id && r.clubId === club._id
                    )
                    return (
                      <div key={member._id} className="flex items-center justify-between rounded-md border border-gray-100 bg-gray-50 p-2">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-gray-900">{member.name}</p>
                          <p className="text-xs text-gray-500">{member.email}</p>
                        </div>
                        <div className="ml-4 flex items-center space-x-2">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            className="w-16 rounded border border-gray-300 px-2 py-1 text-sm"
                            value={record?.percentage ?? 0}
                            onChange={(e) => onUpdateAttendance(member._id, club._id, Number(e.target.value))}
                          />
                          <button
                            onClick={() => onRemoveStudentFromClub(member._id, club._id)}
                            className="rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-gray-900">Feedback Management</h2>
        <div className="mt-4 space-y-4">
          {feedbacks.map((feedback) => (
            <div key={feedback.clubId + feedback.createdAt} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">{feedback.subject}</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    From: {clubs.find(c => c._id === feedback.clubId)?.name}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-gray-700">{feedback.message}</p>
                </div>
                <span className={`rounded px-2 py-1 text-xs font-medium ${
                  feedback.status === 'pending' ? 'bg-yellow-50 text-yellow-700' : 'bg-green-50 text-green-700'
                }`}>
                  {feedback.status}
                </span>
              </div>

              {feedback.status === 'pending' && (
                <div className="mt-4">
                  <textarea
                    rows={3}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                    placeholder="Type your response..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        const textarea = e.target as HTMLTextAreaElement
                        onRespondToFeedback(feedback.clubId + feedback.createdAt, textarea.value)
                        textarea.value = ''
                      }
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default AdminDashboard