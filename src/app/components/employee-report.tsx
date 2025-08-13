
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Calendar, FileText, ChevronDown } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { employees, salaries, leaves, advances } from '@/lib/data';
import { getMonth, getYear, differenceInBusinessDays } from 'date-fns';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 5 }, (_, i) => (currentYear - i).toString());
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
};

export default function EmployeeReport() {
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
    const [selectedYear, setSelectedYear] = useState<string>(currentYear.toString());

    const reportData = useMemo(() => {
        if (!selectedEmployeeId) return null;

        const employee = employees.find(e => e.id === selectedEmployeeId);
        const salaryInfo = salaries.find(s => s.employeeId === selectedEmployeeId);

        if (!employee || !salaryInfo) return null;

        let monthlySalary = 0;
        let dailyRate = 0;
        if (salaryInfo.payFrequency === 'annually') {
            monthlySalary = salaryInfo.amount / 12;
            dailyRate = salaryInfo.amount / 260;
        } else if (salaryInfo.payFrequency === 'monthly') {
            monthlySalary = salaryInfo.amount;
            dailyRate = salaryInfo.amount / 21.67;
        } else {
            monthlySalary = salaryInfo.amount * 40 * 4.33;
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

        const monthlyBreakdown = Array.from({ length: 12 }, (_, monthIndex) => {
            const leaveDeductions = employeeLeaves.reduce((total, leave) => {
                const leaveStart = new Date(leave.startDate);
                if (getMonth(leaveStart) === monthIndex) {
                    const leaveEnd = new Date(leave.endDate);
                    const businessDays = differenceInBusinessDays(leaveEnd, leaveStart) + 1;
                    return total + (businessDays * dailyRate);
                }
                return total;
            }, 0);

            const advanceDeductions = employeeAdvances.reduce((total, advance) => {
                if (getMonth(new Date(advance.date)) === monthIndex) {
                    return total + advance.amount;
                }
                return total;
            }, 0);
            
            const totalDeductions = leaveDeductions + advanceDeductions;
            const netPay = monthlySalary - totalDeductions;

            return {
                month: months[monthIndex],
                grossSalary: monthlySalary,
                leaveDeductions,
                advanceDeductions,
                totalDeductions,
                netPay
            };
        });

        const totalAnnualPay = monthlyBreakdown.reduce((acc, month) => acc + month.netPay, 0);

        return {
            employee,
            salaryInfo,
            monthlySalary,
            totalAnnualPay,
            monthlyBreakdown,
        };
    }, [selectedEmployeeId, selectedYear]);

    const handleDownloadPDF = async () => {
        if (!reportData) return;
        
        const { default: autoTable } = await import('jspdf-autotable');
        const doc = new jsPDF();
        
        doc.text(`Financial Report for ${reportData.employee.name} - ${selectedYear}`, 14, 16);
        doc.setFontSize(10);
        doc.text(`Employee ID: ${reportData.employee.id}`, 14, 24);
        doc.text(`Base Salary: ${formatCurrency(reportData.monthlySalary)} / month`, 14, 30);
        doc.text(`Total Net Pay ${selectedYear}: ${formatCurrency(reportData.totalAnnualPay)}`, 14, 36);

        autoTable(doc, {
            startY: 45,
            head: [['Month', 'Gross Salary', 'Unpaid Leave', 'Salary Advance', 'Total Deductions', 'Net Pay']],
            body: reportData.monthlyBreakdown.map(row => [
                row.month,
                formatCurrency(row.grossSalary),
                formatCurrency(row.leaveDeductions),
                formatCurrency(row.advanceDeductions),
                formatCurrency(row.totalDeductions),
                formatCurrency(row.netPay)
            ]),
            headStyles: { fillColor: [33, 150, 243] }
        });

        doc.save(`financial_report_${reportData.employee.name}_${selectedYear}.pdf`);
    };

    const handleDownloadExcel = () => {
        if (!reportData) return;

        const worksheetData = reportData.monthlyBreakdown.map(row => ({
            Month: row.month,
            'Gross Salary': row.grossSalary,
            'Unpaid Leave': row.leaveDeductions,
            'Salary Advance': row.advanceDeductions,
            'Total Deductions': row.totalDeductions,
            'Net Pay': row.netPay
        }));
        
        const worksheet = XLSX.utils.json_to_sheet(worksheetData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Financial Report');

        // Add summary info at the top
        XLSX.utils.sheet_add_aoa(worksheet, [
            [`Financial Report for ${reportData.employee.name} - ${selectedYear}`],
            [`Employee ID: ${reportData.employee.id}`],
            [`Base Salary: ${formatCurrency(reportData.monthlySalary)} / month`],
            [`Total Net Pay ${selectedYear}: ${formatCurrency(reportData.totalAnnualPay)}`],
            [] // Empty row for spacing
        ], { origin: 'A1' });


        XLSX.writeFile(workbook, `financial_report_${reportData.employee.name}_${selectedYear}.xlsx`);
    };


    return (
        <div className="grid gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Employee Financial Report</CardTitle>
                    <CardDescription>Select an employee and year to generate a detailed financial report.</CardDescription>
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

            {selectedEmployeeId && reportData ? (
                 <Card>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                             <div>
                                <CardTitle>Report for {reportData.employee.name}</CardTitle>
                                <CardDescription>Financial summary for the year {selectedYear}.</CardDescription>
                            </div>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline">
                                        <FileText className="mr-2"/>
                                        Download Report
                                        <ChevronDown className="ml-2 h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuItem onClick={handleDownloadPDF}>Download as PDF</DropdownMenuItem>
                                    <DropdownMenuItem onClick={handleDownloadExcel}>Download as Excel</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 text-center">
                            <div className="p-4 bg-secondary rounded-lg">
                                <p className="text-sm text-muted-foreground">Employee ID</p>
                                <p className="font-semibold">{reportData.employee.id}</p>
                            </div>
                            <div className="p-4 bg-secondary rounded-lg">
                                <p className="text-sm text-muted-foreground">Base Salary</p>
                                <p className="font-semibold">{formatCurrency(reportData.monthlySalary)} / month</p>
                            </div>
                             <div className="p-4 bg-secondary rounded-lg">
                                <p className="text-sm text-muted-foreground">Pay Frequency</p>
                                <p className="font-semibold capitalize">{reportData.salaryInfo.payFrequency}</p>
                            </div>
                            <div className="p-4 bg-primary/10 rounded-lg">
                                <p className="text-sm text-primary">Total Net Pay {selectedYear}</p>
                                <p className="font-bold text-lg text-primary">{formatCurrency(reportData.totalAnnualPay)}</p>
                            </div>
                        </div>

                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Month</TableHead>
                                    <TableHead>Gross Salary</TableHead>
                                    <TableHead>Unpaid Leave</TableHead>
                                    <TableHead>Salary Advance</TableHead>
                                    <TableHead>Total Deductions</TableHead>
                                    <TableHead className="text-right">Net Pay</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {reportData.monthlyBreakdown.map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="font-medium">{row.month}</TableCell>
                                        <TableCell>{formatCurrency(row.grossSalary)}</TableCell>
                                        <TableCell className="text-destructive">{formatCurrency(row.leaveDeductions)}</TableCell>
                                        <TableCell className="text-destructive">{formatCurrency(row.advanceDeductions)}</TableCell>
                                        <TableCell className="text-destructive font-medium">{formatCurrency(row.totalDeductions)}</TableCell>
                                        <TableCell className="text-right font-bold">{formatCurrency(row.netPay)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            ) : (
                <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
                    <p className="mt-4 font-semibold">Select an employee and year</p>
                    <p className="text-muted-foreground text-sm">Choose an employee and year to generate their detailed financial report.</p>
                </div>
            )}
        </div>
    );
}
