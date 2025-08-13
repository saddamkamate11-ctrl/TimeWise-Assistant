
"use client";

import { Button } from "@/components/ui/button";
import { FileClock, Users, Wallet, DollarSign } from "lucide-react";
import AttendanceAudit from "@/app/components/attendance-audit";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import EmployeeList from "@/app/components/employee-list";
import PayrollOverview from "@/app/components/payroll-overview";
import SalaryManagement from "@/app/components/salary-management";
import { SidebarTrigger } from "@/components/ui/sidebar";


export default function DashboardPage() {

  return (
    <>
        <header className="flex items-center justify-between p-4 border-b bg-background/50 backdrop-blur-sm sticky top-0 z-10 h-16">
          <div className="flex items-center gap-2">
             <SidebarTrigger className="md:hidden"/>
            <h2 className="text-2xl font-headline font-bold">Dashboard</h2>
          </div>
          <Button variant="outline">
            Need help?
          </Button>
        </header>
        <main className="p-4 lg:p-6 flex-1">
          <Tabs defaultValue="employees">
            <TabsList>
              <TabsTrigger value="employees"><Users className="mr-2 h-4 w-4"/>Employees</TabsTrigger>
              <TabsTrigger value="attendance"><FileClock className="mr-2 h-4 w-4"/>Attendance</TabsTrigger>
              <TabsTrigger value="payroll"><Wallet className="mr-2 h-4 w-4"/>Payroll</TabsTrigger>
              <TabsTrigger value="salary"><DollarSign className="mr-2 h-4 w-4"/>Salary</TabsTrigger>
            </TabsList>
            <TabsContent value="employees" className="mt-4">
              <EmployeeList />
            </TabsContent>
            <TabsContent value="attendance" className="mt-4">
              <AttendanceAudit />
            </TabsContent>
            <TabsContent value="payroll" className="mt-4">
              <PayrollOverview />
            </TabsContent>
            <TabsContent value="salary" className="mt-4">
              <SalaryManagement />
            </TabsContent>
          </Tabs>
        </main>
      </>
  );
}
