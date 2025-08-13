
"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Banknote, Landmark, TrendingUp } from 'lucide-react';

export default function PayrollOverview() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Payroll Overview</CardTitle>
          <CardDescription>High-level view of the latest payroll cycle.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="p-6 bg-secondary rounded-lg">
              <Landmark className="h-8 w-8 mx-auto text-primary" />
              <p className="mt-2 text-2xl font-bold">$125,430.50</p>
              <p className="text-muted-foreground">Total Payroll</p>
            </div>
            <div className="p-6 bg-secondary rounded-lg">
              <Banknote className="h-8 w-8 mx-auto text-primary" />
              <p className="mt-2 text-2xl font-bold">$2,508.61</p>
              <p className="text-muted-foreground">Average Salary</p>
            </div>
            <div className="p-6 bg-secondary rounded-lg">
              <TrendingUp className="h-8 w-8 mx-auto text-primary" />
              <p className="mt-2 text-2xl font-bold">+2.5%</p>
              <p className="text-muted-foreground">Change from last cycle</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
          <p className="mt-4 font-semibold">Payroll Processing</p>
          <p className="text-muted-foreground text-sm">Further payroll details and actions will be available here.</p>
      </div>
    </div>
  );
}
