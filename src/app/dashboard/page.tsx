'use client'

import { useUser } from '@/hooks/useUser'
import DashboardLayout from '@/components/layout/dashboard-layout'
import DashboardOverview from '@/components/dashboard/dashboard-overview'
import { AuthGuard } from '@/components/auth-guard'

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  )
}

function DashboardContent() {
  const { user } = useUser()
  
  return (
    <DashboardLayout user={user}>
      <DashboardOverview user={user} />
    </DashboardLayout>
  )
}
