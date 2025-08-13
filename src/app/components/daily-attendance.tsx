
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { employees, attendanceRecords as allRecords, leaves } from '@/lib/data';
import { format, differenceInHours, parseISO } from 'date-fns';

const SHIFT_HOURS = 10;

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
}

export default function DailyAttendance() {
    const [dailyData, setDailyData] = useState<DailyRecord[]>([]);
    const [currentDate, setCurrentDate] = useState(new Date());

    useEffect(() => {
        const todayStr = format(currentDate, 'yyyy-MM-dd');

        const todayRecords = allRecords.filter(r => r.date === todayStr);
        const todayLeaves = leaves.filter(l => l.status === 'Approved' && todayStr >= l.startDate && todayStr <= l.endDate);

        const data = employees.map(emp => {
            const leave = todayLeaves.find(l => l.employeeId === emp.id);
            if (leave) {
                return {
                    employeeId: emp.id,
                    name: emp.name,
                    avatar: emp.avatar,
                    status: 'On Leave' as AttendanceStatus,
                    workedHours: 0,
                    progress: 0,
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
            workedHours = Math.max(0, Math.min(workedHours, SHIFT_HOURS));

            let status: AttendanceStatus = 'Absent';
            if(signInTime && !signOutTime) status = 'Working';
            if(signInTime && signOutTime) status = 'Completed';


            return {
                employeeId: emp.id,
                name: emp.name,
                avatar: emp.avatar,
                status,
                signInTime: signInTime ? format(signInTime, 'p') : '--',
                signOutTime: signOutTime ? format(signOutTime, 'p') : '--',
                workedHours,
                progress: (workedHours / SHIFT_HOURS) * 100,
            };
        });

        setDailyData(data);
    }, [currentDate]);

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
                <CardTitle>Daily Attendance</CardTitle>
                <CardDescription>
                    Overview of employee attendance for {format(currentDate, 'PPP')}.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Employee</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Shift Progress (10h)</TableHead>
                            <TableHead>Sign In</TableHead>
                            <TableHead>Sign Out</TableHead>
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
                                    <Badge variant={getStatusVariant(emp.status)}>{emp.status}</Badge>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <Progress value={emp.progress} className="w-40" />
                                        <span className="text-xs text-muted-foreground">{emp.workedHours.toFixed(1)}h</span>
                                    </div>
                                </TableCell>
                                <TableCell>{emp.signInTime}</TableCell>
                                <TableCell>{emp.signOutTime}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
