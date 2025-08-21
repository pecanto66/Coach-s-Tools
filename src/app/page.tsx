import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Swords, GraduationCap, ClipboardUser, ClipboardList, Dumbbell, UserCheck, ClipboardCheck } from 'lucide-react';

const tools = [
  { href: '/tournoi', label: 'Tournoi', icon: Swords, description: "Gérez vos tournois de A à Z." },
  { href: '/scolaire', label: 'Scolaire', icon: GraduationCap, description: "Suivez les résultats scolaires des joueurs." },
  { href: '/fiche-info', label: 'Fiche Info', icon: ClipboardUser, description: "Fiches de renseignements individuelles." },
  { href: '/fiche-de-seance', label: 'Fiche de Séance', icon: ClipboardList, description: "Planifiez vos entraînements." },
  { href: '/exercice', label: 'Exercice', icon: Dumbbell, description: "Créez votre bibliothèque d'exercices." },
  { href: '/fiche-de-presence', label: 'Fiche de Présence', icon: UserCheck, description: "Notez la présence aux séances." },
  { href: '/tests-d-evaluation', label: 'Tests D\'Évaluation', icon: ClipboardCheck, description: "Évaluez la performance de vos joueurs." },
];

export default function Home() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Bienvenue sur CoachTools</h1>
        <p className="text-muted-foreground">Votre assistant numérique pour la gestion d'équipe.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Card key={tool.href} className="flex flex-col">
            <CardHeader className="flex-grow">
              <CardTitle className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <tool.icon className="h-6 w-6" />
                </div>
                <span>{tool.label}</span>
              </CardTitle>
              <CardDescription className="pt-2">{tool.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link href={tool.href}>Accéder au module</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
