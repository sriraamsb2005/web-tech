import type { FC } from 'react'
import type { User } from '../types'

type Props = {
  user: User
}

const AdvisorDashboard: FC<Props> = ({ user }) => {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Advisor Dashboard</h1>
      <div className="mb-6">
        <h2 className="text-lg font-semibold">Welcome, {user.name}</h2>
        <p className="text-slate-600">You can view and manage clubs you advise here.</p>
      </div>
      {/* Add advisor-specific functionality here */}
    </div>
  )
}

export default AdvisorDashboard