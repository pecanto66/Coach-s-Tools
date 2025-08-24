
'use client';

import { useState, useEffect, useCallback, ChangeEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Save, TrendingDown, TrendingUp, User, BarChart } from 'lucide-react';
import Link from 'next/link';
import { useStudentStore } from '@/store/scolaire-store';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

const formSchema = z.object({
  name: z.string().min(1, "Le nom est requis."),
  birthDate: z.string().min(1, "La date de naissance est requise."),
  photo: z.string().optional(),
  trimestre1: z.coerce.number().min(0, "Note >= 0").max(20, "Note <= 20").optional().or(z.literal('')),
  trimestre2: z.coerce.number().min(0, "Note >= 0").max(20, "Note <= 20").optional().or(z.literal('')),
  trimestre3: z.coerce.number().min(0, "Note >= 0").max(20, "Note <= 20").optional().or(z.literal('')),
});

type FormData = z.infer<typeof formSchema>;
type Results = {
    averageT1T2: string;
    averageT2T3: string;
    generalAverage: string;
    progressionT1T2: string;
    progressionT2T3: string;
    generalProgression: string;
}

const ResultCard = ({ title, value, unit, progression }: { title: string; value: string; unit?: string, progression?: number | null }) => {
  const isProgression = typeof progression === 'number' && !isNaN(progression);
  const isPositive = isProgression && progression > 0;
  const isNegative = isProgression && progression < 0;

  return (
    <div className="flex flex-col gap-1 rounded-lg border bg-card p-4 min-h-[90px] justify-center">
        <p className="text-sm text-muted-foreground">{title}</p>
        <div className="flex items-baseline gap-2">
          <p className="text-2xl font-bold">{value || "..."}{unit}</p>
          {isProgression && (
              <div className={cn("flex items-center gap-1 text-sm font-semibold", isPositive && "text-emerald-600", isNegative && "text-red-600")}>
                  {isPositive && <TrendingUp className="h-4 w-4" />}
                  {isNegative && <TrendingDown className="h-4 w-4" />}
                  <span>{progression.toFixed(2)}%</span>
              </div>
          )}
        </div>
    </div>
  )
};

