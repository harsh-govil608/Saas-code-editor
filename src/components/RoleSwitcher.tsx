"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useUserRole } from "@/hooks/useUserRole";
import { Button } from "./ui/button";
import { UserCog } from "lucide-react";
import { toast } from "react-hot-toast";

/**
 * Self-service role switch. Users are created as "candidate"; there was previously no
 * way to become an interviewer (the interviewer experience was unreachable without
 * editing the database). This exposes `users.updateMyRole`.
 */
export default function RoleSwitcher() {
  const { isInterviewer, isLoading } = useUserRole();
  const updateRole = useMutation(api.users.updateMyRole);
  const [saving, setSaving] = useState(false);

  if (isLoading) return null;

  const target = isInterviewer ? "candidate" : "interviewer";

  const handleSwitch = async () => {
    setSaving(true);
    try {
      await updateRole({ role: target });
      toast.success(
        target === "interviewer" ? "You're now an interviewer" : "You're now a candidate"
      );
    } catch {
      toast.error("Could not update role");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Button variant="outline" size="sm" disabled={saving} onClick={handleSwitch}>
      <UserCog className="h-4 w-4 mr-2" />
      {isInterviewer ? "Switch to Candidate" : "Become an Interviewer"}
    </Button>
  );
}
