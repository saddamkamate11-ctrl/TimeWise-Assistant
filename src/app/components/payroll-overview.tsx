
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Banknote, Landmark, TrendingUp, User, Calendar } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { employees, salaries } from '@/lib/data';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#a4de6c', '#d0ed57', '#83a6ed', '#8dd1e1'];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 5 }, (_, i) => (currentYear - i).toString());

export default function PayrollOverview() {
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
    const [selectedYear, setSelectedYear] = useState<string>(currentYear.toString());

    const payrollData = useMemo(() => {
        if (!selectedEmployeeId) return null;

        const employee = employees.find(e => e.id === selectedEmployeeId);
        const salaryInfo = salaries.find(s => s.employeeId === selectedEmployeeId);

        if (!employee || !salaryInfo) return null;

        let monthlySalary = 0;
        if (salaryInfo.payFrequency === 'annually') {
            monthlySalary = salaryInfo.amount / 12;
        } else if (salaryInfo.payFrequency === 'monthly') {
            monthlySalary = salaryInfo.amount;
        } else { // hourly
            // Assuming 40 hours a week, 4.33 weeks a month
            monthlySalary = salaryInfo.amount * 40 * 4.33;
        }

        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthlyBreakdown = months.map(month => ({
            name: month,
            value: parseFloat(monthlySalary.toFixed(2)),
        }));

        const totalPay = monthlySalary * 12;

        return {
            employee,
            totalPay,
            monthlyAverage: monthlySalary,
            monthlyBreakdown,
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
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                            <div className="p-6 bg-secondary rounded-lg">
                                <Landmark className="h-8 w-8 mx-auto text-primary" />
                                <p className="mt-2 text-2xl font-bold">${payrollData.totalPay.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
                                <p className="text-muted-foreground">Total Annual Pay</p>
                            </div>
                            <div className="p-6 bg-secondary rounded-lg">
                                <Banknote className="h-8 w-8 mx-auto text-primary" />
                                <p className="mt-2 text-2xl font-bold">${payrollData.monthlyAverage.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
                                <p className="text-muted-foreground">Average Monthly Pay</p>
                            </div>
                            <div className="p-6 bg-secondary rounded-lg">
                                <TrendingUp className="h-8 w-8 mx-auto text-primary" />
                                <p className="mt-2 text-2xl font-bold">+0%</p>
                                <p className="text-muted-foreground">Change from last year</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                         <CardTitle>Monthly Earnings Breakdown</CardTitle>
                        <CardDescription>Visual representation of earnings per month for {selectedYear}.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={payrollData.chartConfig} className="mx-auto aspect-square h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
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
