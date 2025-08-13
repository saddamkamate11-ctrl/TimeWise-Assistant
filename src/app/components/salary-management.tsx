
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { salaries as initialSalaries, employees as initialEmployees, type Salary } from '@/lib/data';
import { MoreHorizontal, PlusCircle, Edit, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

export default function SalaryManagement() {
  const [salaries, setSalaries] = useState<Salary[]>(initialSalaries);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSalary, setEditingSalary] = useState<Salary | null>(null);
  
  const employeeMap = useMemo(() => new Map(initialEmployees.map(e => [e.id, e.name])), []);
  
  const [currentSalary, setCurrentSalary] = useState<Partial<Salary>>({
    employeeId: '',
    amount: 0,
    payFrequency: 'annually',
    currency: 'USD'
  });

  const handleAddNew = () => {
    setEditingSalary(null);
    setCurrentSalary({ employeeId: '', amount: 0, payFrequency: 'annually', currency: 'USD' });
    setIsModalOpen(true);
  };

  const handleEdit = (salary: Salary) => {
    setEditingSalary(salary);
    setCurrentSalary(salary);
    setIsModalOpen(true);
  };

  const handleDelete = (employeeId: string) => {
    setSalaries(salaries.filter(s => s.employeeId !== employeeId));
  };
  
  const handleSave = () => {
    if (editingSalary) {
      setSalaries(salaries.map(s => s.employeeId === editingSalary.employeeId ? { ...s, ...currentSalary } as Salary : s));
    } else {
      setSalaries([...salaries, currentSalary as Salary]);
    }
    setIsModalOpen(false);
    setEditingSalary(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setCurrentSalary(prev => ({ ...prev, [id]: id === 'amount' ? parseFloat(value) : value }));
  };

  const handleSelectChange = (id: string, value: string) => {
     setCurrentSalary(prev => ({ ...prev, [id]: value }));
  }


  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Salary Management</CardTitle>
          <CardDescription>View and manage employee salaries.</CardDescription>
        </div>
        <Button onClick={handleAddNew}><PlusCircle className="mr-2"/> Add Salary</Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Pay Frequency</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {salaries.map((salary) => (
              <TableRow key={salary.employeeId}>
                <TableCell className="font-medium">{employeeMap.get(salary.employeeId) || salary.employeeId}</TableCell>
                <TableCell>{formatCurrency(salary.amount)}</TableCell>
                <TableCell className="capitalize">{salary.payFrequency}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => handleEdit(salary)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                       <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" className="w-full justify-start px-2 py-1.5 text-sm font-normal text-red-500 hover:bg-red-500/10 hover:text-red-600">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete this salary record.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(salary.employeeId)} className="bg-destructive hover:bg-destructive/90">
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{editingSalary ? 'Edit Salary' : 'Add New Salary'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="employeeId">Employee</Label>
                        <Select onValueChange={(value) => handleSelectChange('employeeId', value)} defaultValue={currentSalary.employeeId} disabled={!!editingSalary}>
                            <SelectTrigger id="employeeId">
                                <SelectValue placeholder="Select an employee" />
                            </SelectTrigger>
                            <SelectContent>
                                {initialEmployees.map(emp => (
                                    <SelectItem key={emp.id} value={emp.id} disabled={salaries.some(s=> s.employeeId === emp.id && s.employeeId !== editingSalary?.employeeId)}>
                                        {emp.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="amount">Amount (USD)</Label>
                        <Input id="amount" type="number" value={currentSalary.amount} onChange={handleInputChange} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="payFrequency">Pay Frequency</Label>
                        <Select onValueChange={(value) => handleSelectChange('payFrequency', value)} defaultValue={currentSalary.payFrequency}>
                            <SelectTrigger id="payFrequency">
                                <SelectValue placeholder="Select frequency" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="annually">Annually</SelectItem>
                                <SelectItem value="monthly">Monthly</SelectItem>
                                <SelectItem value="hourly">Hourly</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                    </DialogClose>
                    <Button onClick={handleSave}>{editingSalary ? 'Save Changes' : 'Add Salary'}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
