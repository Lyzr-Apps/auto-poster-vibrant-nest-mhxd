'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FiTwitter, FiCalendar, FiCheck, FiSettings, FiHash, FiGlobe } from 'react-icons/fi'

interface SettingsSectionProps {}

export default function SettingsSection({}: SettingsSectionProps) {
  const [defaultHashtagCount, setDefaultHashtagCount] = useState('10')
  const [timezone, setTimezone] = useState('UTC')

  return (
    <div className="p-6 lg:p-10 space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1 font-sans leading-relaxed">Manage your connected accounts and preferences</p>
      </div>

      <Separator />

      {/* Connected Accounts */}
      <div className="space-y-4">
        <h2 className="font-serif text-lg font-bold tracking-tight flex items-center gap-2">
          <FiSettings className="h-5 w-5" />
          Connected Accounts
        </h2>
        <div className="space-y-3">
          <div className="border border-border bg-card p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-foreground text-background flex items-center justify-center">
                <FiTwitter className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-sans font-medium">Twitter / X</p>
                <p className="text-xs text-muted-foreground font-sans">Post tweets and threads to your account</p>
              </div>
            </div>
            <Badge variant="outline" className="text-xs font-sans flex items-center gap-1 border-green-600 text-green-700 bg-green-50" style={{ borderRadius: 0 }}>
              <FiCheck className="h-3 w-3" />
              Connected
            </Badge>
          </div>

          <div className="border border-border bg-card p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-foreground text-background flex items-center justify-center">
                <FiCalendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-sans font-medium">Google Calendar</p>
                <p className="text-xs text-muted-foreground font-sans">Create calendar events for scheduled posts</p>
              </div>
            </div>
            <Badge variant="outline" className="text-xs font-sans flex items-center gap-1 border-green-600 text-green-700 bg-green-50" style={{ borderRadius: 0 }}>
              <FiCheck className="h-3 w-3" />
              Connected
            </Badge>
          </div>
        </div>
      </div>

      <Separator />

      {/* Default Preferences */}
      <div className="space-y-6">
        <h2 className="font-serif text-lg font-bold tracking-tight flex items-center gap-2">
          <FiHash className="h-5 w-5" />
          Default Preferences
        </h2>

        <div className="border border-border bg-card p-5 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="hashtag-count" className="text-sm font-sans font-medium flex items-center gap-2">
              <FiHash className="h-4 w-4" />
              Default Hashtag Count
            </Label>
            <p className="text-xs text-muted-foreground font-sans">Number of hashtags the AI will generate per post</p>
            <Input
              id="hashtag-count"
              type="number"
              min="1"
              max="30"
              value={defaultHashtagCount}
              onChange={e => setDefaultHashtagCount(e.target.value)}
              className="w-32 font-sans text-sm"
              style={{ borderRadius: 0 }}
            />
          </div>

          <Separator />

          <div className="space-y-2">
            <Label className="text-sm font-sans font-medium flex items-center gap-2">
              <FiGlobe className="h-4 w-4" />
              Preferred Timezone
            </Label>
            <p className="text-xs text-muted-foreground font-sans">Used for scheduling posts and calendar events</p>
            <Select value={timezone} onValueChange={setTimezone}>
              <SelectTrigger className="w-64 font-sans text-sm" style={{ borderRadius: 0 }}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent style={{ borderRadius: 0 }}>
                <SelectItem value="UTC">UTC</SelectItem>
                <SelectItem value="America/New_York">Eastern (ET)</SelectItem>
                <SelectItem value="America/Chicago">Central (CT)</SelectItem>
                <SelectItem value="America/Denver">Mountain (MT)</SelectItem>
                <SelectItem value="America/Los_Angeles">Pacific (PT)</SelectItem>
                <SelectItem value="Europe/London">London (GMT)</SelectItem>
                <SelectItem value="Europe/Paris">Paris (CET)</SelectItem>
                <SelectItem value="Asia/Tokyo">Tokyo (JST)</SelectItem>
                <SelectItem value="Asia/Kolkata">India (IST)</SelectItem>
                <SelectItem value="Australia/Sydney">Sydney (AEST)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Separator />

      {/* Agent Info */}
      <div className="space-y-4">
        <h2 className="font-serif text-lg font-bold tracking-tight">Powered by AI Agents</h2>
        <div className="border border-border bg-card p-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
              <div>
                <p className="text-sm font-sans font-medium">Content Generation Manager</p>
                <p className="text-xs text-muted-foreground font-sans">Analyzes photos, generates captions and hashtags</p>
              </div>
              <Badge variant="secondary" className="text-[10px] font-sans" style={{ borderRadius: 0 }}>Manager Agent</Badge>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
              <div>
                <p className="text-sm font-sans font-medium">Caption Writer</p>
                <p className="text-xs text-muted-foreground font-sans">Sub-agent that crafts engaging captions</p>
              </div>
              <Badge variant="secondary" className="text-[10px] font-sans" style={{ borderRadius: 0 }}>Sub-agent</Badge>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
              <div>
                <p className="text-sm font-sans font-medium">Hashtag Generator</p>
                <p className="text-xs text-muted-foreground font-sans">Sub-agent that creates relevant hashtags</p>
              </div>
              <Badge variant="secondary" className="text-[10px] font-sans" style={{ borderRadius: 0 }}>Sub-agent</Badge>
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-sans font-medium">Post & Schedule Agent</p>
                <p className="text-xs text-muted-foreground font-sans">Posts to Twitter and creates calendar events</p>
              </div>
              <Badge variant="secondary" className="text-[10px] font-sans" style={{ borderRadius: 0 }}>Tool Agent</Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
