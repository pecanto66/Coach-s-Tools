
'use client';

import React, { useState, useEffect, ChangeEvent, useRef } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Download, Upload, Save, UserPlus, Trash2, Edit, Loader2, User, RotateCw, Printer, Search, PlusCircle, ImagePlus, ImageOff, XCircle, Library } from "lucide-react";
import Image from "next/image";
import { useToast } from '@/hooks/use-toast';
import { useExerciseStore, Exercise } from '@/store/exercice-store';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

const exerciseSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Le nom de l'exercice est requis."),
  category: z.string().optional(),
  description: z.string().optional(),
  objectives: z.array(z.object({ value: z.string() })).optional(),
  schema: z.string().optional(),
});

type ExerciseFormData = z.infer<typeof exerciseSchema>;

export default function ExercicePage() {
  const { toast } = useToast();
  const { exercises, addExercise, updateExercise, removeExercise, setExercises, __hydrated } = useExerciseStore();
  
  const [isClient, setIsClient] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [exerciseToDelete, setExerciseToDelete] = useState<Exercise | null>(null);
  const fileImportRef = useRef<HTMLInputElement>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const form = useForm<ExerciseFormData>({
    resolver: zodResolver(exerciseSchema),
    defaultValues: {
      name: '',
      category: '',
      description: '',
      objectives: [{ value: '' }],
      schema: ''
    }
  });

  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "objectives"
  });
  
  const filteredExercises = exercises.filter(exercise =>
    exercise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    exercise.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openEditModal = (exercise: Exercise) => {
    setEditingExercise(exercise);
    form.reset({
      ...exercise,
      objectives: exercise.objectives?.length ? exercise.objectives.map(o => ({ value: o })) : [{ value: '' }]
    });
    setIsModalOpen(true);
  };
  
  const openNewModal = () => {
    setEditingExercise(null);
    form.reset({
      name: '',
      category: '',
      description: '',
      objectives: [{ value: '' }],
      schema: ''
    });
    setIsModalOpen(true);
  };

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        form.setValue('schema', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (data: ExerciseFormData) => {
    setIsSubmitting(true);
    const formattedData = {
        ...data,
        id: editingExercise?.id || Date.now().toString(),
        objectives: data.objectives?.map(o => o.value).filter(o => o.trim() !== ''),
    };

    if (editingExercise) {
        updateExercise(editingExercise.id, formattedData);
        toast({ title: 'Exercice mis à jour', description: `L'exercice "${data.name}" a été modifié.` });
    } else {
        addExercise(formattedData);
        toast({ title: 'Exercice ajouté', description: `L'exercice "${data.name}" a été ajouté à votre bibliothèque.` });
    }
    
    setIsSubmitting(false);
    setIsModalOpen(false);
  };
  
  const confirmDelete = (exercise: Exercise) => {
    setExerciseToDelete(exercise);
  };

  const executeDelete = () => {
    if (exerciseToDelete) {
      removeExercise(exerciseToDelete.id);
      toast({ title: 'Exercice supprimé', description: `L'exercice "${exerciseToDelete.name}" a été supprimé.` });
      setExerciseToDelete(null);
    }
  };

  const handleExport = () => {
    if (exercises.length === 0) {
        toast({ variant: 'destructive', title: "Aucune donnée", description: "Votre bibliothèque d'exercices est vide." });
        return;
    }
    const dataStr = JSON.stringify(exercises, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bibliotheque_exercices.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exportation réussie", description: "Votre bibliothèque d'exercices a été exportée." });
  };
  
  const handleImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target?.result;
            if (typeof text !== 'string') throw new Error("Format de fichier invalide.");
            
            const importedExercises = JSON.parse(text);
            if (!Array.isArray(importedExercises)) throw new Error("Le fichier JSON doit contenir un tableau.");

            setExercises(importedExercises);
            toast({ title: "Importation réussie", description: `${importedExercises.length} exercices importés.`});
        } catch (error) {
            toast({ variant: 'destructive', title: "Erreur d'importation", description: (error as Error).message });
        } finally {
            if(fileImportRef.current) fileImportRef.current.value = '';
        }
    };
    reader.readAsText(file);
  };

  if (!isClient || !__hydrated) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const watchedSchema = form.watch('schema');

  return (
    <>
      <AlertDialog open={!!exerciseToDelete} onOpenChange={(open) => !open && setExerciseToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible et supprimera l'exercice "{exerciseToDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={executeDelete} className="bg-destructive hover:bg-destructive/90">
                Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bibliothèque d'Exercices</h1>
          <p className="text-muted-foreground">Créez, organisez et partagez vos exercices d'entraînement personnalisés.</p>
        </div>

        <Card>
            <CardHeader>
              <CardTitle>Gestion de la Bibliothèque</CardTitle>
              <CardDescription>Actions rapides pour gérer vos exercices.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2 items-center">
                <div className="relative flex-grow sm:flex-grow-0 sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                    placeholder="Chercher par nom..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    />
                </div>
                <Button onClick={openNewModal}><PlusCircle className="mr-2 h-4 w-4" />Nouvel Exercice</Button>
                <Button onClick={handleExport} variant="outline"><Download className="mr-2 h-4 w-4" /> Exporter</Button>
                <input type="file" ref={fileImportRef} onChange={handleImport} accept=".json" className="hidden" />
                <Button onClick={() => fileImportRef.current?.click()} variant="outline"><Upload className="mr-2 h-4 w-4" /> Importer</Button>
                <Button onClick={() => window.print()} variant="outline"><Printer className="mr-2 h-4 w-4" />Imprimer</Button>
            </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredExercises.length > 0 ? filteredExercises.map(exercise => (
            <Card key={exercise.id} className="flex flex-col group/item">
              <CardContent className="pt-6 pb-2">
                 <div className="w-full h-40 border rounded-md flex items-center justify-center bg-muted/30 p-2 relative">
                    {exercise.schema ? (
                        <Image src={exercise.schema} alt={`Schéma pour ${exercise.name}`} layout="fill" objectFit="contain" />
                    ) : (
                        <Library className="w-16 h-16 text-muted-foreground" />
                    )}
                 </div>
              </CardContent>
              <CardHeader className="pt-2 pb-4">
                  <CardTitle>{exercise.name}</CardTitle>
                  <CardDescription>{exercise.category || 'Non catégorisé'}</CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => openEditModal(exercise)}><Edit className="mr-2 h-4 w-4"/>Modifier</Button>
                <Button variant="destructive" size="sm" onClick={() => confirmDelete(exercise)}><Trash2 className="mr-2 h-4 w-4"/>Supprimer</Button>
              </CardFooter>
            </Card>
          )) : (
            <div className="md:col-span-2 lg:col-span-3 xl:col-span-4 h-40 text-center flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                <p className="font-semibold">{searchTerm ? "Aucun exercice ne correspond à votre recherche." : "Aucun exercice dans votre bibliothèque."}</p>
                <p className="text-sm">Cliquez sur "Nouvel Exercice" pour en créer un.</p>
            </div>
          )}
        </div>
      </div>
      
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editingExercise ? "Modifier l'Exercice" : "Créer un Nouvel Exercice"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <ScrollArea className="h-[70vh] pr-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-6">
                      <div className="space-y-2">
                          <Label htmlFor="name">Nom de l'exercice</Label>
                          <Input id="name" {...form.register('name')} />
                          {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
                      </div>
                      <div className="space-y-2">
                          <Label htmlFor="category">Catégorie</Label>
                          <Input id="category" {...form.register('category')} placeholder="ex: Passes, Tirs, Vitesse..." />
                      </div>
                      <div className="space-y-2">
                          <Label>Objectifs</Label>
                          {fields.map((field, index) => (
                              <div key={field.id} className="flex items-center gap-2">
                                  <Input
                                      {...form.register(`objectives.${index}.value`)}
                                      placeholder={`Objectif ${index + 1}`}
                                  />
                                  <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} disabled={fields.length <= 1}>
                                      <XCircle className="h-4 w-4 text-destructive" />
                                  </Button>
                              </div>
                          ))}
                           <Button type="button" size="sm" variant="outline" onClick={() => append({ value: '' })}>
                              <PlusCircle className="mr-2 h-4 w-4" /> Ajouter un objectif
                          </Button>
                      </div>
                       <div className="space-y-2">
                          <Label htmlFor="description">Description / Consignes</Label>
                          <Textarea id="description" {...form.register('description')} rows={8}/>
                      </div>
                  </div>
                  <div className="space-y-4">
                      <Label>Schéma de l'exercice</Label>
                      <div className="w-full h-64 border rounded-md flex items-center justify-center bg-muted/30 p-2 relative">
                          {watchedSchema ? (
                              <>
                                  <Image src={watchedSchema} alt="Schéma" layout="fill" objectFit="contain" />
                                  <div className="absolute top-1 right-1 flex gap-1 no-print">
                                      <Button variant="destructive" size="icon" className="h-7 w-7" type="button" onClick={() => form.setValue('schema', '')}>
                                          <ImageOff className="h-4 w-4" />
                                      </Button>
                                  </div>
                              </>
                          ) : (
                              <div className="text-center text-muted-foreground">
                                  <Library className="w-16 h-16 mx-auto mb-2" />
                                  Aucun schéma.
                              </div>
                          )}
                     </div>
                     <Input id="schema-upload" type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                     <Button type="button" variant="outline" className="w-full" onClick={() => document.getElementById('schema-upload')?.click()}>
                          <ImagePlus className="mr-2 h-4 w-4" />
                          {watchedSchema ? "Modifier le schéma" : "Ajouter un schéma"}
                      </Button>
                  </div>
              </div>
              </ScrollArea>
              <DialogFooter>
                  <DialogClose asChild>
                      <Button type="button" variant="outline">Annuler</Button>
                  </DialogClose>
                  <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                      {editingExercise ? 'Sauvegarder' : 'Créer l\'exercice'}
                  </Button>
              </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

    