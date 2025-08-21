import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export default function ScolairePage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Suivi Scolaire</h1>
        <p className="text-muted-foreground">Gérez les résultats scolaires de vos joueurs et suivez leur progression.</p>
      </div>
      
      <div className="space-y-4">
        <div className="flex justify-start">
          <Button asChild>
            <Link href="/scolaire/ajouter">
              <PlusCircle className="mr-2 h-4 w-4" />
              Ajouter un joueur
            </Link>
          </Button>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Liste des Joueurs</CardTitle>
            <CardDescription>
              Voici la liste des joueurs et leurs résultats scolaires. Vous pouvez ajouter, modifier ou supprimer des entrées.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>En cours de développement</AlertTitle>
              <AlertDescription>
                La liste des joueurs et les fonctionnalités de gestion (modification, suppression, import/export, impression) sont en cours de construction.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
