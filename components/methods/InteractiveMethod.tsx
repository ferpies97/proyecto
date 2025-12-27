import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface InteractiveMethodProps {
  title: string;
  theory: string;
  children: React.ReactNode;
}

export default function InteractiveMethod({ title, theory, children }: InteractiveMethodProps) {
  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-primary">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-base text-foreground/80">{theory}</p>
        </CardContent>
      </Card>

      <Separator />

      {children}
    </div>
  );
}
