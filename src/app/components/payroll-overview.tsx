
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Banknote, Landmark, TrendingUp, User, Calendar, CalendarOff, AlertTriangle, HandCoins } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { employees, salaries, leaves, advances, Leave } from '@/lib/data';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { differenceInBusinessDays, getMonth, getYear } from 'date-fns';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#a4de6c', '#d0ed57', '#83a6ed', '#8dd1e1'];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 5 }, (_, i) => (currentYear - i).toString());

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
};

export default function PayrollOverview() {
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
    const [selectedYear, setSelectedYear] = useState<string>(currentYear.toString());

    const payrollData = useMemo(() => {
        if (!selectedEmployeeId) return null;

        const employee = employees.find(e => e.id === selectedEmployeeId);
        const salaryInfo = salaries.find(s => s.employeeId === selectedEmployeeId);

        if (!employee || !salaryInfo) return null;

        let monthlySalary = 0;
        let dailyRate = 0;
        if (salaryInfo.payFrequency === 'annually') {
            monthlySalary = salaryInfo.amount / 12;
            dailyRate = salaryInfo.amount / 260; // Assuming 260 work days in a year
        } else if (salaryInfo.payFrequency === 'monthly') {
            monthlySalary = salaryInfo.amount;
            dailyRate = salaryInfo.amount / 21.67; // Average work days in a month
        } else { // hourly
            monthlySalary = salaryInfo.amount * 40 * 4.33; // 40h/week, 4.33 weeks/month
            dailyRate = salaryInfo.amount * 8;
        }

        const employeeLeaves = leaves.filter(l => 
            l.employeeId === selectedEmployeeId &&
            l.type === 'Unpaid' &&
            l.status === 'Approved' &&
            getYear(new Date(l.startDate)) === parseInt(selectedYear)
        );
        
        const employeeAdvances = advances.filter(a => 
            a.employeeId === selectedEmployeeId &&
            a.status === 'Approved' &&
            getYear(new Date(a.date)) === parseInt(selectedYear)
        );

        const monthlyDeductions = Array(12).fill(0);

        employeeLeaves.forEach(leave => {
            const leaveStart = new Date(leave.startDate);
            const leaveEnd = new Date(leave.endDate);
            const businessDays = differenceInBusinessDays(leaveEnd, leaveStart) + 1;
            const deduction = businessDays * dailyRate;
            const month = getMonth(leaveStart);
            monthlyDeductions[month] += deduction;
        });

        employeeAdvances.forEach(advance => {
            const month = getMonth(new Date(advance.date));
            monthlyDeductions[month] += advance.amount;
        });


        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthlyBreakdown = months.map((month, index) => {
            const adjustedSalary = monthlySalary - monthlyDeductions[index];
            return {
                name: month,
                value: parseFloat(Math.max(0, adjustedSalary).toFixed(2)),
            };
        });

        const totalPay = monthlyBreakdown.reduce((acc, month) => acc + month.value, 0);
        
        const totalLeaveDeductions = employeeLeaves.reduce((acc, leave) => {
            const leaveStart = new Date(leave.startDate);
            const leaveEnd = new Date(leave.endDate);
            const businessDays = differenceInBusinessDays(leaveEnd, leaveStart) + 1;
            return acc + (businessDays * dailyRate);
        }, 0);
        
        const totalAdvanceDeductions = employeeAdvances.reduce((acc, advance) => acc + advance.amount, 0);

        return {
            employee,
            totalPay,
            totalLeaveDeductions,
            totalAdvanceDeductions,
            monthlyAverage: totalPay / 12,
            monthlyBreakdown,
            leaves: employeeLeaves,
            advances: employeeAdvances,
            chartConfig: {
                value: {
                    label: "Earnings",
                },
                ...monthlyBreakdown.reduce((acc, item) => ({
                    ...acc,
                    [item.name]: { label: item.name }
                }), {})
            }
        };
    }, [selectedEmployeeId, selectedYear]);

    return (
        <div className="grid gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Employee Payroll Analytics</CardTitle>
                    <CardDescription>Select an employee and year to view their detailed payroll information.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-4">
                     <div className="flex items-center gap-2">
                        <User className="h-5 w-5 text-muted-foreground" />
                        <Select onValueChange={setSelectedEmployeeId} value={selectedEmployeeId ?? undefined}>
                            <SelectTrigger className="w-[250px]">
                                <SelectValue placeholder="Select an Employee" />
                            </SelectTrigger>
                            <SelectContent>
                                {employees.map(emp => (
                                    <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-muted-foreground" />
                        <Select onValueChange={setSelectedYear} value={selectedYear}>
                            <SelectTrigger className="w-[150px]">
                                <SelectValue placeholder="Select Year" />
                            </SelectTrigger>
                            <SelectContent>
                                {years.map(year => (
                                    <SelectItem key={year} value={year}>{year}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>
          
            {selectedEmployeeId && payrollData ? (
                <>
                    <Card>
                        <CardHeader>
                            <CardTitle>Summary for {payrollData.employee.name}</CardTitle>
                            <CardDescription>High-level view for the year {selectedYear}.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
                                <div className="p-6 bg-secondary rounded-lg">
                                    <Landmark className="h-8 w-8 mx-auto text-primary" />
                                    <p className="mt-2 text-2xl font-bold">{formatCurrency(payrollData.totalPay)}</p>
                                    <p className="text-muted-foreground">Total Annual Pay</p>
                                </div>
                                <div className="p-6 bg-secondary rounded-lg">
                                    <Banknote className="h-8 w-8 mx-auto text-primary" />
                                    <p className="mt-2 text-2xl font-bold">{formatCurrency(payrollData.monthlyAverage)}</p>
                                    <p className="text-muted-foreground">Average Monthly Pay</p>
                                </div>
                                <div className="p-6 bg-secondary rounded-lg">
                                    <CalendarOff className="h-8 w-8 mx-auto text-destructive" />
                                    <p className="mt-2 text-2xl font-bold">{formatCurrency(payrollData.totalLeaveDeductions)}</p>
                                    <p className="text-muted-foreground">Unpaid Leave Deductions</p>
                                </div>
                                <div className="p-6 bg-secondary rounded-lg">
                                    <HandCoins className="h-8 w-8 mx-auto text-destructive" />
                                    <p className="mt-2 text-2xl font-bold">{formatCurrency(payrollData.totalAdvanceDeductions)}</p>
                                    <p className="text-muted-foreground">Advance Salary Deductions</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <div className="grid md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                 <CardTitle>Monthly Earnings Breakdown</CardTitle>
                                <CardDescription>Visual representation of earnings per month for {selectedYear}.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ChartContainer config={payrollData.chartConfig} className="mx-auto aspect-square h-[350px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <ChartTooltip content={<ChartTooltipContent nameKey="name" formatter={(value) => formatCurrency(value as number)} />} />
                                            <Pie data={payrollData.monthlyBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                                                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                                const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                                                const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                                                return (
                                                    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="text-xs font-bold">
                                                        {`${(percent * 100).toFixed(0)}%`}
                                                    </text>
                                                );
                                            }}>
                                                {payrollData.monthlyBreakdown.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <ChartLegend content={<ChartLegendContent nameKey="name" />} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </ChartContainer>
                            </CardContent>
                        </Card>
                         <div className="flex flex-col gap-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Approved Unpaid Leaves</CardTitle>
                                    <CardDescription>List of unpaid leaves affecting payroll in {selectedYear}.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {payrollData.leaves.length > 0 ? (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Start Date</TableHead>
                                                    <TableHead>End Date</TableHead>
                                                    <TableHead>Days</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {payrollData.leaves.map(leave => (
                                                    <TableRow key={leave.id}>
                                                        <TableCell>{format(new Date(leave.startDate), "PPP")}</TableCell>
                                                        <TableCell>{format(new Date(leave.endDate), "PPP")}</TableCell>
                                                        <TableCell>{differenceInBusinessDays(new Date(leave.endDate), new Date(leave.startDate)) + 1}</TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg">
                                            <p className="font-semibold">No unpaid leaves found.</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader>
                                    <CardTitle>Approved Salary Advances</CardTitle>
                                    <CardDescription>List of salary advances affecting payroll in {selectedYear}.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {payrollData.advances.length > 0 ? (
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Date</TableHead>
                                                    <TableHead>Amount</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {payrollData.advances.map(advance => (
                                                    <TableRow key={advance.id}>
                                                        <TableCell>{format(new Date(advance.date), "PPP")}</TableCell>
                                                        <TableCell>{formatCurrency(advance.amount)}</TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg">
                                            <p className="font-semibold">No salary advances found.</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </>
            ) : (
                 <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg col-span-1">
                    <p className="mt-4 font-semibold">Select an employee</p>
                    <p className="text-muted-foreground text-sm">Choose an employee and year to see their detailed payroll breakdown.</p>
                </div>
            )}
        </div>
    );
}
