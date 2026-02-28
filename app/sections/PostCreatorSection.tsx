'use client'

import { useState, useRef, useCallback } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiUpload, FiImage, FiHash, FiSend, FiCalendar, FiTwitter, FiRefreshCw, FiX, FiCheck, FiEdit3, FiPlus } from 'react-icons/fi'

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

interface PostCreatorSectionProps {
  onPostCreated: (post: Post) => void
  activeAgentId: string | null
  setActiveAgentId: (id: string | null) => void
}

const CONTENT_MANAGER_ID = '69a2872263d7518fcdafa1d4'
const POST_SCHEDULE_ID = '69a28713d6fa89687c20afc6'

function parseAgentResponse(result: any) {
  let data = result?.response?.result
  if (typeof data === 'string') {
    data = parseLLMJson(data)
  }
  if (!data || (typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length === 0)) {
    data = parseLLMJson(result?.response)
  }
  if (!data || (typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length === 0)) {
    data = parseLLMJson(result)
  }
  return data
}

export default function PostCreatorSection({ onPostCreated, activeAgentId, setActiveAgentId }: PostCreatorSectionProps) {
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string>('')
  const [caption, setCaption] = useState('')
  const [hashtags, setHashtags] = useState<string[]>([])
  const [tone, setTone] = useState('')
  const [category, setCategory] = useState('')
  const [sceneDescription, setSceneDescription] = useState('')
  const [newHashtag, setNewHashtag] = useState('')
  const [scheduleMode, setScheduleMode] = useState<'now' | 'schedule'>('now')
  const [scheduledDateTime, setScheduledDateTime] = useState('')
  const [isRecurring, setIsRecurring] = useState(false)
  const [recurrenceFrequency, setRecurrenceFrequency] = useState('weekly')
  const [generating, setGenerating] = useState(false)
  const [posting, setPosting] = useState(false)
  const [genError, setGenError] = useState('')
  const [postError, setPostError] = useState('')
  const [postSuccess, setPostSuccess] = useState('')
  const [postResult, setPostResult] = useState<any>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = useCallback((file: File) => {
    setPhotoFile(file)
    const url = URL.createObjectURL(file)
    setPhotoPreview(url)
    setGenError('')
    setPostError('')
    setPostSuccess('')
    setPostResult(null)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      handleFileSelect(file)
    }
  }, [handleFileSelect])

  const handleGenerate = async () => {
    if (!photoFile) {
      setGenError('Please upload a photo first.')
      return
    }
    setGenerating(true)
    setGenError('')
    setActiveAgentId(CONTENT_MANAGER_ID)

    try {
      const uploadResult = await uploadFiles(photoFile)
      if (!uploadResult.success) {
        setGenError('Photo upload failed. Please try again.')
        setGenerating(false)
        setActiveAgentId(null)
        return
      }
      const assetIds = uploadResult.asset_ids

      const genResult = await callAIAgent(
        'Analyze this uploaded photo and generate an engaging social media caption and relevant hashtags. The photo has been uploaded as assets.',
        CONTENT_MANAGER_ID,
        { assets: assetIds }
      )

      if (genResult.success) {
        const data = parseAgentResponse(genResult)
        if (data) {
          setCaption(data?.caption ?? '')
          setTone(data?.tone ?? '')
          setSceneDescription(data?.scene_description ?? '')
          setHashtags(Array.isArray(data?.hashtags) ? data.hashtags : [])
          setCategory(data?.category ?? '')
        } else {
          setGenError('Could not parse AI response. Please try again.')
        }
      } else {
        setGenError(genResult?.error ?? 'Content generation failed.')
      }
    } catch (err: any) {
      setGenError(err?.message ?? 'An unexpected error occurred.')
    } finally {
      setGenerating(false)
      setActiveAgentId(null)
    }
  }

  const handlePost = async () => {
    if (!caption.trim()) {
      setPostError('Please add a caption before posting.')
      return
    }
    setPosting(true)
    setPostError('')
    setPostSuccess('')
    setPostResult(null)
    setActiveAgentId(POST_SCHEDULE_ID)

    try {
      const hashtagStr = Array.isArray(hashtags) && hashtags.length > 0
        ? hashtags.map(h => `#${h.replace(/^#/, '')}`).join(' ')
        : ''

      const postMessage = `Post to Twitter with the following content:
Caption: ${caption}
Hashtags: ${hashtagStr}
${scheduleMode === 'now' ? 'Post immediately.' : `Schedule for: ${scheduledDateTime}`}
${isRecurring ? `Recurrence: ${recurrenceFrequency}` : 'One-time post.'}
Create a Google Calendar event for this post.`

      const result = await callAIAgent(postMessage, POST_SCHEDULE_ID)

      if (result.success) {
        const data = parseAgentResponse(result)
        setPostResult(data)
        setPostSuccess(data?.message ?? 'Post submitted successfully!')

        const newPost: Post = {
          id: `post-${Date.now()}`,
          photoUrl: photoPreview,
          caption,
          hashtags,
          tone,
          category,
          sceneDescription,
          scheduledTime: scheduleMode === 'schedule' ? scheduledDateTime : new Date().toISOString(),
          recurrence: isRecurring ? recurrenceFrequency : null,
          status: scheduleMode === 'now' ? 'posted' : 'scheduled',
          twitterUrl: data?.post_url ?? null,
          calendarEventId: data?.calendar_event_id ?? null,
          createdAt: new Date().toISOString(),
        }
        onPostCreated(newPost)
      } else {
        setPostError(result?.error ?? 'Failed to post. Please try again.')
      }
    } catch (err: any) {
      setPostError(err?.message ?? 'An unexpected error occurred.')
    } finally {
      setPosting(false)
      setActiveAgentId(null)
    }
  }

  const removeHashtag = (index: number) => {
    setHashtags(prev => prev.filter((_, i) => i !== index))
  }

  const addHashtag = () => {
    const tag = newHashtag.trim().replace(/^#/, '')
    if (tag && !hashtags.includes(tag)) {
      setHashtags(prev => [...prev, tag])
      setNewHashtag('')
    }
  }

  const resetForm = () => {
    setPhotoFile(null)
    setPhotoPreview('')
    setCaption('')
    setHashtags([])
    setTone('')
    setCategory('')
    setSceneDescription('')
    setScheduleMode('now')
    setScheduledDateTime('')
    setIsRecurring(false)
    setPostError('')
    setPostSuccess('')
    setPostResult(null)
    setGenError('')
  }

  const charCount = caption.length

  return (
    <div className="p-6 lg:p-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">Create Post</h1>
          <p className="text-muted-foreground text-sm mt-1 font-sans leading-relaxed">Upload a photo, generate AI content, and publish to Twitter</p>
        </div>
        <Button variant="outline" onClick={resetForm} style={{ borderRadius: 0 }}>
          <FiRefreshCw className="mr-2 h-4 w-4" />
          Reset
        </Button>
      </div>

      <Separator />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Photo Upload + Preview */}
        <div className="space-y-6">
          <div>
            <Label className="text-sm font-medium font-sans mb-2 block">Photo</Label>
            <div
              className={`border-2 border-dashed border-border bg-muted/30 flex flex-col items-center justify-center cursor-pointer transition-colors hover:bg-muted/50 ${photoPreview ? 'p-2' : 'p-12'}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={handleDrop}
            >
              {photoPreview ? (
                <div className="relative w-full">
                  <img src={photoPreview} alt="Preview" className="w-full h-auto max-h-[400px] object-contain" />
                  <button
                    className="absolute top-2 right-2 bg-foreground text-background p-1"
                    onClick={e => { e.stopPropagation(); setPhotoFile(null); setPhotoPreview(''); }}
                  >
                    <FiX className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <>
                  <FiUpload className="h-8 w-8 text-muted-foreground mb-3" />
                  <p className="text-sm text-muted-foreground font-sans">Drag and drop your photo here</p>
                  <p className="text-xs text-muted-foreground font-sans mt-1">or click to browse</p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={e => {
                  const file = e.target.files?.[0]
                  if (file) handleFileSelect(file)
                }}
              />
            </div>
          </div>

          <Button onClick={handleGenerate} disabled={generating || !photoFile} className="w-full font-sans" style={{ borderRadius: 0 }}>
            {generating ? (
              <><FiRefreshCw className="mr-2 h-4 w-4 animate-spin" />Generating Content...</>
            ) : (
              <><FiImage className="mr-2 h-4 w-4" />Generate Content with AI</>
            )}
          </Button>

          {genError && (
            <div className="border border-destructive bg-destructive/10 p-3">
              <p className="text-sm text-destructive font-sans">{genError}</p>
            </div>
          )}

          {/* AI Analysis Details */}
          {(tone || category || sceneDescription) && (
            <div className="border border-border bg-card p-4 space-y-3">
              <h3 className="font-serif text-sm font-bold tracking-tight">AI Analysis</h3>
              {sceneDescription && (
                <div>
                  <Label className="text-xs text-muted-foreground font-sans">Scene</Label>
                  <p className="text-sm font-sans leading-relaxed">{sceneDescription}</p>
                </div>
              )}
              <div className="flex gap-4">
                {tone && (
                  <div>
                    <Label className="text-xs text-muted-foreground font-sans">Tone</Label>
                    <Badge variant="secondary" style={{ borderRadius: 0 }} className="ml-2 text-xs">{tone}</Badge>
                  </div>
                )}
                {category && (
                  <div>
                    <Label className="text-xs text-muted-foreground font-sans">Category</Label>
                    <Badge variant="secondary" style={{ borderRadius: 0 }} className="ml-2 text-xs">{category}</Badge>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Twitter Preview */}
          {caption && (
            <div className="border border-border bg-card p-4 space-y-3">
              <h3 className="font-serif text-sm font-bold tracking-tight flex items-center gap-2">
                <FiTwitter className="h-4 w-4" /> Post Preview
              </h3>
              <div className="border border-border p-4 bg-background">
                <div className="flex gap-3">
                  <div className="w-10 h-10 bg-muted flex items-center justify-center shrink-0">
                    <FiTwitter className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-sans text-sm font-bold">PostPilot</span>
                      <span className="text-xs text-muted-foreground font-sans">@postpilot</span>
                    </div>
                    <p className="text-sm font-sans leading-relaxed mt-1 whitespace-pre-wrap">{caption}</p>
                    {Array.isArray(hashtags) && hashtags.length > 0 && (
                      <p className="text-sm mt-1" style={{ color: 'hsl(220, 70%, 45%)' }}>
                        {hashtags.map(h => `#${h.replace(/^#/, '')}`).join(' ')}
                      </p>
                    )}
                    {photoPreview && (
                      <img src={photoPreview} alt="Preview" className="mt-2 w-full h-40 object-cover border border-border" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Caption, Hashtags, Scheduling */}
        <div className="space-y-6">
          {generating ? (
            <div className="space-y-4">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-6 w-24" />
              <div className="flex gap-2">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-20" />
              </div>
            </div>
          ) : (
            <>
              {/* Caption */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm font-medium font-sans flex items-center gap-2">
                    <FiEdit3 className="h-4 w-4" /> Caption
                  </Label>
                  <span className={`text-xs font-sans ${charCount > 280 ? 'text-destructive font-bold' : 'text-muted-foreground'}`}>
                    {charCount}/280
                  </span>
                </div>
                <Textarea
                  value={caption}
                  onChange={e => setCaption(e.target.value)}
                  placeholder="Your caption will appear here after AI generation, or type your own..."
                  rows={5}
                  className="font-sans text-sm leading-relaxed resize-none"
                  style={{ borderRadius: 0 }}
                />
              </div>

              {/* Hashtags */}
              <div>
                <Label className="text-sm font-medium font-sans mb-2 block flex items-center gap-2">
                  <FiHash className="h-4 w-4" /> Hashtags
                </Label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {Array.isArray(hashtags) && hashtags.map((tag, i) => (
                    <Badge key={`${tag}-${i}`} variant="outline" className="text-xs font-sans flex items-center gap-1 py-1 px-2" style={{ borderRadius: 0 }}>
                      #{tag.replace(/^#/, '')}
                      <button onClick={() => removeHashtag(i)} className="ml-1 hover:text-destructive">
                        <FiX className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                  {(!Array.isArray(hashtags) || hashtags.length === 0) && (
                    <span className="text-xs text-muted-foreground font-sans">No hashtags yet</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newHashtag}
                    onChange={e => setNewHashtag(e.target.value)}
                    placeholder="Add hashtag..."
                    className="font-sans text-sm"
                    style={{ borderRadius: 0 }}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addHashtag(); } }}
                  />
                  <Button variant="outline" onClick={addHashtag} size="sm" style={{ borderRadius: 0 }}>
                    <FiPlus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <Separator />

              {/* Schedule */}
              <div className="space-y-4">
                <Label className="text-sm font-medium font-sans flex items-center gap-2">
                  <FiCalendar className="h-4 w-4" /> Scheduling
                </Label>
                <div className="flex items-center gap-4">
                  <button
                    className={`px-4 py-2 text-sm font-sans border transition-colors ${scheduleMode === 'now' ? 'bg-foreground text-background border-foreground' : 'bg-card text-foreground border-border'}`}
                    onClick={() => setScheduleMode('now')}
                  >
                    Post Now
                  </button>
                  <button
                    className={`px-4 py-2 text-sm font-sans border transition-colors ${scheduleMode === 'schedule' ? 'bg-foreground text-background border-foreground' : 'bg-card text-foreground border-border'}`}
                    onClick={() => setScheduleMode('schedule')}
                  >
                    Schedule
                  </button>
                </div>

                {scheduleMode === 'schedule' && (
                  <div className="space-y-4">
                    <div>
                      <Label className="text-xs text-muted-foreground font-sans mb-1 block">Date & Time</Label>
                      <Input
                        type="datetime-local"
                        value={scheduledDateTime}
                        onChange={e => setScheduledDateTime(e.target.value)}
                        className="font-sans text-sm"
                        style={{ borderRadius: 0 }}
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <Switch checked={isRecurring} onCheckedChange={setIsRecurring} />
                      <Label className="text-sm font-sans">Recurring post</Label>
                    </div>
                    {isRecurring && (
                      <Select value={recurrenceFrequency} onValueChange={setRecurrenceFrequency}>
                        <SelectTrigger style={{ borderRadius: 0 }} className="font-sans text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent style={{ borderRadius: 0 }}>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                )}
              </div>

              <Separator />

              {/* Post Button */}
              <Button
                onClick={handlePost}
                disabled={posting || !caption.trim() || (scheduleMode === 'schedule' && !scheduledDateTime)}
                className="w-full font-sans text-base py-6"
                style={{ borderRadius: 0, backgroundColor: 'hsl(0, 80%, 45%)', color: 'white' }}
              >
                {posting ? (
                  <><FiRefreshCw className="mr-2 h-5 w-5 animate-spin" />Publishing...</>
                ) : (
                  <><FiSend className="mr-2 h-5 w-5" />{scheduleMode === 'now' ? 'Approve & Post Now' : 'Approve & Schedule'}</>
                )}
              </Button>

              {postError && (
                <div className="border border-destructive bg-destructive/10 p-3">
                  <p className="text-sm text-destructive font-sans">{postError}</p>
                </div>
              )}

              {postSuccess && (
                <div className="border border-green-600 bg-green-50 p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <FiCheck className="h-5 w-5 text-green-600" />
                    <p className="text-sm font-sans font-medium text-green-800">{postSuccess}</p>
                  </div>
                  {postResult?.post_url && (
                    <a href={postResult.post_url} target="_blank" rel="noopener noreferrer" className="text-sm font-sans underline" style={{ color: 'hsl(220, 70%, 45%)' }}>
                      View on Twitter
                    </a>
                  )}
                  {postResult?.post_status && (
                    <p className="text-xs text-muted-foreground font-sans">Post Status: {postResult.post_status}</p>
                  )}
                  {postResult?.calendar_event_status && (
                    <p className="text-xs text-muted-foreground font-sans">Calendar: {postResult.calendar_event_status}</p>
                  )}
                  {postResult?.calendar_event_id && (
                    <p className="text-xs text-muted-foreground font-sans">Event ID: {postResult.calendar_event_id}</p>
                  )}
                  {postResult?.scheduled_time && (
                    <p className="text-xs text-muted-foreground font-sans">Scheduled: {postResult.scheduled_time}</p>
                  )}
                  <Button variant="outline" onClick={resetForm} className="mt-2 font-sans" style={{ borderRadius: 0 }}>
                    Create Another Post
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
