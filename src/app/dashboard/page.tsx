
"use client";

import { useSearchParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import AttendanceAudit from "@/app/components/attendance-audit";
import EmployeeList from "@/app/components/employee-list";
import PayrollOverview from "@/app/components/payroll-overview";
import SalaryManagement from "@/app/components/salary-management";
import { SidebarTrigger } from "@/components/ui/sidebar";
import LeaveManagement from '../components/leave-management';
import AdvanceSalary from '../components/advance-salary';
import EmployeeReport from '../components/employee-report';
import DailyAttendance from '../components/daily-attendance';
import ShiftManagement from '../components/shift-management';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { useState } from 'react';

export default function DashboardPage() {
  const searchParams = useSearchParams();
  const view = searchParams.get('view') || 'employees';
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const renderContent = () => {
    switch(view) {
      case 'employees':
        return <EmployeeList />;
      case 'attendance':
        return <AttendanceAudit />;
      case 'daily-attendance':
        return <DailyAttendance />;
      case 'shifts':
        return <ShiftManagement />;
      case 'payroll':
        return <PayrollOverview />;
      case 'salary':
        return <SalaryManagement />;
      case 'leaves':
        return <LeaveManagement />;
      case 'advances':
        return <AdvanceSalary />;
      case 'report':
        return <EmployeeReport />;
      default:
        return <EmployeeList />;
    }
  }

  const getTitle = () => {
     switch(view) {
      case 'employees':
        return 'Employees';
      case 'attendance':
        return 'Attendance Audit';
      case 'daily-attendance':
        return 'Daily Attendance';
      case 'shifts':
        return 'Shift Management';
       case 'report':
        return 'Employee Report';
      case 'payroll':
        return 'Payroll';
      case 'salary':
        return 'Salary Management';
       case 'leaves':
        return 'Leave Management';
       case 'advances':
        return 'Advance Salary';
      default:
        return 'Dashboard';
    }
  }

  return (
    <>
        <header className="flex items-center justify-between p-4 border-b bg-background/50 backdrop-blur-sm sticky top-0 z-10 h-16">
          <div className="flex items-center gap-2">
             <SidebarTrigger className="md:hidden"/>
            <h2 className="text-2xl font-headline font-bold">{getTitle()}</h2>
          </div>
          <Dialog open={isHelpOpen} onOpenChange={setIsHelpOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">
                    Need help?
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Contact Information</DialogTitle>
                    <DialogDescription asChild>
                        <div>
                            <div>The app is created by Iv-Tech Solutions.</div>
                            <div>For future updates, contact: 8766988543</div>
                            <div>Developer: Saddam Kamate</div>
                            <div>Version: 1.0</div>
                        </div>
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button>Close</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
          </Dialog>
        </header>
        <main className="p-4 lg:p-6 flex-1">
          {renderContent()}
        </main>
      </>
  );
}
