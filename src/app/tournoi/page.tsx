
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info } from 'lucide-react';

export default function TournoiPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Gestion de Tournois</h1>
        <p className="text-muted-foreground">Créez et gérez vos tournois de football.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Commencer</CardTitle>
          <CardDescription>
            Créez un nouveau tournoi pour commencer à ajouter des groupes, des équipes et à suivre les matchs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/tournoi/creer">
              <PlusCircle className="mr-2 h-4 w-4" />
              Créer ou Gérer un Tournoi
            </Link>
          </Button>
        </CardContent>
      </Card>

       <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Données sauvegardées localement</AlertTitle>
          <AlertDescription>
            Toutes les données de votre tournoi sont sauvegardées dans votre navigateur. Pensez à utiliser le bouton "Exporter" dans l'outil de création pour sauvegarder votre travail dans un fichier.
          </AlertDescription>
        </Alert>
    </div>
  );
}
