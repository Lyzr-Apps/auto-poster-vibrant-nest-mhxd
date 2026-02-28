'use client'

import React, { useState } from 'react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { FiHome, FiPlusCircle, FiClock, FiSettings, FiSend } from 'react-icons/fi'

import DashboardSection from './sections/DashboardSection'
import PostCreatorSection from './sections/PostCreatorSection'
import PostHistorySection from './sections/PostHistorySection'
import SettingsSection from './sections/SettingsSection'

// --- Interfaces ---

interface Post {
  id: string
  photoUrl: string
  caption: string
  hashtags: string[]
  tone: string
  category: string
  sceneDescription: string
  scheduledTime: string | null
  recurrence: string | null
  status: 'scheduled' | 'posted' | 'draft'
  twitterUrl: string | null
  calendarEventId: string | null
  createdAt: string
}

// --- Error Boundary ---

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2 font-serif">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm font-sans">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground text-sm font-sans"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Agent Config ---

const AGENTS = [
  { id: '69a2872263d7518fcdafa1d4', name: 'Content Generation Manager', purpose: 'Generates captions & hashtags from photos' },
  { id: '69a28713d6fa89687c20afc6', name: 'Post & Schedule Agent', purpose: 'Posts to Twitter & creates calendar events' },
]

type Section = 'dashboard' | 'creator' | 'history' | 'settings'

const NAV_ITEMS: { key: Section; label: string; icon: React.ReactNode }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: <FiHome className="h-5 w-5" /> },
  { key: 'creator', label: 'Create Post', icon: <FiPlusCircle className="h-5 w-5" /> },
  { key: 'history', label: 'Post History', icon: <FiClock className="h-5 w-5" /> },
  { key: 'settings', label: 'Settings', icon: <FiSettings className="h-5 w-5" /> },
]

// --- Page ---

export default function Page() {
  const [activeSection, setActiveSection] = useState<Section>('dashboard')
  const [posts, setPosts] = useState<Post[]>([])
  const [showSample, setShowSample] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const handlePostCreated = (post: Post) => {
    setPosts(prev => [post, ...prev])
  }

  const handleNavigate = (section: string) => {
    setActiveSection(section as Section)
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Sidebar */}
        <aside className="w-64 border-r border-border bg-card flex flex-col shrink-0 h-screen sticky top-0">
          {/* Logo */}
          <div className="p-6 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 flex items-center justify-center" style={{ backgroundColor: 'hsl(0, 80%, 45%)' }}>
                <FiSend className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-serif text-xl font-bold tracking-tight leading-none">PostPilot</h1>
                <p className="text-[10px] text-muted-foreground font-sans tracking-wider uppercase mt-0.5">Social Media Autopilot</p>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-4 space-y-1">
            {NAV_ITEMS.map(item => (
              <button
                key={item.key}
                onClick={() => setActiveSection(item.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-sans transition-colors ${activeSection === item.key ? 'bg-foreground text-background font-medium' : 'text-foreground hover:bg-muted'}`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>

          {/* Sample Toggle */}
          <div className="p-4 border-t border-border space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-sans text-muted-foreground">Sample Data</Label>
              <Switch checked={showSample} onCheckedChange={setShowSample} />
            </div>

            {/* Agent Status */}
            <div className="space-y-2">
              <p className="text-[10px] text-muted-foreground font-sans uppercase tracking-wider">Agent Status</p>
              {AGENTS.map(agent => (
                <div key={agent.id} className="flex items-center gap-2">
                  <div className={`w-2 h-2 ${activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="text-[11px] font-sans text-muted-foreground truncate" title={agent.purpose}>
                    {agent.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-h-screen overflow-y-auto">
          {activeSection === 'dashboard' && (
            <DashboardSection posts={posts} onNavigate={handleNavigate} showSample={showSample} />
          )}
          {activeSection === 'creator' && (
            <PostCreatorSection
              onPostCreated={handlePostCreated}
              activeAgentId={activeAgentId}
              setActiveAgentId={setActiveAgentId}
            />
          )}
          {activeSection === 'history' && (
            <PostHistorySection posts={posts} showSample={showSample} />
          )}
          {activeSection === 'settings' && (
            <SettingsSection />
          )}
        </main>
      </div>
    </ErrorBoundary>
  )
}
