"use client";

import * as React from 'react';
import { addDays, format, subDays } from 'date-fns';
import type { DateRange } from 'react-day-picker';
import { attendanceAuditFlags, type AttendanceAuditFlagsOutput } from '@/ai/flows/attendance-audit-flags';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Loader2, Play, Search } from 'lucide-react';
import { DateRangePicker } from './date-range-picker';
import { attendanceRecords, employees, expectedAttendance } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const employeeMap = new Map(employees.map((e) => [e.id, e.name]));

export default function AttendanceAudit() {
  const { toast } = useToast();
  const [date, setDate] = React.useState<DateRange | undefined>(undefined);
  const [selectedEmployee, setSelectedEmployee] = React.useState<string>("all");
  const [flags, setFlags] = React.useState<AttendanceAuditFlagsOutput['flags']>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [hasAudited, setHasAudited] = React.useState(false);

  React.useEffect(() => {
    setDate({
      from: subDays(new Date(), 29),
      to: new Date(),
    });
  }, []);

  const handleAudit = async () => {
    if (!date?.from || !date?.to) {
      toast({
        title: "Invalid Date Range",
        description: "Please select a start and end date for the audit.",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);
    setFlags([]);
    setHasAudited(true);

    try {
      const filteredExpected = expectedAttendance.filter(e => {
        const recordDate = new Date(e.date);
        const isEmployeeMatch = selectedEmployee === 'all' || e.employeeId === selectedEmployee;
        return isEmployeeMatch && recordDate >= date.from! && recordDate <= date.to!;
      });

      const filteredRecords = attendanceRecords.filter(r => {
        const recordDate = new Date(r.date);
        const isEmployeeMatch = selectedEmployee === 'all' || r.employeeId === selectedEmployee;
        return isEmployeeMatch && recordDate >= date.from! && recordDate <= addDays(date.to!, 1);
      });

      const result = await attendanceAuditFlags({
        attendanceRecords: filteredRecords,
        expectedAttendance: filteredExpected,
      });

      setFlags(result.flags);
    } catch (error) {
      console.error("Audit failed:", error);
      toast({
        title: "Audit Failed",
        description: "An unexpected error occurred while running the audit.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getSeverityVariant = (severity: string): 'destructive' | 'default' | 'secondary' => {
    switch (severity.toLowerCase()) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Audit Controls</CardTitle>
          <CardDescription>Select an employee and a date range to check for attendance anomalies.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-4">
            <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select Employee" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Employees</SelectItem>
                {employees.map(emp => (
                  <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <DateRangePicker date={date} onDateChange={setDate} />
            <Button onClick={handleAudit} disabled={isLoading} className="bg-accent text-accent-foreground hover:bg-accent/90">
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Play className="mr-2 h-4 w-4" />
              )}
              Run Audit
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Audit Results</CardTitle>
          <CardDescription>
            {hasAudited ? `Found ${flags.length} potential issue(s). Review the flags below.` : 'Results from the attendance audit will be displayed here.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : !hasAudited ? (
            <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
                <Search className="h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">Run an audit to see the results.</p>
            </div>
          ) : flags.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-green-500/20">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <p className="mt-4 font-semibold">No issues found!</p>
                <p className="text-muted-foreground text-sm">The attendance records for the selected criteria appear to be consistent.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {flags.map((flag, index) => (
                    <TableRow key={`${flag.employeeId}-${flag.date}-${index}`}>
                      <TableCell className="font-medium">{employeeMap.get(flag.employeeId) || flag.employeeId}</TableCell>
                      <TableCell>{format(new Date(flag.date), "PPP")}</TableCell>
                      <TableCell>{flag.reason}</TableCell>
                      <TableCell>
                        <Badge variant={getSeverityVariant(flag.severity)}>
                          {flag.severity}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          Resolve
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
