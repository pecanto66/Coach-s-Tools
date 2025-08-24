
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { calculateStudentGrades, type CalculateStudentGradesOutput } from '@/ai/flows/calculate-grades';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Calculator, Loader2, Save, TrendingDown, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { useStudentStore } from '@/store/scolaire-store';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  name: z.string().min(1, "Le nom est requis."),
  birthDate: z.string().min(1, "La date de naissance est requise."),
  trimestre1: z.coerce.number().min(0, "La note doit être >= 0").max(20, "La note doit être <= 20."),
  trimestre2: z.coerce.number().min(0, "La note doit être >= 0").max(20, "La note doit être <= 20."),
  trimestre3: z.coerce.number().min(0, "La note doit être >= 0").max(20, "La note doit être <= 20."),
});

type FormData = z.infer<typeof formSchema>;

const ResultCard = ({ title, value, unit, progression }: { title: string; value: string; unit?: string, progression?: number }) => {
  const isProgression = typeof progression !== 'undefined';
  const isPositive = isProgression && progression > 0;
  const isNegative = isProgression && progression < 0;

  return (
    <div className="flex flex-col gap-1 rounded-lg border bg-card p-4">
        <p className="text-sm text-muted-foreground">{title}</p>
        <div className="flex items-baseline gap-2">
          <p className="text-2xl font-bold">{value}{unit}</p>
          {isProgression && (
              <div className={cn("flex items-center gap-1 text-sm font-semibold", isPositive && "text-emerald-600", isNegative && "text-red-600")}>
                  {isPositive && <TrendingUp className="h-4 w-4" />}
                  {isNegative && <TrendingDown className="h-4 w-4" />}
                  <span>{progression?.toFixed(2)}%</span>
              </div>
          )}
        </div>
    </div>
  )
};

export default function AddStudentPage() {
  const router = useRouter();
  const { toast } = useToast();
  const addStudent = useStudentStore((state) => state.addStudent);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [results, setResults] = useState<CalculateStudentGradesOutput | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      birthDate: '',
      trimestre1: 0,
      trimestre2: 0,
      trimestre3: 0,
    },
  });

  const handleCalculate = async () => {
    const { trimestre1, trimestre2, trimestre3 } = form.getValues();
    const validation = await form.trigger(["trimestre1", "trimestre2", "trimestre3"]);
    if (!validation) {
       toast({
        variant: "destructive",
        title: "Erreur de validation",
        description: "Veuillez vous assurer que toutes les notes trimestrielles sont valides (entre 0 et 20).",
      });
      return;
    }
    
    setIsCalculating(true);
    setResults(null);
    try {
      const aiResult = await calculateStudentGrades({
        firstTrimester: trimestre1,
        secondTrimester: trimestre2,
        thirdTrimester: trimestre3,
      });
      setResults(aiResult);
    } catch (error) {
      console.error("AI calculation failed:", error);
      toast({
        variant: "destructive",
        title: "Erreur de calcul",
        description: "Une erreur est survenue lors du calcul.",
      });
    } finally {
      setIsCalculating(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    if (!results) {
        toast({
            variant: "destructive",
            title: "Calcul requis",
            description: "Veuillez d'abord calculer la progression avant d'enregistrer.",
        });
        return;
    }
    
    setIsSubmitting(true);
    
    addStudent({
      id: Date.now().toString(),
      ...data,
      ...results,
    });
    
    toast({
      title: 'Joueur ajouté',
      description: `Le joueur ${data.name} a été ajouté avec succès.`,
    });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setIsSubmitting(false);
    router.push('/scolaire');
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/scolaire">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ajouter un enregistrement scolaire</h1>
          <p className="text-muted-foreground">Remplissez les informations du joueur et ses notes.</p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          <CardContent className="pt-6 space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
               <div className="space-y-2">
                <Label htmlFor="name">Nom & Prénom</Label>
                <Input id="name" {...form.register('name')} placeholder="ex: Jean Dupont" />
                {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="birthDate">Date de Naissance</Label>
                <Input id="birthDate" type="date" {...form.register('birthDate')} />
                {form.formState.errors.birthDate && <p className="text-sm text-destructive">{form.formState.errors.birthDate.message}</p>}
              </div>
            </div>

            <div className="space-y-4 rounded-lg border bg-background p-4">
              <h3 className="font-semibold text-lg">Résultats Trimestriels</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="trimestre1">1er Trimestre</Label>
                  <Input id="trimestre1" type="number" step="0.01" {...form.register('trimestre1')} />
                  {form.formState.errors.trimestre1 && <p className="text-sm text-destructive">{form.formState.errors.trimestre1.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trimestre2">2ème Trimestre</Label>
                  <Input id="trimestre2" type="number" step="0.01" {...form.register('trimestre2')} />
                  {form.formState.errors.trimestre2 && <p className="text-sm text-destructive">{form.formState.errors.trimestre2.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trimestre3">3ème Trimestre</Label>
                  <Input id="trimestre3" type="number" step="0.01" {...form.register('trimestre3')} />
                   {form.formState.errors.trimestre3 && <p className="text-sm text-destructive">{form.formState.errors.trimestre3.message}</p>}
                </div>
              </div>
               <Button type="button" onClick={handleCalculate} disabled={isCalculating}>
                {isCalculating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Calculator className="mr-2 h-4 w-4" />}
                Calculer la progression
              </Button>
            </div>
            
            {results && (
              <div className="space-y-4 rounded-lg border bg-background p-4">
                <h3 className="font-semibold text-lg">Résultats du calcul</h3>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                  <ResultCard title="Moyenne T1-T2" value={results.averageT1T2} />
                  <ResultCard title="Moyenne T2-T3" value={results.averageT2T3} />
                  <ResultCard title="Moyenne Générale" value={results.generalAverage} />
                  <ResultCard title="Progression T1-T2" value="" unit="" progression={Number(results.progressionT1T2)} />
                  <ResultCard title="Progression T2-T3" value="" unit="" progression={Number(results.progressionT2T3)} />
                  <ResultCard title="Progression Globale" value="" unit="" progression={Number(results.generalProgression)} />
                </div>
              </div>
            )}

          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isSubmitting || !results}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Enregistrer le joueur
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
