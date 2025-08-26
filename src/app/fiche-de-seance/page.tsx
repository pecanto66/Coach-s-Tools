
'use client';
import { useState, useRef, ChangeEvent, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Download, Upload, Printer, RotateCw, Trash2, PlusCircle, ImagePlus, Edit, ImageOff, Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import React from 'react';
import Image from 'next/image';
import { useSeanceStore, SeancePart } from '@/store/seance-store';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const exerciseNumbers = Array.from({ length: 10 }, (_, i) => (i + 1).toString());

export default function FicheDeSeancePage() {
  const { toast } = useToast();
  const { 
    seanceParts, 
    updatePart, 
    addPart, 
    removePart,
    setSeanceParts,
    __hydrated 
  } = useSeanceStore();
  const [isClient, setIsClient] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileImportRef = useRef<HTMLInputElement>(null);
  const [activeSchemaUpload, setActiveSchemaUpload] = useState<number | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handlePartChange = (id: number, field: keyof Omit<SeancePart, 'id' | 'type'>, value: string) => {
    updatePart(id, { [field]: value });
  };
  
  const handleSchemaChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || activeSchemaUpload === null) return;
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onload = (event) => {
        const img = document.createElement('img');
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 800;
            const MAX_HEIGHT = 800;
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }
            } else {
                if (height > MAX_HEIGHT) {
                    width *= MAX_HEIGHT / height;
                    height = MAX_HEIGHT;
                }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);

            // Use webp for better compression if available, otherwise jpeg
            const dataUrl = canvas.toDataURL('image/webp', 0.8);
            
            try {
                if (activeSchemaUpload !== null) {
                    updatePart(activeSchemaUpload, { schema: dataUrl });
                    setActiveSchemaUpload(null);
                }
            } catch(error: any) {
                 if (error.name === 'QuotaExceededError') {
                    toast({
                        variant: 'destructive',
                        title: 'Erreur de stockage',
                        description: 'L\'image est trop grande même après compression. Veuillez choisir une image plus petite.',
                    });
                } else {
                     toast({
                        variant: 'destructive',
                        title: 'Erreur inconnue',
                        description: 'Une erreur est survenue lors de la sauvegarde de l\'image.',
                    });
                }
                setActiveSchemaUpload(null);
            }
        };
        if(event.target?.result) {
            img.src = event.target.result as string;
        }
    };
    reader.readAsDataURL(file);
    if(fileInputRef.current) fileInputRef.current.value = '';
  };
  
  const triggerSchemaUpload = (partId: number) => {
    setActiveSchemaUpload(partId);
    fileInputRef.current?.click();
  };

  const removeSchema = (partId: number) => {
    updatePart(partId, { schema: '' });
  };

  const handleRemovePart = (id: number) => {
    if (seanceParts.length > 1) {
      removePart(id);
    } else {
      toast({ variant: 'destructive', title: "Action impossible", description: "Vous ne pouvez pas supprimer la dernière partie de la séance." });
    }
  };

  const handleExport = () => {
    if (seanceParts.length === 1 && Object.values(seanceParts[0]).every(v => v === '' || v === undefined)) {
      toast({ variant: "destructive", title: "Aucune donnée", description: "La fiche de séance est vide." });
      return;
    }
    const dataStr = JSON.stringify(seanceParts, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fiche-seance.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exportation réussie", description: "La fiche de séance a été exportée." });
  };
  
  const handleImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target?.result;
            if (typeof text !== 'string') throw new Error("Format de fichier invalide.");
            const importedParts = JSON.parse(text);
            if (!Array.isArray(importedParts)) throw new Error("Le fichier JSON doit contenir un tableau.");
            setSeanceParts(importedParts);
            toast({ title: "Importation réussie", description: "La fiche de séance a été importée."});
        } catch (error) {
            toast({ variant: 'destructive', title: "Erreur d'importation", description: (error as Error).message });
        } finally {
            if(fileImportRef.current) fileImportRef.current.value = '';
        }
    };
    reader.readAsText(file);
  };
  
  const handleReset = () => {
    useSeanceStore.getState().reset();
    toast({ title: "Réinitialisation", description: "La fiche de séance a été réinitialisée." });
  };
  
  if (!isClient || !__hydrated) {
      return (
          <div className="flex justify-center items-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
      );
  }

  return (
    <div className="flex flex-col gap-8">
       <input
        type="file"
        ref={fileInputRef}
        onChange={handleSchemaChange}
        className="hidden"
        accept="image/*"
      />
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Fiche de Séance</h1>
        <p className="text-muted-foreground">Planifiez vos unités d'entraînement de football.</p>
      </div>

      <div className="flex flex-wrap gap-2 no-print">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive"><RotateCw className="mr-2 h-4 w-4" /> Réinitialiser</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                <AlertDialogDescription>
                    Cette action est irréversible et effacera toutes les données de la fiche de séance actuelle.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction onClick={handleReset}>Confirmer</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" /> Imprimer</Button>
        <Button onClick={handleExport} variant="outline"><Download className="mr-2 h-4 w-4" /> Exporter</Button>
        <input type="file" ref={fileImportRef} onChange={handleImport} accept=".json" className="hidden" />
        <Button onClick={() => fileImportRef.current?.click()} variant="outline"><Upload className="mr-2 h-4 w-4" /> Importer</Button>
      </div>

      <Card className="printable-card">
        <CardHeader>
          <CardTitle>Unité d'entraînement</CardTitle>
          <CardDescription>Détaillez chaque partie de votre séance.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[200px]">Parties de la séance</TableHead>
                  <TableHead className="w-[300px]">Objectifs</TableHead>
                  <TableHead className="w-[300px]">Contenu</TableHead>
                  <TableHead>Dosage</TableHead>
                  <TableHead>Schéma</TableHead>
                  <TableHead className="w-[300px]">Observations</TableHead>
                  <TableHead className="no-print">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {seanceParts.map((part, index) => {
                  const showHeader = index === 0 || seanceParts[index - 1].type !== part.type;
                  return (
                    <React.Fragment key={part.id}>
                      {showHeader && (
                        <TableRow className="bg-muted/50">
                          <TableCell colSpan={6} className="font-bold">
                            {part.type}
                          </TableCell>
                          <TableCell className="text-right no-print">
                            <Button size="sm" onClick={() => addPart(part.type)}>
                              <PlusCircle className="mr-2 h-4 w-4"/> Ajouter
                            </Button>
                          </TableCell>
                        </TableRow>
                      )}
                      <TableRow>
                        <TableCell className="font-medium align-top pt-4">
                            <div className="flex items-center gap-2">
                                <Label htmlFor={`exercise-${part.id}`}>Exercice</Label>
                                <Select value={part.exercise} onValueChange={(v) => handlePartChange(part.id, 'exercise', v)}>
                                  <SelectTrigger id={`exercise-${part.id}`} className="w-[80px]">
                                    <SelectValue/>
                                  </SelectTrigger>
                                  <SelectContent>
                                    {exerciseNumbers.map(num => <SelectItem key={num} value={num}>{num}</SelectItem>)}
                                  </SelectContent>
                                </Select>
                            </div>
                        </TableCell>
                        <TableCell><Textarea placeholder="Objectifs..." style={{height: '300px', width: '300px'}} defaultValue={part.objectifs} onChange={(e) => handlePartChange(part.id, 'objectifs', e.target.value)} /></TableCell>
                        <TableCell><Textarea placeholder="Contenu..." style={{height: '300px', width: '300px'}} defaultValue={part.contenu} onChange={(e) => handlePartChange(part.id, 'contenu', e.target.value)} /></TableCell>
                        <TableCell>
                           <Textarea placeholder="Dosage..." className="w-full" defaultValue={part.dosage} onChange={(e) => handlePartChange(part.id, 'dosage', e.target.value)} />
                        </TableCell>
                        <TableCell className="p-2 align-top" style={{width: '300px'}}>
                           <div className="w-full h-[300px] border rounded-md flex items-center justify-center bg-muted/30 p-2 relative">
                                {part.schema ? (
                                    <>
                                        <Image src={part.schema} alt="Schéma" layout="fill" objectFit="contain" />
                                        <div className="absolute top-1 right-1 flex gap-1 no-print">
                                            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => triggerSchemaUpload(part.id)}>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button variant="destructive" size="icon" className="h-7 w-7" onClick={() => removeSchema(part.id)}>
                                                <ImageOff className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </>
                                ) : (
                                    <Button variant="outline" size="sm" className="flex-col h-24" onClick={() => triggerSchemaUpload(part.id)}>
                                        <ImagePlus className="h-6 w-6 mb-2" />
                                        Ajouter Schéma
                                    </Button>
                                )}
                           </div>
                        </TableCell>
                        <TableCell><Textarea placeholder="Observations..." style={{height: '300px', width: '300px'}} defaultValue={part.observations} onChange={(e) => handlePartChange(part.id, 'observations', e.target.value)} /></TableCell>
                        <TableCell className="no-print align-middle">
                          <Button variant="ghost" size="icon" onClick={() => handleRemovePart(part.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    </React.Fragment>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
