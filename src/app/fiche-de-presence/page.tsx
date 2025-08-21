import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { UserCheck } from "lucide-react";

export default function FicheDePresencePage() {
  return (
    <div className="flex flex-col gap-8 items-center justify-center h-full text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary">
          <UserCheck className="h-10 w-10" />
      </div>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Module Fiche de Présence</h1>
        <p className="text-muted-foreground mt-2">Cette fonctionnalité est en cours de développement.</p>
      </div>
       <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Prochainement disponible</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Le module de gestion des présences arrive bientôt. Vous pourrez facilement marquer les joueurs présents et absents à chaque séance, 
            consulter l'historique et générer des statistiques d'assiduité.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
