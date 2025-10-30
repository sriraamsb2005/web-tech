import type { FC } from 'react'
import type { User } from '../types'

type Props = {
  user: User
}

const OfficerDashboard: FC<Props> = ({ user }) => {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Officer Dashboard</h1>
      <div className="mb-6">
        <h2 className="text-lg font-semibold">Welcome, {user.name}</h2>
        <p className="text-slate-600">Manage your club's activities and members here.</p>
      </div>
      {/* Add officer-specific functionality here */}
    </div>
  )
}

export default OfficerDashboard