"use client";

import { useState, useMemo } from 'react';
import type { ChartConfig } from "@/components/ui/chart";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, Area, Legend } from 'recharts';
import { ChartTooltipContent, ChartContainer } from "@/components/ui/chart";
import { factorial } from '@/lib/math-utils';
import { useToast } from "@/hooks/use-toast";

const f = (x: number) => Math.cos(x);
const derivativesAtZero = [1, 0, -1, 0, 1, 0, -1, 0, 1, 0, -1, 0];

type TableRowData = { term: number; value: string; sum: string; };
type ChartData = { x: number; real: number; approximation: number; };

const chartConfig = {
  real: { label: "cos(x) Real", color: "hsl(var(--primary))" },
  approximation: { label: "Aproximación Taylor", color: "hsl(var(--accent))" },
} satisfies ChartConfig;

export default function TaylorMethod() {
  const [xValue, setXValue] = useState('0.5');
  const [terms, setTerms] = useState('4');
  const [steps, setSteps] = useState<string[]>([]);
  const [tableData, setTableData] = useState<TableRowData[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [result, setResult] = useState<number | null>(null);
  const { toast } = useToast();

  const calculate = () => {
    const x = parseFloat(xValue);
    const n = parseInt(terms);

    if (isNaN(x) || isNaN(n) || n <= 0 || n > derivativesAtZero.length) {
      toast({ variant: "destructive", title: "Error en los datos", description: `Por favor ingrese valores válidos. 'x' debe ser un número y 'n' un entero positivo (máx ${derivativesAtZero.length}).` });
      return;
    }

    let currentSteps: string[] = [];
    let currentTableData: TableRowData[] = [];
    let sum = 0;

    currentSteps.push(`Aproximando cos(${x}) usando ${n} términos de la serie de Taylor en a = 0.`);
    currentSteps.push(`Fórmula: f(x) ≈ Σ [f^(i)(0) / i!] * x^i`);

    for (let i = 0; i < n; i++) {
      const derivative = derivativesAtZero[i];
      const termValue = (derivative / factorial(i)) * Math.pow(x, i);
      sum += termValue;
      
      const stepDetail = `Término ${i + 1} (i=${i}): (${derivative}/${i}!) * ${x}^${i} = ${termValue.toFixed(7)}`;
      currentSteps.push(stepDetail);
      currentTableData.push({ term: i + 1, value: termValue.toFixed(7), sum: sum.toFixed(7) });
    }
    
    setResult(sum);
    setSteps(currentSteps);
    setTableData(currentTableData);
    
    const newChartData: ChartData[] = [];
    for (let i = -2 * Math.PI; i <= 2* Math.PI; i += 0.1) {
      let approx = 0;
      for (let j = 0; j < n; j++) {
        approx += (derivativesAtZero[j] / factorial(j)) * Math.pow(i, j);
      }
      newChartData.push({ x: Number(i.toFixed(2)), real: f(i), approximation: approx });
    }
    setChartData(newChartData);
  };
  
  const displayResult = useMemo(() => {
    if (result === null) return null;
    return (
      <div className="md:col-span-1 space-y-8">
        <Card>
            <CardHeader><CardTitle>Resultados</CardTitle></CardHeader>
            <CardContent>
                <p className="text-lg">Resultado de la aproximación: <span className="font-bold text-primary">{result?.toFixed(7)}</span></p>
                <p className="text-sm text-muted-foreground">Valor real de cos({xValue}): <span className="font-bold">{f(parseFloat(xValue)).toFixed(7)}</span></p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader><CardTitle>Desglose por Pasos</CardTitle></CardHeader>
            <CardContent>
                <ul className="space-y-2 text-sm font-mono bg-muted p-4 rounded-lg">
                {steps.map((step, index) => <li key={index}>{step}</li>)}
                </ul>
            </CardContent>
        </Card>
        <Card>
            <CardHeader><CardTitle>Tabla de Iteraciones</CardTitle></CardHeader>
            <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Término (i+1)</TableHead>
                      <TableHead>Valor del Término</TableHead>
                      <TableHead>Suma Parcial</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tableData.map((row) => (
                    <TableRow key={row.term}>
                        <TableCell>{row.term}</TableCell>
                        <TableCell>{row.value}</TableCell>
                        <TableCell>{row.sum}</TableCell>
                    </TableRow>
                    ))}
                  </TableBody>
                </Table>
            </CardContent>
        </Card>
        <Card>
            <CardHeader><CardTitle>Gráfica Comparativa</CardTitle></CardHeader>
            <CardContent>
            <ChartContainer config={chartConfig} className="h-[400px] w-full">
                <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="x" type="number" domain={[-2 * Math.PI, 2 * Math.PI]} tickFormatter={(val) => val.toFixed(1)} />
                  <YAxis domain={[-2, 2]} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Area type="monotone" dataKey="real" name={chartConfig.real.label} stroke={chartConfig.real.color} fill={chartConfig.real.color} fillOpacity={0.2} dot={false} />
                  <Area type="monotone" dataKey="approximation" name={chartConfig.approximation.label} stroke={chartConfig.approximation.color} fill={chartConfig.approximation.color} fillOpacity={0.3} dot={false}/>
                </AreaChart>
            </ChartContainer>
            </CardContent>
        </Card>
      </div>
    )
  }, [result, steps, tableData, chartData, xValue]);


  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
      <Card className="md:sticky top-24 shadow-lg">
        <CardHeader>
          <CardTitle>Parámetros del Ejemplo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Este ejemplo aproxima el valor de <strong>cos(x)</strong> usando la serie de Taylor centrada en <strong>a = 0</strong>.
            Puede cambiar el punto 'x' a aproximar y el número de términos a usar en la serie.
          </p>
          <div className="space-y-2">
            <Label htmlFor="x-value">Valor de x para aproximar</Label>
            <Input id="x-value" value={xValue} onChange={(e) => setXValue(e.target.value)} placeholder="e.g., 0.5" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="terms">Número de términos (n)</Label>
            <Input id="terms" value={terms} onChange={(e) => setTerms(e.target.value)} placeholder="e.g., 4" type="number" min="1"/>
          </div>
          <Button onClick={calculate} className="w-full">Calcular y Corregir</Button>
        </CardContent>
      </Card>
      
      {displayResult}
    </div>
  );
}
