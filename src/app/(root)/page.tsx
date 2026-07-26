"use client";

import ActionCard from "@/components/ActionCard";
import { QUICK_ACTIONS } from "@/constants";
import { useUserRole } from "@/hooks/useUserRole";
import { useQuery } from "convex/react";
import { useState } from "react";
import { api } from "@convex/_generated/api";
import { useRouter } from "next/navigation";
import MeetingModal from "@/components/MeetingModal";
import LoaderUI from "@/components/LoaderUI";
import { Loader2Icon, Calendar, Video, Users, FolderOpen } from "lucide-react";
import MeetingCard from "@/components/MeetingCard";
import Link from "next/link";
import LiveActivityFeed from "@/components/LiveActivityFeed";
import DynamicUserStatus from "@/components/DynamicUserStatus";
import RoleSwitcher from "@/components/RoleSwitcher";

export default function Home() {
  const router = useRouter();

  const { isInterviewer, isLoading } = useUserRole();
  const interviews = useQuery(api.interviews.getMyInterviews);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"start" | "join">();

  const handleQuickAction = (title: string) => {
    switch (title) {
      case "New Call":
        setModalType("start");
        setShowModal(true);
        break;
      case "Join Interview":
        setModalType("join");
        setShowModal(true);
        break;
      default:
        router.push(`/${title.toLowerCase()}`);
    }
  };

  if (isLoading) return <LoaderUI />;

  return (
    <div className="container max-w-7xl mx-auto p-6">
      {/* WELCOME SECTION */}
      <div className="rounded-lg bg-card p-6 border shadow-sm mb-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
                Welcome back!
              </h1>
              <p className="text-muted-foreground mt-2">
                {isInterviewer
                  ? "Manage your interviews and review candidates effectively"
                  : "Access your upcoming interviews and preparations"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <RoleSwitcher />
              <DynamicUserStatus />
            </div>
          </div>
        </div>

        {/* Quick Actions for Both Roles */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/schedule">
              <div className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                <Calendar className="h-8 w-8 mb-2 text-emerald-500" />
                <h3 className="font-semibold">Schedule</h3>
                <p className="text-sm text-muted-foreground">View interview schedule</p>
              </div>
            </Link>
            
            <Link href="/recordings">
              <div className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                <Video className="h-8 w-8 mb-2 text-blue-500" />
                <h3 className="font-semibold">Recordings</h3>
                <p className="text-sm text-muted-foreground">Past interview recordings</p>
              </div>
            </Link>
            
            <div 
              onClick={() => {
                setModalType("join");
                setShowModal(true);
              }}
              className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer"
            >
              <Users className="h-8 w-8 mb-2 text-purple-500" />
              <h3 className="font-semibold">Join Meeting</h3>
              <p className="text-sm text-muted-foreground">Join with meeting ID</p>
            </div>
            
            {isInterviewer && (
              <div 
                onClick={() => {
                  setModalType("start");
                  setShowModal(true);
                }}
                className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer"
              >
                <FolderOpen className="h-8 w-8 mb-2 text-green-500" />
                <h3 className="font-semibold">Start Meeting</h3>
                <p className="text-sm text-muted-foreground">Create instant meeting</p>
              </div>
            )}
          </div>
        </div>

        {/* Main Content with Live Activity */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {isInterviewer ? (
              <>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {QUICK_ACTIONS.map((action) => (
                    <ActionCard
                      key={action.title}
                      action={action}
                      onClick={() => handleQuickAction(action.title)}
                    />
                  ))}
                </div>
              </>
            ) : (
          <>
            <div>
              <h1 className="text-3xl font-bold">Your Interviews</h1>
              <p className="text-muted-foreground mt-1">View and join your scheduled interviews</p>
            </div>

            <div className="mt-8">
              {interviews === undefined ? (
                <div className="flex justify-center py-12">
                  <Loader2Icon className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : interviews.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {interviews.map((interview) => (
                    <MeetingCard key={interview._id} interview={interview} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  You have no scheduled interviews at the moment
                </div>
              )}
            </div>
          </>
            )}
          </div>
          
          {/* Live Activity Feed */}
          <div className="lg:col-span-1">
            <LiveActivityFeed />
          </div>
        </div>
        
        {/* Meeting Modal */}
        <MeetingModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title={modalType === "join" ? "Join Meeting" : "Start Meeting"}
          isJoinMeeting={modalType === "join"}
        />
    </div>
  );
}