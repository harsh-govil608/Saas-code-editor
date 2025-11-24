"use client";

import React, { useState, useEffect } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'react-hot-toast';
import { 
  CalendarIcon, 
  Clock, 
  Users, 
  Video, 
  Mail, 
  Phone,
  MapPin,
  Briefcase,
  CheckCircle,
  XCircle,
  AlertCircle,
  Send,
  Calendar as CalendarIcon2,
  User,
  MessageSquare,
  FileText,
  Link2,
  Copy,
  ExternalLink
} from 'lucide-react';

interface TimeSlot {
  time: string;
  available: boolean;
  bookedBy?: string;
}

interface Interviewer {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  expertise: string[];
  availability: Record<string, TimeSlot[]>;
}

interface Interview {
  id: string;
  title: string;
  type: 'technical' | 'behavioral' | 'system-design' | 'cultural-fit' | string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone?: string;
  interviewers: Interviewer[];
  date: Date;
  time: string;
  duration: number;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  meetingLink?: string;
  notes?: string;
  feedback?: string;
  resumeLink?: string;
  linkedinProfile?: string;
}

export default function InterviewBookingSystem() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [selectedInterviewers, setSelectedInterviewers] = useState<string[]>([]);
  const [interviewType, setInterviewType] = useState<string>('technical');
  const [activeTab, setActiveTab] = useState('book');
  
  // Form data
  const [formData, setFormData] = useState({
    candidateName: '',
    candidateEmail: '',
    candidatePhone: '',
    position: '',
    notes: '',
    resumeLink: '',
    linkedinProfile: '',
    duration: '60'
  });

  // Sample data
  const timeSlots: TimeSlot[] = [
    { time: '09:00 AM', available: true },
    { time: '10:00 AM', available: true },
    { time: '11:00 AM', available: false, bookedBy: 'John Doe' },
    { time: '12:00 PM', available: true },
    { time: '02:00 PM', available: true },
    { time: '03:00 PM', available: false, bookedBy: 'Jane Smith' },
    { time: '04:00 PM', available: true },
    { time: '05:00 PM', available: true },
  ];

  const interviewers: Interviewer[] = [
    {
      id: '1',
      name: 'Sarah Johnson',
      email: 'sarah.j@company.com',
      role: 'Senior Engineer',
      expertise: ['React', 'Node.js', 'System Design'],
      availability: {}
    },
    {
      id: '2',
      name: 'Michael Chen',
      email: 'michael.c@company.com',
      role: 'Tech Lead',
      expertise: ['Python', 'AWS', 'Architecture'],
      availability: {}
    },
    {
      id: '3',
      name: 'Emily Davis',
      email: 'emily.d@company.com',
      role: 'HR Manager',
      expertise: ['Behavioral', 'Cultural Fit'],
      availability: {}
    },
    {
      id: '4',
      name: 'David Wilson',
      email: 'david.w@company.com',
      role: 'Engineering Manager',
      expertise: ['Leadership', 'System Design', 'Team Building'],
      availability: {}
    }
  ];

  // State for managing interviews
  const [upcomingInterviews, setUpcomingInterviews] = useState<Interview[]>([]);

  // Load interviews from localStorage on mount
  useEffect(() => {
    // TEMPORARY: Force clear old static data - remove this after first run
    const hasCleared = localStorage.getItem('hasCleared2024');
    if (!hasCleared) {
      localStorage.removeItem('scheduledInterviews');
      localStorage.setItem('hasCleared2024', 'true');
      console.log('Cleared old static interview data');
      return;
    }

    const savedInterviews = localStorage.getItem('scheduledInterviews');
    console.log('Loading interviews from localStorage:', savedInterviews);
    
    if (savedInterviews) {
      try {
        const parsedInterviews = JSON.parse(savedInterviews);
        
        // Filter out any interviews with the old static names
        const filteredInterviews = parsedInterviews.filter((interview: any) => 
          interview.candidateName !== 'Alex Thompson' && 
          interview.candidateName !== 'Maria Garcia'
        );
        
        // Convert date strings back to Date objects
        const interviews = filteredInterviews.map((interview: any) => ({
          ...interview,
          date: new Date(interview.date)
        }));
        
        setUpcomingInterviews(interviews);
        console.log('Loaded interviews:', interviews);
      } catch (error) {
        console.error('Error parsing saved interviews:', error);
        localStorage.removeItem('scheduledInterviews');
      }
    } else {
      console.log('No saved interviews found, starting with empty list');
    }
    // No default interviews - start with empty list
  }, []);

  // Save interviews to localStorage whenever they change
  useEffect(() => {
    if (upcomingInterviews.length > 0) {
      localStorage.setItem('scheduledInterviews', JSON.stringify(upcomingInterviews));
    } else {
      // Clear localStorage when there are no interviews
      localStorage.removeItem('scheduledInterviews');
    }
  }, [upcomingInterviews]);

  const handleBookInterview = () => {
    if (!selectedDate || !selectedTime || selectedInterviewers.length === 0) {
      toast.error('Please select date, time, and at least one interviewer');
      return;
    }

    if (!formData.candidateName || !formData.candidateEmail) {
      toast.error('Please fill in candidate details');
      return;
    }

    // Create meeting link
    const meetingId = Math.random().toString(36).substring(7);
    const meetingLink = `${window.location.origin}/meeting/${meetingId}`;

    // Create new interview object
    const newInterview: Interview = {
      id: Date.now().toString(),
      title: `${formData.position || 'General'} Interview`,
      type: 'technical',
      candidateName: formData.candidateName,
      candidateEmail: formData.candidateEmail,
      candidatePhone: formData.candidatePhone,
      interviewers: selectedInterviewers,
      date: selectedDate,
      time: selectedTime,
      duration: parseInt(formData.duration),
      status: 'scheduled',
      meetingLink: meetingLink,
      notes: formData.notes,
      resumeLink: formData.resumeLink,
      linkedinProfile: formData.linkedinProfile
    };

    // Add to upcoming interviews
    setUpcomingInterviews(prev => [...prev, newInterview]);

    // Dispatch custom event to notify other components
    window.dispatchEvent(new Event('interviewsUpdated'));

    // Send confirmation emails (simulated)
    toast.success('Interview scheduled successfully!');
    toast.success('Confirmation emails sent to all participants');
    
    // Copy meeting link
    navigator.clipboard.writeText(meetingLink);
    toast.success('Meeting link copied to clipboard');

    // Reset form
    setFormData({
      candidateName: '',
      candidateEmail: '',
      candidatePhone: '',
      position: '',
      notes: '',
      resumeLink: '',
      linkedinProfile: '',
      duration: '60'
    });
    setSelectedInterviewers([]);
    setSelectedTime('');
    setSelectedDate(undefined);

    // Switch to upcoming interviews tab
    setActiveTab('upcoming');
  };

  const handleSendReminder = (interview: Interview) => {
    toast.success(`Reminder sent to ${interview.candidateName} and interviewers`);
  };

  const handleReschedule = (interview: Interview) => {
    toast.success('Reschedule dialog opened');
  };

  const handleCancelInterview = (interview: Interview) => {
    // Remove interview from the list
    setUpcomingInterviews(prev => prev.filter(i => i.id !== interview.id));
    
    // Also update localStorage
    const updatedInterviews = upcomingInterviews.filter(i => i.id !== interview.id);
    localStorage.setItem('scheduledInterviews', JSON.stringify(updatedInterviews));
    
    // Dispatch custom event to notify other components
    window.dispatchEvent(new Event('interviewsUpdated'));
    
    toast.success(`Interview with ${interview.candidateName} cancelled`);
  };

  const copyMeetingLink = (link: string) => {
    navigator.clipboard.writeText(link);
    toast.success('Meeting link copied!');
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Interview Booking System</h1>
        <p className="text-muted-foreground">Schedule, manage, and track all your interviews in one place</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="book">Book Interview</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming Interviews</TabsTrigger>
          <TabsTrigger value="availability">Manage Availability</TabsTrigger>
        </TabsList>

        {/* Book Interview Tab */}
        <TabsContent value="book" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Left Column - Calendar and Time */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5" />
                    Select Date & Time
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) => date < new Date() || date.getDay() === 0 || date.getDay() === 6}
                    className="rounded-md border"
                  />
                  
                  {selectedDate && (
                    <div>
                      <Label className="mb-2 block">Available Time Slots</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {timeSlots.map((slot) => (
                          <Button
                            key={slot}
                            key={slot.time}
                            variant={selectedTime === slot.time ? "default" : slot.available ? "outline" : "ghost"}
                            size="sm"
                            disabled={!slot.available}
                            onClick={() => slot.available && setSelectedTime(slot.time)}
                            className="w-full"
                          >
                            <Clock className="mr-2 h-4 w-4" />
                            {slot.time}
                            {!slot.available && (
                              <Badge variant="secondary" className="ml-2 text-xs">
                                Booked
                              </Badge>
                            )}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Interviewers Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Select Interviewers
                  </CardTitle>
                  <CardDescription>Choose one or more interviewers for the panel</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {interviewers.map((interviewer) => (
                      <div
                        key={interviewer.id}
                        key={interviewer.id}
                        className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedInterviewers.includes(interviewer.id)
                            ? 'bg-primary/10 border-primary'
                            : 'hover:bg-accent'
                        }`}
                        onClick={() => {
                          setSelectedInterviewers(prev =>
                            prev.includes(interviewer.id)
                              ? prev.filter(id => id !== interviewer.id)
                              : [...prev, interviewer.id]
                          );
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={interviewer.avatar} />
                            <AvatarFallback>
                              {interviewer.name ? interviewer.name.split(' ').map(n => n[0]).join('') : 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{interviewer.name}</p>
                            <p className="text-sm text-muted-foreground">{interviewer.role}</p>
                            <div className="flex gap-1 mt-1">
                              {interviewer.expertise.slice(0, 2).map(skill => (
                                <Badge key={skill} variant="secondary" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                        {selectedInterviewers.includes(interviewer.id) && (
                          <CheckCircle className="h-5 w-5 text-primary" />
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Candidate Details */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Candidate Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Full Name *</Label>
                        <Input
                          id="name"
                          value={formData.candidateName}
                          onChange={(e) => setFormData({...formData, candidateName: e.target.value})}
                          placeholder="John Doe"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.candidateEmail}
                          onChange={(e) => setFormData({...formData, candidateEmail: e.target.value})}
                          placeholder="john@example.com"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          value={formData.candidatePhone}
                          onChange={(e) => setFormData({...formData, candidatePhone: e.target.value})}
                          placeholder="+1 234 567 8900"
                        />
                      </div>
                      <div>
                        <Label htmlFor="position">Position *</Label>
                        <Input
                          id="position"
                          value={formData.position}
                          onChange={(e) => setFormData({...formData, position: e.target.value})}
                          placeholder="Senior Developer"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="type">Interview Type</Label>
                      <Select value={interviewType} onValueChange={setInterviewType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="technical">Technical Interview</SelectItem>
                          <SelectItem value="behavioral">Behavioral Interview</SelectItem>
                          <SelectItem value="system-design">System Design</SelectItem>
                          <SelectItem value="cultural-fit">Cultural Fit</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="duration">Duration (minutes)</Label>
                      <Select value={formData.duration} onValueChange={(v) => setFormData({...formData, duration: v})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="30">30 minutes</SelectItem>
                          <SelectItem value="45">45 minutes</SelectItem>
                          <SelectItem value="60">60 minutes</SelectItem>
                          <SelectItem value="90">90 minutes</SelectItem>
                          <SelectItem value="120">120 minutes</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="resume">Resume Link</Label>
                        <Input
                          id="resume"
                          value={formData.resumeLink}
                          onChange={(e) => setFormData({...formData, resumeLink: e.target.value})}
                          placeholder="https://..."
                        />
                      </div>
                      <div>
                        <Label htmlFor="linkedin">LinkedIn Profile</Label>
                        <Input
                          id="linkedin"
                          value={formData.linkedinProfile}
                          onChange={(e) => setFormData({...formData, linkedinProfile: e.target.value})}
                          placeholder="https://linkedin.com/in/..."
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="notes">Additional Notes</Label>
                      <Textarea
                        id="notes"
                        value={formData.notes}
                        onChange={(e) => setFormData({...formData, notes: e.target.value})}
                        placeholder="Any specific topics to cover, requirements, or notes..."
                        rows={4}
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button onClick={handleBookInterview} className="flex-1">
                      <CalendarIcon2 className="mr-2 h-4 w-4" />
                      Schedule Interview
                    </Button>
                    <Button variant="outline" onClick={() => {
                      const emailBody = `
Interview Details:
- Candidate: ${formData.candidateName}
- Position: ${formData.position}
- Date: ${selectedDate?.toLocaleDateString()}
- Time: ${selectedTime}
- Duration: ${formData.duration} minutes
- Type: ${interviewType}
                      `;
                      window.open(`mailto:${formData.candidateEmail}?subject=Interview Scheduled&body=${encodeURIComponent(emailBody)}`);
                    }}>
                      <Send className="mr-2 h-4 w-4" />
                      Send Invite
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Upcoming Interviews Tab */}
        <TabsContent value="upcoming" className="space-y-4">
          {/* Header with Clear Button */}
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-lg font-semibold">Scheduled Interviews</h3>
              <p className="text-sm text-muted-foreground">
                {upcomingInterviews.length} interview{upcomingInterviews.length !== 1 ? 's' : ''} scheduled
              </p>
            </div>
            <div className="flex gap-2">
              {upcomingInterviews.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setUpcomingInterviews([]);
                    localStorage.removeItem('scheduledInterviews');
                    window.dispatchEvent(new Event('interviewsUpdated'));
                    toast.success('All interviews cleared');
                  }}
                >
                  Clear All
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  // Force clear everything
                  localStorage.removeItem('scheduledInterviews');
                  localStorage.removeItem('hasCleared2024');
                  setUpcomingInterviews([]);
                  toast.success('All data reset successfully');
                  // Reload the page to ensure clean state
                  setTimeout(() => window.location.reload(), 500);
                }}
              >
                Reset Data
              </Button>
            </div>
          </div>

          {/* Empty State */}
          {upcomingInterviews.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <CalendarIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Upcoming Interviews</h3>
                <p className="text-muted-foreground mb-4">
                  You haven't scheduled any interviews yet.
                </p>
                <Button onClick={() => setActiveTab('book')}>
                  Book Your First Interview
                </Button>
              </CardContent>
            </Card>
          ) : (
            upcomingInterviews.map((interview) => (
            <Card key={interview.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Badge variant={interview.status === 'scheduled' ? 'default' : 'secondary'}>
                        {interview.status}
                      </Badge>
                      <Badge variant="outline">{interview.type}</Badge>
                    </div>
                    
                    <h3 className="text-xl font-semibold">{interview.title}</h3>
                    
                    <div className="flex items-center gap-6 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        {interview.candidateName}
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        {interview.candidateEmail}
                      </div>
                      <div className="flex items-center gap-2">
                        <CalendarIcon className="h-4 w-4" />
                        {interview.date.toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        {interview.time} ({interview.duration} min)
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Interviewers:</span>
                      <div className="flex -space-x-2">
                        {interview.interviewers.map((interviewer) => (
                          <Avatar key={interviewer.id} className="h-8 w-8 border-2 border-background">
                            <AvatarImage src={interviewer.avatar} />
                            <AvatarFallback className="text-xs">
                              {interviewer.name ? interviewer.name.split(' ').map(n => n[0]).join('') : 'U'}
                            </AvatarFallback>
                          </Avatar>
                        ))}
                      </div>
                      <span className="text-sm text-muted-foreground ml-2">
                        {interview.interviewers.map(i => i.name).join(', ')}
                      </span>
                    </div>

                    {interview.meetingLink && (
                      <div className="flex items-center gap-2 pt-2">
                        <Link2 className="h-4 w-4" />
                        <code className="text-sm bg-muted px-2 py-1 rounded">
                          {interview.meetingLink}
                        </code>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyMeetingLink(interview.meetingLink!)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button
                      size="sm"
                      onClick={() => window.open(interview.meetingLink, '_blank')}
                    >
                      <Video className="mr-2 h-4 w-4" />
                      Join Meeting
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSendReminder(interview)}
                    >
                      <Mail className="mr-2 h-4 w-4" />
                      Send Reminder
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleReschedule(interview)}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      Reschedule
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleCancelInterview(interview)}
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Cancel
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
          )}
        </TabsContent>

        {/* Manage Availability Tab */}
        <TabsContent value="availability" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Set Your Availability</CardTitle>
              <CardDescription>Configure when you're available for interviews</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-7 gap-4">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day) => (
                    <div key={day} className="space-y-2">
                      <Label>{day}</Label>
                      <div className="space-y-1">
                        <Input type="time" defaultValue="09:00" className="text-xs" />
                        <Input type="time" defaultValue="17:00" className="text-xs" />
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="flex items-center gap-4">
                  <Label>Break Time</Label>
                  <Input type="time" defaultValue="12:00" className="w-32" />
                  <span>to</span>
                  <Input type="time" defaultValue="13:00" className="w-32" />
                </div>

                <div className="flex items-center gap-4">
                  <Label>Default Interview Duration</Label>
                  <Select defaultValue="60">
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">30 min</SelectItem>
                      <SelectItem value="45">45 min</SelectItem>
                      <SelectItem value="60">60 min</SelectItem>
                      <SelectItem value="90">90 min</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button>Save Availability</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}