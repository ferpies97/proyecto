"use client";

import { useState, useMemo } from 'react';
import type { ChartConfig } from "@/components/ui/chart";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, Area, Legend, Line } from 'recharts';
import { ChartTooltipContent, ChartContainer } from "@/components/ui/chart";
import { useToast } from "@/hooks/use-toast";

const f = (x: number) => Math.sin(x) + 1; // sin(x) + 1 to keep it positive for better visualization

type TableRowData = { i: number; xi: string; f_xi: string; area: string; };
type ChartData = { x: number; y: number; };
type TrapezoidData = { x: number; y: number };

const chartConfig = {
  function: { label: "f(x) = sin(x) + 1", color: "hsl(var(--primary))" },
  trapezoids: { label: "Aproximación Trapecial", color: "hsl(var(--accent))" },
} satisfies ChartConfig;

export default function NewtonCotesMethod() {
  const [aValue, setAValue] = useState('0');
  const [bValue, setBValue] = useState(String(Math.PI.toFixed(4)));
  const [nValue, setNValue] = useState('4');
  const [steps, setSteps] = useState<string[]>([]);
  const [tableData, setTableData] = useState<TableRowData[]>([]);
  const [trapezoidData, setTrapezoidData] = useState<TrapezoidData[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [result, setResult] = useState<number | null>(null);
  const { toast } = useToast();

  const calculate = () => {
    const a = parseFloat(aValue);
    const b = parseFloat(bValue);
    const n = parseInt(nValue);

    if (isNaN(a) || isNaN(b) || isNaN(n) || n <= 0) {
      toast({ variant: "destructive", title: "Error en los datos", description: "Ingrese un intervalo [a, b] y un número de subintervalos (n) válidos." });
      return;
    }

    const h = (b - a) / n;
    let integral = 0;
    let currentSteps: string[] = [`Iniciando Regla del Trapecio para ∫(sin(x)+1)dx de ${a} a ${b} con n=${n}.`, `Ancho del trapecio (h) = (${b}-${a})/${n} = ${h.toFixed(5)}.`];
    let currentTableData: TableRowData[] = [];
    let currentTrapezoidData: TrapezoidData[] = [];

    let sum_fx = 0;
    for (let i = 1; i < n; i++) {
      const xi = a + i * h;
      sum_fx += f(xi);
    }
    
    integral = (h / 2) * (f(a) + 2 * sum_fx + f(b));
    currentSteps.push(`Integral ≈ (h/2) * [f(a) + 2 * Σf(xi) + f(b)] = ${integral.toFixed(7)}.`);

    let partialAreaSum = 0;
    for (let i=0; i < n; i++) {
        const x_i = a + i * h;
        const x_j = a + (i + 1) * h;
        const trapezoidArea = (h / 2) * (f(x_i) + f(x_j));
        partialAreaSum += trapezoidArea;
        currentTableData.push({ i: i + 1, xi: `${x_i.toFixed(3)} - ${x_j.toFixed(3)}`, f_xi: `${f(x_i).toFixed(3)} - ${f(x_j).toFixed(3)}`, area: trapezoidArea.toFixed(5) });
    }
    currentTableData.push({i: n+1, xi: 'Total', f_xi: '-', area: partialAreaSum.toFixed(5)});

    setResult(integral);
    setSteps(currentSteps);
    setTableData(currentTableData);
    
    const newChartData: ChartData[] = [];
    for (let i = a; i <= b; i += 0.05) { newChartData.push({ x: Number(i.toFixed(2)), y: f(i) }); }
    setChartData(newChartData);

    const newTrapezoidData: TrapezoidData[] = [];
    for(let i=0; i <= n; i++) { const x = a + i * h; newTrapezoidData.push({ x: x, y: f(x) }); }
    setTrapezoidData(newTrapezoidData);
  };
  
  const displayResult = useMemo(() => {
    if (result === null) return null;
    const exactResult = ( -Math.cos(parseFloat(bValue)) + parseFloat(bValue) ) - ( -Math.cos(parseFloat(aValue)) + parseFloat(aValue));

    return (
      <div className="md:col-span-1 space-y-8">
        <Card><CardHeader><CardTitle>Resultados</CardTitle></CardHeader><CardContent>
          <p className="text-lg">Integral aproximada: <span className="font-bold text-primary">{result?.toFixed(7)}</span></p>
          <p className="text-sm text-muted-foreground">Valor exacto de ∫(sin(x)+1)dx: <span className="font-bold">{exactResult.toFixed(7)}</span></p>
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Desglose por Pasos</CardTitle></CardHeader><CardContent><ul className="space-y-2 text-sm font-mono bg-muted p-4 rounded-lg">{steps.map((s, i) => <li key={i}>{s}</li>)}</ul></CardContent></Card>
        <Card><CardHeader><CardTitle>Tabla de Trapecios</CardTitle></CardHeader><CardContent><Table>
          <TableHeader><TableRow><TableHead>i</TableHead><TableHead>Intervalo xi</TableHead><TableHead>f(xi)</TableHead><TableHead>Área</TableHead></TableRow></TableHeader>
          <TableBody>{tableData.map((row) => (<TableRow key={row.i}><TableCell>{row.i}</TableCell><TableCell>{row.xi}</TableCell><TableCell>{row.f_xi}</TableCell><TableCell>{row.area}</TableCell></TableRow>))}</TableBody>
        </Table></CardContent></Card>
        <Card><CardHeader><CardTitle>Gráfica</CardTitle></CardHeader><CardContent>
          <ChartContainer config={chartConfig} className="h-[400px] w-full">
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" type="number" domain={[parseFloat(aValue), parseFloat(bValue)]} tickFormatter={(val) => val.toFixed(1)} />
              <YAxis />
              <Tooltip content={<ChartTooltipContent />} />
              <Legend />
              <Line data={trapezoidData} type="linear" dataKey="y" name={chartConfig.trapezoids.label} stroke={chartConfig.trapezoids.color} strokeWidth={2} dot={{r: 4}} />
              <Area type="monotone" dataKey="y" data={trapezoidData} name={chartConfig.trapezoids.label} fill={chartConfig.trapezoids.color} fillOpacity={0.3} stroke="none" />
              <Line type="monotone" dataKey="y" name={chartConfig.function.label} stroke={chartConfig.function.color} strokeWidth={2} dot={false} />
            </AreaChart>
          </ChartContainer>
        </CardContent></Card>
      </div>
    );
  }, [result, steps, tableData, chartData, trapezoidData, aValue, bValue]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
      <Card className="md:sticky top-24 shadow-lg">
        <CardHeader><CardTitle>Parámetros del Ejemplo</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">Este ejemplo aproxima la integral de <strong>f(x) = sin(x) + 1</strong> usando la Regla del Trapecio.</p>
          <div className="space-y-2"><Label htmlFor="a-value">Límite inferior a</Label><Input id="a-value" value={aValue} onChange={(e) => setAValue(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="b-value">Límite superior b</Label><Input id="b-value" value={bValue} onChange={(e) => setBValue(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="n-value">Número de subintervalos (n)</Label><Input id="n-value" value={nValue} onChange={(e) => setNValue(e.target.value)} type="number" min="1" /></div>
          <Button onClick={calculate} className="w-full">Calcular y Corregir</Button>
        </CardContent>
      </Card>
      {displayResult}
    </div>
  );
}
