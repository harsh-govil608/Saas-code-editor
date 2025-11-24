"use client"
import React, { useState } from 'react'
import { ModeToggle } from './ModeToggle'
import { CodeIcon, Calendar, Video, Users, FolderOpen, Code } from 'lucide-react'
import { SignedIn, UserButton } from '@clerk/nextjs'
import DashboardBtn from './DashboardBtn'
import Link from 'next/link'
import { useUserRole } from '@/hooks/useUserRole'
import { Button } from './ui/button'
import MeetingModal from './MeetingModal'
import RealtimeNotifications from './RealtimeNotifications'
import RealtimePresence from './RealtimePresence'

function Navbar() {
  const { isInterviewer } = useUserRole()
  const [showMeetingModal, setShowMeetingModal] = useState(false)
  
  return (
    <nav className="border-b">
      <div className="flex h-16 items-center px-4 container mx-auto">
        <Link href="/" className="flex items-center gap-2 font-semibold text-2xl mr-6 font-mono hover:opacity-80 transition-opacity">
        <CodeIcon className="size-8 text-emerald-500"/>
        <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
            Coder
        </span>
        </Link>
        
        {/* NAVIGATION LINKS */}
        <SignedIn>
            <div className="hidden md:flex items-center gap-2 flex-1">
                <Link href="/">
                    <Button variant="ghost" size="sm" className="gap-2">
                        <Users className="size-4"/>
                        <span className="hidden lg:inline">Home</span>
                    </Button>
                </Link>
                
                <Link href="/schedule">
                    <Button variant="ghost" size="sm" className="gap-2">
                        <Calendar className="size-4"/>
                        <span className="hidden lg:inline">Schedule</span>
                    </Button>
                </Link>
                
                <Link href="/recordings">
                    <Button variant="ghost" size="sm" className="gap-2">
                        <Video className="size-4"/>
                        <span className="hidden lg:inline">Recordings</span>
                    </Button>
                </Link>
                
                <Link href="/code-editor">
                    <Button variant="ghost" size="sm" className="gap-2">
                        <Code className="size-4"/>
                        <span className="hidden lg:inline">Code Editor</span>
                    </Button>
                </Link>
                
                {isInterviewer && (
                    <Button 
                        variant="ghost" 
                        size="sm" 
                        className="gap-2"
                        onClick={() => setShowMeetingModal(true)}
                    >
                        <FolderOpen className="size-4"/>
                        New Meeting
                    </Button>
                )}
            </div>
            
            {/* RIGHT-SIDE- ACTIONS*/}
            <div className="flex items-center space-x-4 ml-auto">
                <RealtimePresence />
                <RealtimeNotifications />
                <DashboardBtn/>
                <ModeToggle/>
                <UserButton/>
            </div>
        </SignedIn>
      </div>
      
      {/* Meeting Modal */}
      <MeetingModal
        isOpen={showMeetingModal}
        onClose={() => setShowMeetingModal(false)}
        title="Start Meeting"
        isJoinMeeting={false}
      />
    </nav>
  )
}

export default Navbar
