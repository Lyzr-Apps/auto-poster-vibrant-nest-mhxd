'use client'

import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FiClock, FiTwitter, FiCalendar, FiExternalLink, FiImage } from 'react-icons/fi'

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

interface PostHistorySectionProps {
  posts: Post[]
  showSample: boolean
}

const SAMPLE_HISTORY: Post[] = [
  {
    id: 'hist-1',
    photoUrl: '',
    caption: 'Golden hour magic hitting different today. The sky painted in shades of amber and rose.',
    hashtags: ['goldenhour', 'sunsetvibes', 'naturephotography', 'travelgram'],
    tone: 'warm and dreamy',
    category: 'Travel & Nature',
    sceneDescription: 'A sunset over the ocean with golden light reflecting off calm waves',
    scheduledTime: new Date(Date.now() - 86400000).toISOString(),
    recurrence: null,
    status: 'posted',
    twitterUrl: 'https://twitter.com/user/status/1234567890',
    calendarEventId: 'cal_evt_1',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 'hist-2',
    photoUrl: '',
    caption: 'Morning coffee and code. The best kind of Monday motivation.',
    hashtags: ['mondaymotivation', 'devlife', 'coffeetime'],
    tone: 'energetic',
    category: 'Lifestyle',
    sceneDescription: 'A laptop next to a coffee cup on a wooden desk',
    scheduledTime: new Date(Date.now() + 86400000).toISOString(),
    recurrence: 'weekly',
    status: 'scheduled',
    twitterUrl: null,
    calendarEventId: 'cal_evt_2',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'hist-3',
    photoUrl: '',
    caption: 'Street art tells stories that words cannot. Found this gem exploring downtown.',
    hashtags: ['streetart', 'urbanexplore', 'artistry', 'photography'],
    tone: 'contemplative',
    category: 'Art & Culture',
    sceneDescription: 'Colorful graffiti mural on a brick wall in an urban alley',
    scheduledTime: new Date(Date.now() - 259200000).toISOString(),
    recurrence: null,
    status: 'posted',
    twitterUrl: 'https://twitter.com/user/status/9876543210',
    calendarEventId: null,
    createdAt: new Date(Date.now() - 345600000).toISOString(),
  },
]

type FilterType = 'all' | 'scheduled' | 'posted'

