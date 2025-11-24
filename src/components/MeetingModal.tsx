import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import useMeetingActions from "@/hooks/useMeetingActions";

interface MeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  isJoinMeeting: boolean;
}

function MeetingModal({ isOpen, onClose, title, isJoinMeeting }: MeetingModalProps) {
  const [meetingUrl, setMeetingUrl] = useState("");
  const { createInstantMeeting, joinMeeting } = useMeetingActions();

  const handleStart = () => {
    if (isJoinMeeting) {
      // Check if meetingUrl exists before processing
      if (!meetingUrl || typeof meetingUrl !== 'string') {
        return;
      }
      
      // Extract meeting ID from URL or use as-is if it's just an ID
      let meetingId = meetingUrl.trim();
      if (meetingUrl.includes('/')) {
        meetingId = meetingUrl.split("/").pop() || "";
      }
      if (meetingId) {
        joinMeeting(meetingId);
        setMeetingUrl("");
        onClose();
      }
    } else {
      createInstantMeeting();
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {isJoinMeeting && (
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">
                Enter meeting ID or paste meeting link
              </label>
              <Input
                placeholder="e.g., abc-123-xyz or http://localhost:3004/meeting/abc-123-xyz"
                value={meetingUrl}
                onChange={(e) => setMeetingUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && meetingUrl.trim()) {
                    handleStart();
                  }
                }}
              />
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleStart} disabled={isJoinMeeting && !meetingUrl.trim()}>
              {isJoinMeeting ? "Join Meeting" : "Start Meeting"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
export default MeetingModal;