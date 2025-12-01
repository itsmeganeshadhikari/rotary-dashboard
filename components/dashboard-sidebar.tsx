"use client"

import { cn } from "@/lib/utils"
import { useDashboardStore, useAuthStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Users, Calendar, FolderOpen, BarChart3, Home, Settings, LogOut, ImageIcon, Shield } from "lucide-react"

const navigation = [
  { name: "Overview", icon: Home, view: "overview" as const },
  { name: "Members", icon: Users, view: "members" as const },
  { name: "Events", icon: Calendar, view: "events" as const },
  { name: "Projects", icon: FolderOpen, view: "projects" as const },
  { name: "Media", icon: ImageIcon, view: "media" as const },
  { name: "Reports", icon: BarChart3, view: "reports" as const },
]

export function DashboardSidebar() {
  const { selectedView, setSelectedView } = useDashboardStore()
  const { user, logout } = useAuthStore()

  const isAdmin = user?.role === "admin"

  return (
    <div className="flex h-full w-64 flex-col bg-card border-r border-border">
      {/* Logo */}
      <div className="flex h-16 items-center px-6 border-b border-border">
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">RC</span>
          </div>
          <span className="font-bold text-lg text-foreground">Rotary Club</span>
        </div>
      </div>

      <div className="px-4 py-4 border-b border-border">
        <div className="flex items-center space-x-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={user?.avatar || "/placeholder.svg"} />
            <AvatarFallback className="bg-emerald-100 text-emerald-700">
              {user?.name
                ?.split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{user?.name || "User"}</p>
            <div className="flex items-center gap-1">
              <p className="text-xs text-muted-foreground capitalize">{user?.role || "member"}</p>
              {isAdmin && <Shield className="h-3 w-3 text-emerald-600" />}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigation.map((item) => (
          <Button
            key={item.name}
            variant={selectedView === item.view ? "default" : "ghost"}
            className={cn(
              "w-full justify-start text-left",
              selectedView === item.view
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "text-muted-foreground hover:text-foreground hover:bg-accent",
            )}
            onClick={() => setSelectedView(item.view)}
          >
            <item.icon className="mr-3 h-4 w-4" />
            {item.name}
          </Button>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-border space-y-2">
        <Button
          variant="ghost"
          className="w-full justify-start text-muted-foreground"
          onClick={() => setSelectedView("settings")}
        >
          <Settings className="mr-3 h-4 w-4" />
          Settings
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start text-muted-foreground hover:text-red-600"
          onClick={logout}
        >
          <LogOut className="mr-3 h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  )
}
