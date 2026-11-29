'use client'

import React from 'react'
import DashboardLayout from '../../components/dashboard/DashboardLayout'

export default function InboxStandaloneLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardLayout>
      {children}
    </DashboardLayout>
  )
}