export default function EditStudentPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  
  const { getStudentById, updateStudent, __hydrated } = useStudentStore();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [results, setResults] = useState<Results | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });
  
  const student = getStudentById(id);
  const watchedGrades = useWatch({
    control: form.control,
    name: ["trimestre1", "trimestre2", "trimestre3"],
  });

  const chartData = watchedGrades
  .map((grade, index) => ({
    name: `T${index + 1}`,
    grade: grade !== '' && !isNaN(Number(grade)) ? Number(grade) : 0,
  }))
  .filter(item => item.grade > 0);

  const chartConfig: ChartConfig = {
    grade: {
      label: 'Note',
      color: 'hsl(var(--primary))',
    },
  };

  useEffect(() => {
    if (__hydrated) {
        if (student) {
            form.reset({
                name: student.name,
                birthDate: student.birthDate,
                photo: student.photo,
                trimestre1: student.trimestre1 || '',
                trimestre2: student.trimestre2 || '',
                trimestre3: student.trimestre3 || '',
            });
            if(student.photo) setPhotoPreview(student.photo);
        } else {
            toast({
                variant: 'destructive',
                title: 'Erreur',
                description: 'Joueur non trouvé.',
            });
            router.replace('/scolaire');
        }
    }
  }, [id, __hydrated, getStudentById, form, router, toast, student]);
  
  const handleCalculations = useCallback(() => {
    const [t1, t2, t3] = watchedGrades.map(g => (g !== '' && g !== undefined ? Number(g) : undefined));

    const newResults: Results = {
      averageT1T2: '...',
      averageT2T3: '...',
      generalAverage: '...',
      progressionT1T2: '...',
      progressionT2T3: '...',
      generalProgression: '...',
    };

    const safeCalc = (numerator?: number, denominator?: number): string => {
      if (denominator === undefined || numerator === undefined || isNaN(denominator) || isNaN(numerator) || denominator === 0) return '...';
      return (((numerator - denominator) / denominator) * 100).toFixed(2);
    };

    if (t1 !== undefined && t2 !== undefined) {
      newResults.averageT1T2 = ((t1 + t2) / 2).toFixed(2);
      newResults.progressionT1T2 = safeCalc(t2, t1);
    }
    
    if (t2 !== undefined && t3 !== undefined) {
        newResults.averageT2T3 = ((t2 + t3) / 2).toFixed(2);
        newResults.progressionT2T3 = safeCalc(t3, t2);
    }
    
    if (t1 !== undefined && t2 !== undefined && t3 !== undefined) {
        newResults.generalAverage = ((t1 + t2 + t3) / 3).toFixed(2);
        newResults.generalProgression = safeCalc(t3, t1);
    }

    setResults(newResults);
  }, [watchedGrades]);

  useEffect(() => {
    handleCalculations();
  }, [watchedGrades, handleCalculations]);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setPhotoPreview(dataUrl);
        form.setValue('photo', dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    
    updateStudent(id, {
      name: data.name,
      birthDate: data.birthDate,
      photo: data.photo,
      trimestre1: data.trimestre1 !== '' ? Number(data.trimestre1) : 0,
      trimestre2: data.trimestre2 !== '' ? Number(data.trimestre2) : 0,
      trimestre3: data.trimestre3 !== '' ? Number(data.trimestre3) : 0,
      ...(results || {
        averageT1T2: '', averageT2T3: '', generalAverage: '',
        progressionT1T2: '', progressionT2T3: '', generalProgression: ''
      }),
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
    return (
      <div className="flex justify-center items-center h-full">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/scolaire">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
           <h1 className="text-2xl font-bold tracking-tight">Modifier l'enregistrement</h1>
          <p className="text-muted-foreground">Mise à jour de la fiche de {student.name}.</p>
        </div>
      </div>
      
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card>
          <CardContent className="pt-6 space-y-6">
            <div className="grid md:grid-cols-3 gap-6 items-start">
               <div className="md:col-span-1 flex flex-col items-center gap-4">
                  <div className="w-32 h-32 rounded-full overflow-hidden relative border-4 border-muted flex items-center justify-center bg-background">
                    {photoPreview ? (
                      <Image src={photoPreview} alt="Aperçu" layout="fill" objectFit="cover" />
                    ) : (
                      <User className="w-16 h-16 text-muted-foreground" />
                    )}
                  </div>
                  <Input id="photo-upload" type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                  <Button type="button" variant="outline" onClick={() => document.getElementById('photo-upload')?.click()}>
                    Modifier la photo
                  </Button>
                  {form.formState.errors.photo && <p className="text-sm text-destructive">{form.formState.errors.photo.message}</p>}
               </div>
               <div className="md:col-span-2 grid grid-cols-2 gap-6">
                 <div className="space-y-2 col-span-2 sm:col-span-1">
                  <Label htmlFor="name">Nom & Prénom</Label>
                  <Input id="name" {...form.register('name')} />
                  {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
                </div>
                <div className="space-y-2 col-span-2 sm:col-span-1">
                  <Label htmlFor="birthDate">Date de Naissance</Label>
                  <Input id="birthDate" type="date" {...form.register('birthDate')} />
                  {form.formState.errors.birthDate && <p className="text-sm text-destructive">{form.formState.errors.birthDate.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trimestre1">Résultat 1er Trimestre</Label>
                  <Input id="trimestre1" type="number" step="0.01" {...form.register('trimestre1')} />
                  {form.formState.errors.trimestre1 && <p className="text-sm text-destructive">{form.formState.errors.trimestre1.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trimestre2">Résultat 2ème Trimestre</Label>
                  <Input id="trimestre2" type="number" step="0.01" {...form.register('trimestre2')} />
                  {form.formState.errors.trimestre2 && <p className="text-sm text-destructive">{form.formState.errors.trimestre2.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trimestre3">Résultat 3ème Trimestre</Label>
                  <Input id="trimestre3" type="number" step="0.01" {...form.register('trimestre3')} />
                   {form.formState.errors.trimestre3 && <p className="text-sm text-destructive">{form.formState.errors.trimestre3.message}</p>}
                </div>
               </div>
            </div>
            
             <div className="space-y-4 rounded-lg border bg-background p-4">
              <h3 className="font-semibold text-lg flex items-center gap-2"><BarChart className="h-5 w-5" /> Analyses automatiques</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <ResultCard title="Moyenne T1-T2" value={results?.averageT1T2 ?? ''} />
                <ResultCard title="Moyenne T2-T3" value={results?.averageT2T3 ?? ''} />
                <ResultCard title="Moyenne Générale" value={results?.generalAverage ?? ''} />
                <ResultCard title="Progression T1-T2" value="" unit="" progression={results && results.progressionT1T2 !== '...' ? Number(results.progressionT1T2) : null} />
                <ResultCard title="Progression T2-T3" value="" unit="" progression={results && results.progressionT2T3 !== '...' ? Number(results.progressionT2T3) : null} />
                <ResultCard title="Progression Globale" value="" unit="" progression={results && results.generalProgression !== '...' ? Number(results.generalProgression) : null} />
              </div>
                {chartData.length > 0 && (
                 <div className="pt-4">
                    <h4 className="font-semibold text-md mb-2">Graphique des notes</h4>
                     <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                        <RechartsBarChart data={chartData} accessibilityLayer>
                            <XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} />
                            <YAxis domain={[0, 20]} tickLine={false} tickMargin={10} axisLine={false} />
                            <ChartTooltip content={<ChartTooltipContent />} />
                            <Bar dataKey="grade" fill="var(--color-grade)" radius={4} />
                        </RechartsBarChart>
                    </ChartContainer>
                 </div>
                )}
            </div>

          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Sauvegarder les modifications
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

    