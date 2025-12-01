"use client"

import { useDashboardStore, useAuthStore } from "@/lib/store"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { DashboardOverview } from "@/components/dashboard-overview"
import { MembersView } from "@/components/members-view"
import { EventsView } from "@/components/events-view"
import { ProjectsView } from "@/components/projects-view"
import { MediaView } from "@/components/media-view"
import { SettingsView } from "@/components/settings-view"
import { AuthForm } from "@/components/auth-form"

export default function DashboardPage() {
  const { selectedView } = useDashboardStore()
  const { isAuthenticated } = useAuthStore()

  if (!isAuthenticated) {
    return <AuthForm />
  }

  const renderView = () => {
    switch (selectedView) {
      case "overview":
        return <DashboardOverview />
      case "members":
        return <MembersView />
      case "events":
        return <EventsView />
      case "projects":
        return <ProjectsView />
      case "media":
        return <MediaView />
      case "reports":
        return (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold text-foreground">Reports</h1>
            <p className="text-muted-foreground">Detailed analytics and reports coming soon...</p>
          </div>
        )
      case "settings":
        return <SettingsView />
      default:
        return <DashboardOverview />
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-6">{renderView()}</div>
      </main>
    </div>
  )
}
