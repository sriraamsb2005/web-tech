import { useState } from 'react'
import type { FC } from 'react'
import type { UpdateTaskPayload } from '../api'
import type { Task, TaskStatus } from '../types'

const statusOptions: TaskStatus[] = ['todo', 'in-progress', 'blocked', 'completed']
const statusLabels: Record<TaskStatus, string> = {
  todo: 'To do',
  'in-progress': 'In progress',
  blocked: 'Blocked',
  completed: 'Completed',
}

const formatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

type Props = {
  tasks: Task[]
  loading?: boolean
  onUpdate: (taskId: string, updates: UpdateTaskPayload) => Promise<void>
}

const TaskList: FC<Props> = ({ tasks, loading, onUpdate }) => {
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleUpdate = async (taskId: string, updates: UpdateTaskPayload) => {
    setUpdatingId(taskId)
    setError(null)
    try {
      await onUpdate(taskId, updates)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update task')
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) {
    return <div className="rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-500">Loading tasks…</div>
  }

  if (!tasks.length) {
    return <div className="rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-500">No tasks yet.</div>
  }

  return (
    <div className="space-y-3">
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <ul className="space-y-3">
        {tasks.map((task) => (
          <li key={task._id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-700">{task.title}</h3>
                {task.description && <p className="text-sm text-slate-500">{task.description}</p>}
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                  <span className="rounded-full bg-slate-200 px-2 py-1 font-medium text-slate-600">{statusLabels[task.status]}</span>
                  <span className="rounded-full bg-indigo-100 px-2 py-1 font-medium text-indigo-700">Priority: {task.priority}</span>
                  {task.dueDate && <span>Due {formatter.format(new Date(task.dueDate))}</span>}
                  {task.assignees.length > 0 && (
                    <span>
                      Assigned to {task.assignees.map((assignee) => assignee.memberName).join(', ')}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2 text-sm text-slate-600">
                <label className="flex items-center gap-2">
                  <span>Status</span>
                  <select
                    className="rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                    value={task.status}
                    onChange={(event) => handleUpdate(task._id, { status: event.target.value as TaskStatus })}
                    disabled={updatingId === task._id}
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {statusLabels[status]}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  className="rounded-md border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-emerald-400 hover:text-emerald-600"
                  onClick={() => handleUpdate(task._id, { status: task.status === 'completed' ? 'todo' : 'completed' })}
                  disabled={updatingId === task._id}
                >
                  {task.status === 'completed' ? 'Reopen task' : 'Mark complete'}
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default TaskList
