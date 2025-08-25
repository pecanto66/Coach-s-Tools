
'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { ChevronDown, BarChart2 } from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { useRouter } from "next/navigation";

export default function TestsEvaluationDashboardPage() {
  const router = useRouter();

  const handleNavigation = (path: string) => {
    router.push(path);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Tests d'Évaluation</h1>
        <p className="text-muted-foreground mt-2">Sélectionnez une étape pour commencer l'évaluation.</p>
      </div>

      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><BarChart2 /> Choisir une catégorie</CardTitle>
          <CardDescription>
            Chaque catégorie d'âge possède des tests spécifiques adaptés à son niveau de développement.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="w-full">
                <span>Choisir une étape</span>
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64">
              <DropdownMenuLabel>Étapes de formation</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleNavigation('/tests-d-evaluation/formation-base')}>
                Formation de base (6-12 ans)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleNavigation('/tests-d-evaluation/pre-formation')}>
                Pré-Formation (13-15 ans)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleNavigation('/tests-d-evaluation/formation')}>
                Formation (16-18 ans)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleNavigation('/tests-d-evaluation/performance')}>
                Performance (19-21 ans et plus)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardContent>
      </Card>
    </div>
  );
}
