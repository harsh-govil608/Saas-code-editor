"use client"
import LoaderUI from '@/components/LoaderUI';
import RecordingCard from '@/components/RecordingCard';
import useGetCalls from '@/hooks/useGetCalls';
import { ScrollArea } from '@radix-ui/react-scroll-area';
import { CallRecording } from '@stream-io/video-react-sdk';
import React, { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card';
import { Video, PlayCircle, Download, Share2, Clock, SparklesIcon } from 'lucide-react';
import AnimatedCounter from '@/components/AnimatedCounter';

function RecordingsPage() {
    const {calls, isLoading}=useGetCalls();
    const [recordings, setRecordings]=useState<CallRecording[]>([]);
    const [isDemoMode, setIsDemoMode] = useState(false);

    useEffect(()=>{
        const fetchRecordings= async()=>{
            if(!calls || calls.length === 0) {
                setIsDemoMode(true);
                return;
            }
            try{
                const callData=await Promise.all(calls.map((call=>call.queryRecordings())));
                const allRecordings=callData.flatMap((call)=>call.recordings);
                setRecordings(allRecordings);
            }catch{
                // Use demo mode if Stream.io fails
                setIsDemoMode(true);
            }
        }
        fetchRecordings();
    },[calls]);
    if(isLoading) return <LoaderUI/>
    
    return <div className="container max-w-7xl mx-auto px-6 relative">
        <div className="flex items-center gap-3 mb-4">
            <SparklesIcon className="h-8 w-8 text-purple-500 animate-pulse" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Recordings</h1>
        </div>
        <p className="text-muted-foreground my-1">
            {isDemoMode ? "Demo Mode - Stream.io video not configured" : 
             <>Found <AnimatedCounter target={recordings.length} className="font-bold text-purple-500" /> {recordings.length===1 ? "recording": "recordings"}</>}
        </p>
        <ScrollArea className="h-[calc(100vh-12rem)] mt-3">
            {isDemoMode ? (
                <div className="space-y-6">
                    {/* Demo Recordings */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {[1, 2, 3].map((i) => (
                            <Card key={i} className="group relative overflow-hidden hover:shadow-xl transition-all duration-300 hover-lift animate-bounce-in" style={{ animationDelay: `${i * 100}ms` }}>
                                <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 to-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                
                                <div className="aspect-video relative bg-gradient-to-br from-slate-900 to-slate-800 rounded-t-lg overflow-hidden">
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <PlayCircle className="h-16 w-16 text-white/50 group-hover:scale-110 transition-transform" />
                                    </div>
                                    <div className="absolute top-2 right-2 px-2 py-1 bg-red-500 text-white text-xs rounded-full animate-pulse">
                                        DEMO
                                    </div>
                                    <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 text-white text-xs rounded">
                                        {25 + i * 5}:32
                                    </div>
                                </div>
                                
                                <div className="p-4">
                                    <h3 className="font-semibold group-hover:text-primary transition-colors">
                                        Interview Session #{i}
                                    </h3>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Demo recording - {new Date(Date.now() - i * 86400000).toLocaleDateString()}
                                    </p>
                                    
                                    <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                                        <div className="flex items-center gap-1">
                                            <Clock className="h-3 w-3" />
                                            <span>{25 + i * 5} min</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Download className="h-3 w-3" />
                                            <span>Download</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Share2 className="h-3 w-3" />
                                            <span>Share</span>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                    
                    <Card className="p-6 bg-gradient-to-r from-purple-600/10 to-blue-600/10 border-purple-500/20">
                        <div className="flex items-center gap-4">
                            <Video className="h-12 w-12 text-purple-500" />
                            <div className="flex-1">
                                <p className="font-medium">Recording Feature in Demo Mode</p>
                                <p className="text-sm text-muted-foreground mt-1">
                                    To enable real recordings, configure Stream.io video in your account settings.
                                </p>
                            </div>
                        </div>
                    </Card>
                </div>
            ) : recordings.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-6">
                    {recordings.map((r)=>(
                        <RecordingCard key={r.end_time} recording={r}/>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-[400px] gap-4">
                    <p className="text-xl font-medium text-muted-foreground">No recordings available</p>
                </div>
            )}
        </ScrollArea>
    </div>
}

export default RecordingsPage;
