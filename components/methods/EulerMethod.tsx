"use client";

import { useState, useMemo } from 'react';
import type { ChartConfig } from "@/components/ui/chart";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Line, Legend, ComposedChart } from 'recharts';
import { ChartTooltipContent, ChartContainer } from "@/components/ui/chart";
import { useToast } from "@/hooks/use-toast";

const f_ode = (x: number, y: number) => x + y; // dy/dx = x + y
const f_exact = (x: number) => 2 * Math.exp(x) - x - 1; // y(0)=1

type TableRowData = { i: number; xi: string; yi: string; };
type ChartData = { x: number; euler: number, exact: number };

const chartConfig = {
  exact: { label: "Solución Exacta", color: "hsl(var(--primary))" },
  euler: { label: "Aproximación de Euler", color: "hsl(var(--accent))" },
} satisfies ChartConfig;

export default function EulerMethod() {
  const [x0Value, setX0Value] = useState('0');
  const [y0Value, setY0Value] = useState('1');
  const [hValue, setHValue] = useState('0.2');
  const [targetXValue, setTargetXValue] = useState('1');
  const [steps, setSteps] = useState<string[]>([]);
  const [tableData, setTableData] = useState<TableRowData[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [result, setResult] = useState<number | null>(null);
  const { toast } = useToast();

  const calculate = () => {
    const x0 = parseFloat(x0Value);
    const y0 = parseFloat(y0Value);
    const h = parseFloat(hValue);
    const targetX = parseFloat(targetXValue);

    if (isNaN(x0) || isNaN(y0) || isNaN(h) || h <= 0 || isNaN(targetX)) {
      toast({ variant: "destructive", title: "Error en los datos", description: "Ingrese valores numéricos válidos. El paso (h) debe ser positivo." });
      return;
    }
    
    if ( (targetX > x0 && h < 0) || (targetX < x0 && h > 0) ) {
        toast({ variant: "destructive", title: "Error en el paso", description: "El signo del paso (h) no es consistente con el intervalo [x0, x_final]." });
        return;
    }
    
    let currentSteps: string[] = [`Iniciando Método de Euler para dy/dx = x+y con y(${x0})=${y0}, h=${h}.`, `Fórmula: y_i+1 = yi + h * f(xi, yi)`];
    let currentTableData: TableRowData[] = [];
    let currentChartData: ChartData[] = [];

    let x = x0;
    let y = y0;
    let i = 0;

    currentTableData.push({ i: i, xi: x.toFixed(4), yi: y.toFixed(4) });
    currentChartData.push({ x: x, euler: y, exact: f_exact(x) });

    while ((h > 0 && x < targetX) || (h < 0 && x > targetX)) {
      const slope = f_ode(x, y);
      y = y + h * slope;
      x = x + h;
      i++;
      currentSteps.push(`Paso ${i}: x=${x.toFixed(4)}, y=${(y - h * slope).toFixed(4)} + ${h}*f(${(x-h).toFixed(4)}, ${(y - h * slope).toFixed(4)}) = ${y.toFixed(4)}`);
      currentTableData.push({ i: i, xi: x.toFixed(4), yi: y.toFixed(4) });
      currentChartData.push({ x: x, euler: y, exact: f_exact(x) });
      if (i > 1000) { // safety break
        toast({variant: 'destructive', title: 'Demasiadas iteraciones', description: 'El proceso se detuvo para evitar un bucle infinito.'});
        break;
      }
    }

    setResult(y);
    setSteps(currentSteps);
    setTableData(currentTableData);
    setChartData(currentChartData);
  };
  
  const displayResult = useMemo(() => {
    if (result === null) return null;
    return (
      <div className="md:col-span-1 space-y-8">
        <Card><CardHeader><CardTitle>Resultados</CardTitle></CardHeader><CardContent>
          <p className="text-lg">Valor aproximado de y({targetXValue}): <span className="font-bold text-primary">{result.toFixed(7)}</span></p>
          <p className="text-sm text-muted-foreground">Valor exacto: <span className="font-bold">{f_exact(parseFloat(targetXValue)).toFixed(7)}</span></p>
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Desglose por Pasos</CardTitle></CardHeader><CardContent><ul className="space-y-2 text-sm font-mono bg-muted p-4 rounded-lg">{steps.map((s, i) => <li key={i}>{s}</li>)}</ul></CardContent></Card>
        <Card><CardHeader><CardTitle>Tabla de Pasos</CardTitle></CardHeader><CardContent><Table>
          <TableHeader><TableRow><TableHead>i</TableHead><TableHead>xi</TableHead><TableHead>yi (Euler)</TableHead></TableRow></TableHeader>
          <TableBody>{tableData.map((row) => (<TableRow key={row.i}><TableCell>{row.i}</TableCell><TableCell>{row.xi}</TableCell><TableCell>{row.yi}</TableCell></TableRow>))}</TableBody>
        </Table></CardContent></Card>
        <Card><CardHeader><CardTitle>Gráfica Comparativa</CardTitle></CardHeader><CardContent>
          <ChartContainer config={chartConfig} className="h-[400px] w-full">
            <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" type="number" domain={['auto', 'auto']} />
              <YAxis domain={['auto', 'auto']} />
              <Tooltip content={<ChartTooltipContent />} />
              <Legend />
              <Line type="monotone" dataKey="exact" name={chartConfig.exact.label} stroke={chartConfig.exact.color} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="euler" name={chartConfig.euler.label} stroke={chartConfig.euler.color} strokeWidth={2} dot={{r: 4}}/>
            </LineChart>
          </ChartContainer>
        </CardContent></Card>
      </div>
    );
  }, [result, steps, tableData, chartData, targetXValue]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
      <Card className="md:sticky top-24 shadow-lg">
        <CardHeader><CardTitle>Parámetros del Ejemplo</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">Este ejemplo resuelve la EDO <strong>dy/dx = x + y</strong> con el método de Euler.</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label htmlFor="x0-value">x₀</Label><Input id="x0-value" value={x0Value} onChange={(e) => setX0Value(e.target.value)} /></div>
            <div className="space-y-2"><Label htmlFor="y0-value">y₀</Label><Input id="y0-value" value={y0Value} onChange={(e) => setY0Value(e.target.value)} /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="h-value">Tamaño del paso (h)</Label><Input id="h-value" value={hValue} onChange={(e) => setHValue(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="target-x-value">x final</Label><Input id="target-x-value" value={targetXValue} onChange={(e) => setTargetXValue(e.target.value)} /></div>
          <Button onClick={calculate} className="w-full">Calcular y Corregir</Button>
        </CardContent>
      </Card>
      {displayResult}
    </div>
  );
}
