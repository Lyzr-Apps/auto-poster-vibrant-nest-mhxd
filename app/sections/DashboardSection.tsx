'use client'

import { useState, useMemo } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, isSameDay, getDay } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { FiPlusCircle, FiCalendar, FiClock, FiChevronLeft, FiChevronRight, FiTwitter } from 'react-icons/fi'

export interface Post {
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

interface DashboardSectionProps {
  posts: Post[]
  onNavigate: (section: string) => void
  showSample: boolean
}

const SAMPLE_POSTS: Post[] = [
  {
    id: 'sample-1',
    photoUrl: '',
    caption: 'Golden hour magic hitting different today. The sky painted in shades of amber and rose.',
    hashtags: ['goldenhour', 'sunsetvibes', 'naturephotography'],
    tone: 'warm and dreamy',
    category: 'Travel & Nature',
    sceneDescription: 'A sunset over the ocean with golden light',
    scheduledTime: new Date(Date.now() + 86400000).toISOString(),
    recurrence: null,
    status: 'scheduled',
    twitterUrl: null,
    calendarEventId: 'cal_1',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-2',
    photoUrl: '',
    caption: 'Morning coffee and code. The best kind of Monday motivation.',
    hashtags: ['mondaymotivation', 'devlife', 'coffeetime'],
    tone: 'energetic',
    category: 'Lifestyle',
    sceneDescription: 'A laptop next to a coffee cup on a wooden desk',
    scheduledTime: new Date(Date.now() + 172800000).toISOString(),
    recurrence: 'weekly',
    status: 'scheduled',
    twitterUrl: null,
    calendarEventId: 'cal_2',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-3',
    photoUrl: '',
    caption: 'Street art tells stories that words cannot. Found this gem in the alley.',
    hashtags: ['streetart', 'urbanexplore', 'artistry'],
    tone: 'contemplative',
    category: 'Art & Culture',
    sceneDescription: 'Colorful graffiti mural on a brick wall',
    scheduledTime: new Date(Date.now() - 86400000).toISOString(),
    recurrence: null,
    status: 'posted',
    twitterUrl: 'https://twitter.com/user/status/123',
    calendarEventId: null,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
]

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function DashboardSection({ posts, onNavigate, showSample }: DashboardSectionProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const displayPosts = showSample ? [...SAMPLE_POSTS, ...posts] : posts

  const upcomingPosts = useMemo(() => {
    const now = new Date()
    return displayPosts
      .filter(p => p.status === 'scheduled' && p.scheduledTime)
      .sort((a, b) => new Date(a.scheduledTime!).getTime() - new Date(b.scheduledTime!).getTime())
  }, [displayPosts])

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth)
    const monthEnd = endOfMonth(currentMonth)
    return eachDayOfInterval({ start: monthStart, end: monthEnd })
  }, [currentMonth])

  const startDayOfWeek = getDay(startOfMonth(currentMonth))

  const getPostsForDay = (day: Date) => {
    return displayPosts.filter(p => {
      if (!p.scheduledTime) return false
      return isSameDay(new Date(p.scheduledTime), day)
    })
  }

  const statusColor = (status: string) => {
    if (status === 'posted') return 'bg-green-600 text-white'
    if (status === 'scheduled') return 'bg-foreground text-background'
    return 'bg-muted text-muted-foreground'
  }

  return (
    <div className="p-6 lg:p-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1 font-sans leading-relaxed">Manage and schedule your social media content</p>
        </div>
        <Button onClick={() => onNavigate('creator')} className="font-sans" style={{ borderRadius: 0 }}>
          <FiPlusCircle className="mr-2 h-4 w-4" />
          Create New Post
        </Button>
      </div>

      <Separator />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3">
          <div className="border border-border bg-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-lg font-bold tracking-tight flex items-center gap-2">
                <FiCalendar className="h-5 w-5" />
                {format(currentMonth, 'MMMM yyyy')}
              </h2>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={() => setCurrentMonth(prev => subMonths(prev, 1))} style={{ borderRadius: 0 }}>
                  <FiChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setCurrentMonth(new Date())} style={{ borderRadius: 0 }}>
                  Today
                </Button>
                <Button variant="outline" size="sm" onClick={() => setCurrentMonth(prev => addMonths(prev, 1))} style={{ borderRadius: 0 }}>
                  <FiChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-0">
              {WEEKDAYS.map(day => (
                <div key={day} className="text-center text-xs font-medium text-muted-foreground py-2 border-b border-border uppercase tracking-wider">
                  {day}
                </div>
              ))}
              {Array.from({ length: startDayOfWeek }).map((_, i) => (
                <div key={`empty-${i}`} className="h-20 border-b border-r border-border bg-muted/30" />
              ))}
              {calendarDays.map(day => {
                const dayPosts = getPostsForDay(day)
                const isToday = isSameDay(day, new Date())
                return (
                  <div key={day.toISOString()} className={`h-20 border-b border-r border-border p-1 relative ${isToday ? 'bg-secondary' : 'bg-card'}`}>
                    <span className={`text-xs font-sans ${isToday ? 'font-bold text-foreground' : 'text-muted-foreground'}`}>
                      {format(day, 'd')}
                    </span>
                    <div className="mt-1 space-y-0.5">
                      {dayPosts.slice(0, 2).map(p => (
                        <div key={p.id} className="w-full h-1.5 bg-foreground" title={p.caption} />
                      ))}
                      {dayPosts.length > 2 && (
                        <span className="text-[10px] text-muted-foreground">+{dayPosts.length - 2}</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="border border-border bg-card">
            <div className="p-4 border-b border-border">
              <h2 className="font-serif text-lg font-bold tracking-tight flex items-center gap-2">
                <FiClock className="h-5 w-5" />
                Upcoming Posts
              </h2>
            </div>
            <ScrollArea className="h-[500px]">
              {upcomingPosts.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-muted-foreground text-sm font-sans leading-relaxed">No upcoming posts scheduled.</p>
                  <Button variant="outline" className="mt-4 font-sans" onClick={() => onNavigate('creator')} style={{ borderRadius: 0 }}>
                    <FiPlusCircle className="mr-2 h-4 w-4" />
                    Create your first post
                  </Button>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {upcomingPosts.map(post => (
                    <div key={post.id} className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-sans leading-relaxed line-clamp-2 flex-1">{post.caption}</p>
                        <Badge variant="outline" className={`text-[10px] shrink-0 ${statusColor(post.status)}`} style={{ borderRadius: 0 }}>
                          {post.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground font-sans">
                        <span className="flex items-center gap-1">
                          <FiTwitter className="h-3 w-3" />
                          Twitter
                        </span>
                        <span className="flex items-center gap-1">
                          <FiClock className="h-3 w-3" />
                          {post.scheduledTime ? format(new Date(post.scheduledTime), 'MMM d, h:mm a') : 'Not set'}
                        </span>
                        {post.recurrence && (
                          <Badge variant="secondary" className="text-[10px]" style={{ borderRadius: 0 }}>{post.recurrence}</Badge>
                        )}
                      </div>
                      <div className="flex gap-1 flex-wrap">
                        {Array.isArray(post.hashtags) && post.hashtags.slice(0, 3).map(tag => (
                          <span key={tag} className="text-[10px] text-muted-foreground font-sans">#{tag}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </div>
    </div>
  )
}
