import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ClipboardCheck } from "lucide-react";

export default function TestsDEvaluationPage() {
  return (
    <div className="flex flex-col gap-8 items-center justify-center h-full text-center">
       <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary">
          <ClipboardCheck className="h-10 w-10" />
      </div>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Module Tests d'Évaluation</h1>
        <p className="text-muted-foreground mt-2">Cette fonctionnalité est en cours de développement.</p>
      </div>
       <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Prochainement disponible</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Ce module vous permettra de définir des tests d'évaluation physique et technique, d'enregistrer les résultats de vos joueurs
            et de suivre leur évolution au fil du temps à travers des graphiques et des statistiques détaillées.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
