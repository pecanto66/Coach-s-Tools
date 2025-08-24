
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { calculateStudentGrades, type CalculateStudentGradesOutput } from '@/ai/flows/calculate-grades';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Calculator, Loader2, Save } from 'lucide-react';
import Link from 'next/link';
import { useStudentStore } from '@/store/scolaire-store';

const formSchema = z.object({
  name: z.string().min(1, "Le nom est requis."),
  birthDate: z.string().min(1, "La date de naissance est requise."),
  trimestre1: z.coerce.number().min(0, "La note doit être >= 0").max(20, "La note doit être <= 20."),
  trimestre2: z.coerce.number().min(0, "La note doit être >= 0").max(20, "La note doit être <= 20."),
  trimestre3: z.coerce.number().min(0, "La note doit être >= 0").max(20, "La note doit être <= 20."),
});

type FormData = z.infer<typeof formSchema>;

export default function EditStudentPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  
  const { getStudentById, updateStudent, __hydrated } = useStudentStore();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [results, setResults] = useState<CalculateStudentGradesOutput | null>(null);
  const [student, setStudent] = useState(getStudentById(id));

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    if (__hydrated) {
        const currentStudent = getStudentById(id);
        if (currentStudent) {
            setStudent(currentStudent);
            form.reset({
                name: currentStudent.name,
                birthDate: currentStudent.birthDate,
                trimestre1: currentStudent.trimestre1,
                trimestre2: currentStudent.trimestre2,
                trimestre3: currentStudent.trimestre3,
            });
            setResults({
                averageT1T2: currentStudent.averageT1T2,
                averageT2T3: currentStudent.averageT2T3,
                generalAverage: currentStudent.generalAverage,
                progressionT1T2: currentStudent.progressionT1T2,
                progressionT2T3: currentStudent.progressionT2T3,
                generalProgression: currentStudent.generalProgression,
            });
        } else {
            toast({
                variant: 'destructive',
                title: 'Erreur',
                description: 'Joueur non trouvé.',
            });
            router.replace('/scolaire');
        }
    }
  }, [id, __hydrated, getStudentById, form, router, toast]);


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
            description: "Veuillez d'abord calculer la nouvelle progression avant d'enregistrer.",
        });
        return;
    }

    setIsSubmitting(true);
    
    updateStudent(id, {
      id,
      ...data,
      ...results,
    });
    
    toast({
      title: 'Joueur mis à jour',
      description: `Les informations de ${data.name} ont été mises à jour avec succès.`,
    });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setIsSubmitting(false);
    router.push('/scolaire');
  };
  
  if (!__hydrated || !student) {
    return <p>Chargement...</p>;
  }

  return (
    <div className="max-w-4xl mx-auto">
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
            <CardTitle>Modifier l'enregistrement de {student.name}</CardTitle>
            <CardDescription>Mettez à jour les informations et les notes trimestrielles.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
               <div className="space-y-2">
                <Label htmlFor="name">Nom & Prénom</Label>
                <Input id="name" {...form.register('name')} />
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
                Recalculer la progression
              </Button>
            </div>
            
            {results && (
              <div className="space-y-6 rounded-lg border bg-muted/50 p-4">
                <h3 className="font-medium">Nouveaux résultats calculés</h3>
                <div className="grid md:grid-cols-3 gap-x-6 gap-y-4">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Moyenne T1-T2</p>
                        <p className="text-2xl font-bold">{results.averageT1T2}</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Moyenne T2-T3</p>
                        <p className="text-2xl font-bold">{results.averageT2T3}</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Moyenne Générale</p>
                        <p className="text-2xl font-bold">{results.generalAverage}</p>
                    </div>
                     <div>
                        <p className="text-sm font-medium text-muted-foreground">Progression T1-T2</p>
                        <p className="text-2xl font-bold">{results.progressionT1T2}%</p>
                    </div>
                     <div>
                        <p className="text-sm font-medium text-muted-foreground">Progression T2-T3</p>
                        <p className="text-2xl font-bold">{results.progressionT2T3}%</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Progression Globale</p>
                        <p className="text-2xl font-bold">{results.generalProgression}%</p>
                    </div>
                </div>
              </div>
            )}

          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isSubmitting || !results}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Sauvegarder les modifications
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
