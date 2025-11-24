"use client";

import { useUserRole } from "@/hooks/useUserRole";
import LoaderUI from "@/components/LoaderUI";
import InterviewScheduleUI from "./InterviewScheduleUI";
import InterviewBookingSystem from "@/components/InterviewBookingSystem";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function SchedulePage() {
    const { isLoading } = useUserRole();

    if (isLoading) return <LoaderUI />;

    // Allow all authenticated users to view the schedule
    return (
        <div className="container mx-auto p-6">
            <Tabs defaultValue="schedule" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="schedule">Interview Schedule</TabsTrigger>
                    <TabsTrigger value="booking">Booking System</TabsTrigger>
                </TabsList>
                
                <TabsContent value="schedule">
                    <InterviewScheduleUI />
                </TabsContent>
                
                <TabsContent value="booking">
                    <InterviewBookingSystem />
                </TabsContent>
            </Tabs>
        </div>
    );
}

export default SchedulePage;
