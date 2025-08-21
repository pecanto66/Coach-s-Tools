'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { calculateStudentGrades, type CalculateStudentGradesOutput } from '@/ai/flows/calculate-grades';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Calculator, Loader2 } from 'lucide-react';
import Link from 'next/link';

const formSchema = z.object({
  name: z.string().min(1, "Le nom est requis."),
  birthDate: z.string().min(1, "La date de naissance est requise."),
  trimestre1: z.coerce.number().min(0).max(20, "La note doit être entre 0 et 20."),
  trimestre2: z.coerce.number().min(0).max(20, "La note doit être entre 0 et 20."),
  trimestre3: z.coerce.number().min(0).max(20, "La note doit être entre 0 et 20."),
});

type FormData = z.infer<typeof formSchema>;

export default function AddStudentPage() {
  const router = useRouter();
  const { toast } = useToast();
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
    if (form.getFieldState('trimestre1').invalid || form.getFieldState('trimestre2').invalid || form.getFieldState('trimestre3').invalid) {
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
        description: "Une erreur est survenue lors du calcul par l'IA.",
      });
    } finally {
      setIsCalculating(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    // Here you would typically save the data to a store (e.g., Zustand) or API
    console.log({ ...data, ...results });
    
    toast({
      title: 'Joueur ajouté',
      description: `Le joueur ${data.name} a été ajouté avec succès (simulation).`,
    });
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsSubmitting(false);
    router.push('/scolaire');
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/scolaire">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour à la liste
          </Link>
        </Button>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>Ajouter un nouvel enregistrement scolaire</CardTitle>
            <CardDescription>Remplissez les informations du joueur et ses notes trimestrielles.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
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

            <div className="space-y-4 rounded-lg border p-4">
              <h3 className="font-medium">Résultats Trimestriels</h3>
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
              <div className="space-y-4 rounded-lg border bg-muted/50 p-4">
                <h3 className="font-medium">Résultats du calcul</h3>
                <div className="grid md:grid-cols-3 gap-4">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Moyenne</p>
                        <p className="text-2xl font-bold">{results.average}</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Progression (T1-T2)</p>
                        <p className="text-2xl font-bold">{results.progression}%</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Évolution (T1-T3)</p>
                        <p className="text-2xl font-bold">{results.evolution}%</p>
                    </div>
                </div>
              </div>
            )}

          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isSubmitting || !results}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enregistrer le joueur
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
