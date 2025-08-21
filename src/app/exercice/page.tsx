import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Dumbbell } from "lucide-react";

export default function ExercicePage() {
  return (
    <div className="flex flex-col gap-8 items-center justify-center h-full text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Dumbbell className="h-10 w-10" />
      </div>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Module Exercices</h1>
        <p className="text-muted-foreground mt-2">Cette fonctionnalité est en cours de développement.</p>
      </div>
       <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Prochainement disponible</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Bientôt, vous pourrez créer, organiser et partager votre bibliothèque d'exercices d'entraînement personnalisés.
            Cette section vous permettra de construire une base de données complète de vos exercices favoris, avec schémas, descriptions et objectifs.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
