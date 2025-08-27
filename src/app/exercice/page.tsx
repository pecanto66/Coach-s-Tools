
'use client';

import React, { useState, useEffect, ChangeEvent, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Download, Upload, Save, Trash2, Edit, Loader2, CalendarIcon, ImagePlus, ImageOff } from "lucide-react";
import Image from "next/image";
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useExerciseSheetStore, ExerciseSheetData } from '@/store/exercice-store';


const exerciseSheetSchema = z.object({
    id: z.string().optional(),
    exerciseNumber: z.string().optional(),
    exerciseType: z.string().optional(),
    date: z.date().optional(),
    club: z.string().optional(),
    category: z.string().optional(),
    lieu: z.string().optional(),
    creneau: z.string().optional(),
    duree: z.string().optional(),
    effectif: z.string().optional(),
    materiel: z.string().optional(),
    themes: z.string().optional(),
    objectifs: z.string().optional(),
    partieSeance: z.string().optional(),
    charge: z.string().optional(),
    contenu: z.string().optional(),
    schema: z.string().optional(),
    dosage: z.string().optional(),
    observations: z.string().optional(),
});

type FormData = z.infer<typeof exerciseSheetSchema>;

export default function FicheExercicePage() {
    const { toast } = useToast();
    const { sheetData, setSheetData, __hydrated } = useExerciseSheetStore();

    const [isClient, setIsClient] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const form = useForm<FormData>({
        resolver: zodResolver(exerciseSheetSchema),
        defaultValues: sheetData
    });
    
    useEffect(() => {
        if (__hydrated) {
            // Ensure date is a Date object if it exists
            const initialData = {
                ...sheetData,
                date: sheetData.date ? new Date(sheetData.date) : undefined
            };
            form.reset(initialData);
        }
    }, [__hydrated, sheetData, form]);

    const watchedSchema = form.watch('schema');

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
    
    const onSubmit = (data: FormData) => {
        setIsSubmitting(true);
        setSheetData(data);
        toast({ title: "Fiche sauvegardée", description: "Vos modifications ont été enregistrées localement." });
        setIsSubmitting(false);
    };

    if (!isClient || !__hydrated) {
        return (
            <div className="flex justify-center items-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }
    
    const exerciseNumbers = Array.from({ length: 100 }, (_, i) => (i + 1).toString());
    const exerciseTypes = ["Physique", "Technique", "Tactique", "Intégrale"];
    const categories = ["U7", "U9", "U11", "U13", "U15", "U17", "U19"];
    const partieSeanceOptions = ["Préparatoire", "Principale", "Finale"];
    const chargeOptions = ["Petite", "Moyenne", "Grande"];

    return (
        <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-6">
                <Card>
                    <CardHeader className="text-center relative py-4">
                        <CardTitle className="text-2xl font-bold uppercase tracking-wider">Fiche d'Exercice</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-4">
                        {/* Row 0 : Header controls moved here */}
                        <div className="flex justify-between items-center gap-4">
                           <div className="flex-1">
                             <Controller
                                control={form.control}
                                name="date"
                                render={({ field }) => (
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant={"outline"}
                                                className={cn(
                                                    "w-[240px] justify-start text-left font-normal",
                                                    !field.value && "text-muted-foreground"
                                                )}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {field.value ? format(field.value, "PPP", { locale: fr }) : <span>Choisir une date</span>}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={field.value}
                                                onSelect={field.onChange}
                                                initialFocus
                                                locale={fr}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                )}
                            />
                           </div>
                           <div className="flex items-center gap-4">
                               <div className="flex items-center gap-2">
                                  <Label htmlFor="exerciseNumber">N° Exercice</Label>
                                   <Controller
                                      name="exerciseNumber"
                                      control={form.control}
                                      render={({ field }) => (
                                          <Select onValueChange={field.onChange} value={field.value}>
                                              <SelectTrigger id="exerciseNumber" className="w-[100px]">
                                                  <SelectValue placeholder="#" />
                                              </SelectTrigger>
                                              <SelectContent>
                                                  {exerciseNumbers.map(num => <SelectItem key={num} value={num}>{num}</SelectItem>)}
                                              </SelectContent>
                                          </Select>
                                      )}
                                  />
                              </div>
                              <div className="flex items-center gap-2">
                                  <Label htmlFor="exerciseType">Exercice</Label>
                                   <Controller
                                      name="exerciseType"
                                      control={form.control}
                                      render={({ field }) => (
                                          <Select onValueChange={field.onChange} value={field.value}>
                                              <SelectTrigger id="exerciseType" className="w-[150px]">
                                                  <SelectValue placeholder="Type..." />
                                              </SelectTrigger>
                                              <SelectContent>
                                                  {exerciseTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                                              </SelectContent>
                                          </Select>
                                      )}
                                  />
                              </div>
                           </div>
                        </div>

                        {/* Row 1 */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="flex items-center gap-2">
                                <Label htmlFor="club" className="whitespace-nowrap">CLUB</Label>
                                <Input id="club" {...form.register('club')} />
                            </div>
                             <div className="flex items-center gap-2">
                                <Label htmlFor="category" className="whitespace-nowrap">CATEGORIE</Label>
                                <Controller
                                    name="category"
                                    control={form.control}
                                    render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger id="category">
                                                <SelectValue placeholder="Choisir..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {categories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <Label htmlFor="lieu" className="whitespace-nowrap">Lieu</Label>
                                <Input id="lieu" {...form.register('lieu')} />
                            </div>
                            <div className="flex items-center gap-2">
                                <Label htmlFor="creneau" className="whitespace-nowrap">Créneau</Label>
                                <Input id="creneau" {...form.register('creneau')} />
                            </div>
                        </div>

                        {/* Row 2 & 3 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <div className="flex items-center gap-2">
                                <Label htmlFor="duree" className="whitespace-nowrap">Durée</Label>
                                <Input id="duree" {...form.register('duree')} />
                                <Label htmlFor="effectif" className="whitespace-nowrap">Effectif</Label>
                                <Input id="effectif" type="number" {...form.register('effectif')} />
                            </div>
                           <div className="flex items-center gap-2">
                                <Label htmlFor="materiel" className="whitespace-nowrap">Matériel utilisé</Label>
                                <Input id="materiel" {...form.register('materiel')} />
                            </div>
                        </div>

                        {/* Row 4 & 5 */}
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <Label htmlFor="themes">Thèmes</Label>
                                <Input id="themes" {...form.register('themes')} />
                            </div>
                             <div className="flex items-center gap-2">
                                <Label htmlFor="objectifs">Objectifs</Label>
                                <Input id="objectifs" {...form.register('objectifs')} />
                            </div>
                        </div>
                        
                        {/* Row 6 */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                             <div className="flex items-center gap-2">
                                <Label htmlFor="partieSeance">Partie de la séance</Label>
                                 <Controller
                                    name="partieSeance"
                                    control={form.control}
                                    render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger id="partieSeance">
                                                <SelectValue placeholder="Choisir..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {partieSeanceOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                             <div className="flex items-center gap-2">
                                <Label htmlFor="charge">Charge</Label>
                                <Controller
                                    name="charge"
                                    control={form.control}
                                    render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger id="charge">
                                                <SelectValue placeholder="Choisir..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {chargeOptions.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                        </div>
                        
                        {/* Row 7 & 8 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                           <div className="space-y-2 lg:col-span-1">
                                <Label htmlFor="contenu">Contenu</Label>
                                <Textarea id="contenu" {...form.register('contenu')} rows={12} className="h-full" />
                            </div>
                            <div className="space-y-2 lg:col-span-1">
                                <Label>Schéma</Label>
                                <Card className="h-full">
                                    <CardContent className="p-2 h-full">
                                        <div className="w-full h-full border rounded-md flex items-center justify-center bg-muted/30 p-2 relative">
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
                                                <div className="text-center text-muted-foreground p-4">
                                                    <Button type="button" variant="ghost" className="w-full h-full flex-col" onClick={() => fileInputRef.current?.click()}>
                                                        <ImagePlus className="w-12 h-12 mx-auto mb-2" />
                                                        Ajouter un schéma
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                                <Input id="schema-upload" type="file" accept="image/*" ref={fileInputRef} onChange={handlePhotoChange} className="hidden" />
                            </div>
                            <div className="space-y-2 lg:col-span-1">
                                <Label htmlFor="dosage">Dosage</Label>
                                <Textarea id="dosage" {...form.register('dosage')} rows={12} className="h-full" />
                            </div>
                            <div className="space-y-2 lg:col-span-1">
                                <Label htmlFor="observations">Observation</Label>
                                <Textarea id="observations" {...form.register('observations')} rows={12} className="h-full" />
                            </div>
                        </div>

                    </CardContent>
                     <CardFooter className="flex justify-end">
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                            Sauvegarder la Fiche
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </form>
    );
}
