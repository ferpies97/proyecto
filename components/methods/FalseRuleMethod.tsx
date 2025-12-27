"use client";

import { useState, useMemo } from 'react';
import type { ChartConfig } from "@/components/ui/chart";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Line, Legend, Scatter, ComposedChart } from 'recharts';
import { ChartTooltipContent, ChartContainer } from "@/components/ui/chart";
import { useToast } from "@/hooks/use-toast";

const f = (x: number) => Math.pow(x, 3) - x - 2;

type TableRowData = { i: number; a: string; b: string; c: string; fa: string; fb: string; fc: string; };
type ChartData = { x: number; y: number; };
type IterationPoint = { x: number; y: number; z: number };

const chartConfig = {
  function: { label: "f(x) = x³ - x - 2", color: "hsl(var(--primary))" },
  iterations: { label: "Puntos de Iteración", color: "hsl(var(--accent))" },
} satisfies ChartConfig;


export default function FalseRuleMethod() {
  const [aValue, setAValue] = useState('1');
  const [bValue, setBValue] = useState('2');
  const [iterations, setIterations] = useState('10');
  const [steps, setSteps] = useState<string[]>([]);
  const [tableData, setTableData] = useState<TableRowData[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [iterationPoints, setIterationPoints] = useState<IterationPoint[]>([]);
  const [result, setResult] = useState<number | null>(null);
  const { toast } = useToast();

  const calculate = () => {
    let a = parseFloat(aValue);
    let b = parseFloat(bValue);
    const maxIter = parseInt(iterations);

    if (isNaN(a) || isNaN(b) || isNaN(maxIter) || maxIter <= 0) {
      toast({ variant: "destructive", title: "Error en los datos", description: "Ingrese un intervalo [a, b] y un número de iteraciones válidos." });
      return;
    }
    
    if (f(a) * f(b) >= 0) {
      toast({ variant: "destructive", title: "Intervalo Inválido", description: "La función debe tener signos opuestos en los puntos a y b (f(a) * f(b) < 0)." });
      return;
    }

    let currentSteps: string[] = [`Iniciando Regla Falsa para f(x) = x³ - x - 2 en [${a}, ${b}].`];
    let currentTableData: TableRowData[] = [];
    let currentIterationPoints: IterationPoint[] = [];
    let c = a;

    for (let i = 0; i < maxIter; i++) {
      const fa = f(a);
      const fb = f(b);
      c = (a * fb - b * fa) / (fb - fa);
      const fc = f(c);

      currentSteps.push(`Iteración ${i+1}: a=${a.toFixed(5)}, b=${b.toFixed(5)}, c=${c.toFixed(5)}, f(c)=${fc.toFixed(5)}`);
      currentTableData.push({ i: i + 1, a: a.toFixed(5), b: b.toFixed(5), c: c.toFixed(5), fa: fa.toFixed(5), fb: fb.toFixed(5), fc: fc.toFixed(5) });
      currentIterationPoints.push({ x: c, y: fc, z: (i+1) });

      if (Math.abs(fc) < 1e-7) {
        currentSteps.push(`Solución encontrada en c=${c.toFixed(7)}.`);
        break;
      }
      
      if (fc * fa < 0) {
        b = c;
      } else {
        a = c;
      }
    }
    
    setResult(c);
    setSteps(currentSteps);
    setTableData(currentTableData);
    setIterationPoints(currentIterationPoints);

    const newChartData: ChartData[] = [];
    const start = Math.min(parseFloat(aValue), parseFloat(bValue)) - 0.5;
    const end = Math.max(parseFloat(aValue), parseFloat(bValue)) + 0.5;
    for (let i = start; i <= end; i += 0.05) {
      newChartData.push({ x: Number(i.toFixed(2)), y: f(i) });
    }
    setChartData(newChartData);
  };

  const displayResult = useMemo(() => {
    if (result === null) return null;
    return (
        <div className="md:col-span-1 space-y-8">
            <Card><CardHeader><CardTitle>Resultados</CardTitle></CardHeader><CardContent><p className="text-lg">Raíz aproximada: <span className="font-bold text-primary">{result?.toFixed(7)}</span></p></CardContent></Card>
            <Card><CardHeader><CardTitle>Desglose por Pasos</CardTitle></CardHeader><CardContent><ul className="space-y-2 text-sm font-mono bg-muted p-4 rounded-lg">{steps.map((step, i) => <li key={i}>{step}</li>)}</ul></CardContent></Card>
            <Card><CardHeader><CardTitle>Tabla de Iteraciones</CardTitle></CardHeader><CardContent><div className="overflow-x-auto"><Table>
                <TableHeader><TableRow><TableHead>i</TableHead><TableHead>a</TableHead><TableHead>b</TableHead><TableHead>c</TableHead><TableHead>f(a)</TableHead><TableHead>f(b)</TableHead><TableHead>f(c)</TableHead></TableRow></TableHeader>
                <TableBody>{tableData.map((row) => (<TableRow key={row.i}><TableCell>{row.i}</TableCell><TableCell>{row.a}</TableCell><TableCell>{row.b}</TableCell><TableCell>{row.c}</TableCell><TableCell>{row.fa}</TableCell><TableCell>{row.fb}</TableCell><TableCell>{row.fc}</TableCell></TableRow>))}</TableBody>
            </Table></div></CardContent></Card>
            <Card><CardHeader><CardTitle>Gráfica</CardTitle></CardHeader><CardContent>
            <ChartContainer config={chartConfig} className="h-[400px] w-full">
                <ComposedChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="x" type="number" domain={['auto', 'auto']} />
                  <YAxis />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Line type="monotone" dataKey="y" name={chartConfig.function.label} stroke={chartConfig.function.color} strokeWidth={2} dot={false} />
                  <Scatter name={chartConfig.iterations.label} data={iterationPoints} fill={chartConfig.iterations.color} />
                </ComposedChart>
            </ChartContainer>
            </CardContent></Card>
        </div>
    );
  }, [result, steps, tableData, chartData, iterationPoints]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
      <Card className="md:sticky top-24 shadow-lg">
        <CardHeader><CardTitle>Parámetros del Ejemplo</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">Este ejemplo encuentra la raíz de <strong>f(x) = x³ - x - 2</strong> en el intervalo [a, b].</p>
          <div className="space-y-2"><Label htmlFor="a-value">Punto inicial a</Label><Input id="a-value" value={aValue} onChange={(e) => setAValue(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="b-value">Punto inicial b</Label><Input id="b-value" value={bValue} onChange={(e) => setBValue(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="iterations">Máximo de iteraciones</Label><Input id="iterations" value={iterations} onChange={(e) => setIterations(e.target.value)} type="number" min="1" /></div>
          <Button onClick={calculate} className="w-full">Calcular y Corregir</Button>
        </CardContent>
      </Card>
      {displayResult}
    </div>
  );
}
