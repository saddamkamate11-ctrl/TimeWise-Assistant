
"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { employees as initialEmployees, attendanceRecords as initialRecords, leaves } from '@/lib/data';
import { format, differenceInHours, parseISO, addDays, subDays } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { AttendanceRecord, Employee } from '@/lib/data';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const getShiftHours = (employee: Employee) => {
    if (!employee.shiftStartTime || !employee.shiftEndTime) return 8; // default
    const [startHour, startMinute] = employee.shiftStartTime.split(':').map(Number);
    const [endHour, endMinute] = employee.shiftEndTime.split(':').map(Number);
    const startDate = new Date(0, 0, 0, startHour, startMinute);
    const endDate = new Date(0, 0, 0, endHour, endMinute);
    let hours = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60);
    if(hours < 0) hours += 24; // overnight shift
    return hours;
}


type AttendanceStatus = 'Working' | 'On Leave' | 'Absent' | 'Completed';

interface DailyRecord {
    employeeId: string;
    name: string;
    avatar: string;
    status: AttendanceStatus;
    signInTime?: string;
    signOutTime?: string;
    workedHours: number;
    progress: number;
    reasonForAbsence?: string;
    shiftHours: number;
}

export default function DailyAttendance() {
    const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(initialRecords);
    const [dailyData, setDailyData] = useState<DailyRecord[]>([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isAbsenceModalOpen, setIsAbsenceModalOpen] = useState(false);
    const [absenceReason, setAbsenceReason] = useState('');
    const [selectedEmployeeForAbsence, setSelectedEmployeeForAbsence] = useState<string | null>(null);

     useEffect(() => {
        const todayStr = format(currentDate, 'yyyy-MM-dd');

        const todayRecords = attendanceRecords.filter(r => r.date === todayStr);
        const todayLeaves = leaves.filter(l => l.status === 'Approved' && todayStr >= l.startDate && todayStr <= l.endDate);

        const data = initialEmployees.map(emp => {
            const shiftHours = getShiftHours(emp);

            const leave = todayLeaves.find(l => l.employeeId === emp.id);
            if (leave) {
                return {
                    employeeId: emp.id,
                    name: emp.name,
                    avatar: emp.avatar,
                    status: 'On Leave' as AttendanceStatus,
                    workedHours: 0,
                    progress: 0,
                    shiftHours
                };
            }
            
            const record = todayRecords.find(r => r.employeeId === emp.id);

            if (!record || record.status === 'Absent') {
                return {
                    employeeId: emp.id,
                    name: emp.name,
                    avatar: emp.avatar,
                    status: 'Absent' as AttendanceStatus,
                    workedHours: 0,
                    progress: 0,
                    reasonForAbsence: record?.reasonForAbsence,
                    shiftHours,
                };
            }

            const signInTime = record.signInTimestamp ? parseISO(record.signInTimestamp) : null;
            const signOutTime = record.signOutTimestamp ? parseISO(record.signOutTimestamp) : null;
            
            let workedHours = 0;
            if(signInTime && signOutTime) {
                workedHours = differenceInHours(signOutTime, signInTime);
            } else if (signInTime) {
                workedHours = differenceInHours(new Date(), signInTime);
            }
            workedHours = Math.max(0, Math.min(workedHours, shiftHours));

            let status: AttendanceStatus = 'Absent';
            if(record.status === 'On Leave') status = 'On Leave';
            else if(signInTime && !signOutTime) status = 'Working';
            else if(signInTime && signOutTime) status = 'Completed';

            return {
                employeeId: emp.id,
                name: emp.name,
                avatar: emp.avatar,
                status,
                signInTime: signInTime ? format(signInTime, 'p') : '--',
                signOutTime: signOutTime ? format(signOutTime, 'p') : '--',
                workedHours,
                progress: (workedHours / shiftHours) * 100,
                shiftHours
            };
        });

        setDailyData(data);
    }, [currentDate, attendanceRecords]);


    const handleStatusChange = (employeeId: string, newStatus: AttendanceStatus) => {
        if (newStatus === 'Absent') {
            setSelectedEmployeeForAbsence(employeeId);
            setIsAbsenceModalOpen(true);
            return;
        }

        updateAttendanceRecord(employeeId, newStatus);
    };

    const handleSaveAbsenceReason = () => {
        if (selectedEmployeeForAbsence) {
            updateAttendanceRecord(selectedEmployeeForAbsence, 'Absent', absenceReason);
        }
        setIsAbsenceModalOpen(false);
        setAbsenceReason('');
        setSelectedEmployeeForAbsence(null);
    };

    const updateAttendanceRecord = (employeeId: string, newStatus: AttendanceStatus, reason?: string) => {
        const todayStr = format(currentDate, 'yyyy-MM-dd');
        setAttendanceRecords(prevRecords => {
            const existingRecordIndex = prevRecords.findIndex(r => r.employeeId === employeeId && r.date === todayStr);

            if (newStatus === 'Absent') {
                const newRecord: AttendanceRecord = { 
                    employeeId, 
                    date: todayStr, 
                    status: 'Absent', 
                    signInTimestamp: undefined, 
                    signOutTimestamp: undefined, 
                    reasonForAbsence: reason 
                };
                if (existingRecordIndex > -1) {
                    const updatedRecords = [...prevRecords];
                    updatedRecords[existingRecordIndex] = newRecord;
                    return updatedRecords;
                }
                return [...prevRecords, newRecord];
            }

            if (newStatus === 'Working') {
                const now = new Date();
                const signInTimestamp = new Date(currentDate.setHours(now.getHours(), now.getMinutes(), now.getSeconds())).toISOString();
                
                if (existingRecordIndex > -1) {
                    const updatedRecords = [...prevRecords];
                    updatedRecords[existingRecordIndex] = {...updatedRecords[existingRecordIndex], status: 'Present', signInTimestamp, signOutTimestamp: undefined, reasonForAbsence: undefined };
                    return updatedRecords;
                } else {
                    return [...prevRecords, { employeeId, date: todayStr, status: 'Present', signInTimestamp }];
                }
            }
            return prevRecords;
        });
    }

    const getStatusVariant = (status: AttendanceStatus) => {
        switch (status) {
            case 'Working': return 'default';
            case 'Completed': return 'outline';
            case 'On Leave': return 'secondary';
            case 'Absent': return 'destructive';
            default: return 'outline';
        }
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <CardTitle>Daily Attendance</CardTitle>
                        <CardDescription>
                            Overview of employee attendance for {format(currentDate, 'PPP')}.
                        </CardDescription>
                    </div>
                     <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" onClick={() => setCurrentDate(subDays(currentDate, 1))}>
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="outline" className={cn("w-[280px] justify-start text-left font-normal")}>
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {format(currentDate, "PPP")}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar mode="single" selected={currentDate} onSelect={(date) => date && setCurrentDate(date)} initialFocus />
                            </PopoverContent>
                        </Popover>
                        <Button variant="outline" size="icon" onClick={() => setCurrentDate(addDays(currentDate, 1))}>
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Employee</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Shift Progress</TableHead>
                            <TableHead>Sign In</TableHead>
                            <TableHead>Sign Out</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {dailyData.map((emp) => (
                            <TableRow key={emp.employeeId}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-10 w-10">
                                            <AvatarImage src={emp.avatar} alt={emp.name} data-ai-hint="person" />
                                            <AvatarFallback>{emp.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <p className="font-medium">{emp.name}</p>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <Badge variant={getStatusVariant(emp.status)}>{emp.status}</Badge>
                                        {emp.status === 'Absent' && emp.reasonForAbsence && (
                                            <span className="text-xs text-muted-foreground mt-1">{emp.reasonForAbsence}</span>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <Progress value={emp.progress} className="w-40" />
                                        <span className="text-xs text-muted-foreground">{emp.workedHours.toFixed(1)}h / {emp.shiftHours}h</span>
                                    </div>
                                </TableCell>
                                <TableCell>{emp.signInTime}</TableCell>
                                <TableCell>{emp.signOutTime}</TableCell>
                                 <TableCell className="text-right">
                                    <Select 
                                        onValueChange={(newStatus: AttendanceStatus) => handleStatusChange(emp.employeeId, newStatus)} 
                                        value={emp.status}
                                        disabled={emp.status === 'On Leave' || emp.status === 'Completed'}
                                    >
                                        <SelectTrigger className="w-[120px]">
                                            <SelectValue placeholder="Change..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Working">Working</SelectItem>
                                            <SelectItem value="Absent">Absent</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>

                 <Dialog open={isAbsenceModalOpen} onOpenChange={setIsAbsenceModalOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Reason for Absence</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                           <div className="space-y-2">
                                <Label htmlFor="absenceReason">Please provide a reason for the employee's absence.</Label>
                                <Textarea 
                                    id="absenceReason" 
                                    value={absenceReason} 
                                    onChange={(e) => setAbsenceReason(e.target.value)} 
                                    placeholder="e.g., Family emergency, sick leave, etc." 
                                />
                           </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild><Button variant="outline" onClick={() => { setIsAbsenceModalOpen(false); setAbsenceReason(''); }}>Cancel</Button></DialogClose>
                            <Button onClick={handleSaveAbsenceReason}>Save Reason</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    );
}