export default function PostHistorySection({ posts, showSample }: PostHistorySectionProps) {
  const [filter, setFilter] = useState<FilterType>('all')
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)

  const displayPosts = showSample ? [...SAMPLE_HISTORY, ...posts] : posts

  const filteredPosts = useMemo(() => {
    if (filter === 'all') return displayPosts
    return displayPosts.filter(p => p.status === filter)
  }, [displayPosts, filter])

  const statusBadge = (status: string) => {
    if (status === 'posted') return 'bg-green-600 text-white border-green-600'
    if (status === 'scheduled') return 'bg-foreground text-background border-foreground'
    return 'bg-muted text-muted-foreground border-border'
  }

  const counts = useMemo(() => ({
    all: displayPosts.length,
    scheduled: displayPosts.filter(p => p.status === 'scheduled').length,
    posted: displayPosts.filter(p => p.status === 'posted').length,
  }), [displayPosts])

  return (
    <div className="p-6 lg:p-10 space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight">Post History</h1>
        <p className="text-muted-foreground text-sm mt-1 font-sans leading-relaxed">View and manage all your created posts</p>
      </div>

      <Separator />

      {/* Filter tabs */}
      <div className="flex gap-0 border border-border w-fit">
        {(['all', 'scheduled', 'posted'] as FilterType[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-5 py-2 text-sm font-sans capitalize transition-colors border-r border-border last:border-r-0 ${filter === f ? 'bg-foreground text-background' : 'bg-card text-foreground hover:bg-muted'}`}
          >
            {f} ({counts[f]})
          </button>
        ))}
      </div>

      {/* Posts list */}
      {filteredPosts.length === 0 ? (
        <div className="border border-border bg-card p-12 text-center">
          <FiImage className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground font-sans text-sm">No posts found for this filter.</p>
        </div>
      ) : (
        <ScrollArea className="h-[600px]">
          <div className="space-y-3">
            {filteredPosts.map(post => (
              <div
                key={post.id}
                className="border border-border bg-card p-4 cursor-pointer transition-colors hover:bg-muted/30"
                onClick={() => setSelectedPost(post)}
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-muted flex items-center justify-center shrink-0 border border-border">
                    {post.photoUrl ? (
                      <img src={post.photoUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <FiImage className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-sm font-sans leading-relaxed line-clamp-2">{post.caption}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground font-sans">
                      <span className="flex items-center gap-1">
                        <FiTwitter className="h-3 w-3" />
                        Twitter
                      </span>
                      <span className="flex items-center gap-1">
                        <FiClock className="h-3 w-3" />
                        {post.scheduledTime ? format(new Date(post.scheduledTime), 'MMM d, yyyy h:mm a') : 'Not set'}
                      </span>
                      {post.recurrence && (
                        <span className="flex items-center gap-1">
                          <FiCalendar className="h-3 w-3" />
                          {post.recurrence}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-1 flex-wrap">
                      {Array.isArray(post.hashtags) && post.hashtags.slice(0, 5).map(tag => (
                        <span key={tag} className="text-[10px] text-muted-foreground">#{tag}</span>
                      ))}
                    </div>
                  </div>
                  <Badge variant="outline" className={`text-[10px] shrink-0 ${statusBadge(post.status)}`} style={{ borderRadius: 0 }}>
                    {post.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      )}

      {/* Post Detail Dialog */}
      <Dialog open={!!selectedPost} onOpenChange={(open) => { if (!open) setSelectedPost(null) }}>
        <DialogContent className="max-w-lg" style={{ borderRadius: 0 }}>
          <DialogHeader>
            <DialogTitle className="font-serif tracking-tight">Post Details</DialogTitle>
          </DialogHeader>
          {selectedPost && (
            <div className="space-y-4">
              {selectedPost.photoUrl && (
                <img src={selectedPost.photoUrl} alt="" className="w-full h-48 object-cover border border-border" />
              )}
              <div>
                <Label className="text-xs text-muted-foreground font-sans">Caption</Label>
                <p className="text-sm font-sans leading-relaxed mt-1">{selectedPost.caption}</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {Array.isArray(selectedPost.hashtags) && selectedPost.hashtags.map(tag => (
                  <Badge key={tag} variant="outline" className="text-xs" style={{ borderRadius: 0 }}>#{tag}</Badge>
                ))}
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-3 text-sm font-sans">
                <div>
                  <span className="text-xs text-muted-foreground block">Status</span>
                  <Badge variant="outline" className={`text-xs mt-1 ${statusBadge(selectedPost.status)}`} style={{ borderRadius: 0 }}>
                    {selectedPost.status}
                  </Badge>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">Category</span>
                  <span className="text-sm">{selectedPost.category || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">Tone</span>
                  <span className="text-sm">{selectedPost.tone || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">Recurrence</span>
                  <span className="text-sm capitalize">{selectedPost.recurrence || 'One-time'}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-xs text-muted-foreground block">Scheduled Time</span>
                  <span className="text-sm">{selectedPost.scheduledTime ? format(new Date(selectedPost.scheduledTime), 'MMMM d, yyyy h:mm a') : 'N/A'}</span>
                </div>
                {selectedPost.sceneDescription && (
                  <div className="col-span-2">
                    <span className="text-xs text-muted-foreground block">Scene Description</span>
                    <span className="text-sm">{selectedPost.sceneDescription}</span>
                  </div>
                )}
              </div>
              {selectedPost.twitterUrl && (
                <a href={selectedPost.twitterUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm font-sans underline" style={{ color: 'hsl(220, 70%, 45%)' }}>
                  <FiExternalLink className="h-4 w-4" />
                  View on Twitter
                </a>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={className}>{children}</span>
}
