
'use client';

import React, { useState, useRef, ChangeEvent } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PlusCircle, MoreHorizontal, Pencil, Trash2, Loader2, TrendingUp, TrendingDown, Download, Upload, Printer } from "lucide-react";
import Link from "next/link";
import { useStudentStore, type Student } from '@/store/scolaire-store';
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
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

const ProgressionBadge = ({ value }: { value: string }) => {
    const numValue = Number(value);
    if (isNaN(numValue) || value === '...') return null;

    const isPositive = numValue > 0;
    const isNegative = numValue < 0;

    return (
        <Badge variant="outline" className={cn(
            "font-semibold whitespace-nowrap",
            isPositive && "border-emerald-500 text-emerald-600",
            isNegative && "border-red-500 text-red-600",
        )}>
            <div className="flex items-center gap-1">
                {isPositive && <TrendingUp className="h-3.5 w-3.5" />}
                {isNegative && <TrendingDown className="h-3.5 w-3.5" />}
                <span>{numValue.toFixed(2)}%</span>
            </div>
        </Badge>
    )
}

export default function ScolairePage() {
  const { toast } = useToast();
  const { students, removeStudent, setStudents, __hydrated } = useStudentStore();
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDelete = () => {
    if (studentToDelete) {
      removeStudent(studentToDelete.id);
      toast({
        title: "Joueur supprimé",
        description: `L'enregistrement de ${studentToDelete.name} a été supprimé.`,
      });
      setStudentToDelete(null);
    }
  };

  const handleExport = () => {
    if (students.length === 0) {
        toast({ variant: 'destructive', title: "Aucune donnée", description: "Il n'y a aucun joueur à exporter." });
        return;
    }
    const dataStr = JSON.stringify(students, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'suivi-scolaire.json';
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exportation réussie", description: "Les données des joueurs ont été exportées." });
  };
  
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target?.result;
            if (typeof text !== 'string') throw new Error("Format de fichier invalide.");
            
            const importedStudents = JSON.parse(text);
            
            // Basic validation
            if (!Array.isArray(importedStudents)) throw new Error("Le fichier JSON doit contenir un tableau.");

            setStudents(importedStudents);
            toast({ title: "Importation réussie", description: `${importedStudents.length} joueurs ont été importés.`});

        } catch (error) {
            toast({ variant: 'destructive', title: "Erreur d'importation", description: (error as Error).message });
        } finally {
            if(event.target) event.target.value = '';
        }
    };
    reader.readAsText(file);
  };
  
  const handlePrint = () => {
    window.print();
  };


  if (!__hydrated) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <>
      <AlertDialog open={!!studentToDelete} onOpenChange={(open) => !open && setStudentToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr de vouloir supprimer cet enregistrement ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. L'enregistrement scolaire de {studentToDelete?.name} sera définitivement supprimé.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Suivi Scolaire</h1>
          <p className="text-muted-foreground">Gérez les résultats scolaires de vos joueurs et suivez leur progression.</p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/scolaire/ajouter">
                <PlusCircle className="mr-2 h-4 w-4" />
                Ajouter un joueur
              </Link>
            </Button>
             <input type="file" ref={fileInputRef} onChange={handleImport} accept=".json" className="hidden" />
            <Button variant="outline" onClick={handleImportClick}><Upload className="mr-2 h-4 w-4" /> Importer</Button>
            <Button variant="outline" onClick={handleExport}><Download className="mr-2 h-4 w-4" /> Exporter</Button>
            <Button variant="outline" onClick={handlePrint}><Printer className="mr-2 h-4 w-4" /> Imprimer</Button>
          </div>

          <Card className="printable-card">
            <CardHeader>
              <CardTitle>Liste des Joueurs</CardTitle>
              <CardDescription>
                Voici la liste des joueurs et leurs résultats scolaires. Vous pouvez ajouter, modifier ou supprimer des entrées.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom & Prénom</TableHead>
                      <TableHead>Date de Naissance</TableHead>
                      <TableHead className="text-center">Moy. T1-T2</TableHead>
                      <TableHead className="text-center">Moy. T2-T3</TableHead>
                      <TableHead className="text-center">Moy. Générale</TableHead>
                      <TableHead className="text-center">Prog. T1-T2</TableHead>
                      <TableHead className="text-center">Prog. T2-T3</TableHead>
                      <TableHead className="text-center">Prog. Générale</TableHead>
                      <TableHead className="text-center">Image</TableHead>
                      <TableHead className="no-print"><span className="sr-only">Actions</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.length > 0 ? (
                      students.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell className="font-medium">{student.name}</TableCell>
                          <TableCell>{new Date(student.birthDate).toLocaleDateString('fr-FR')}</TableCell>
                          <TableCell className="text-center font-semibold">{student.averageT1T2}</TableCell>
                          <TableCell className="text-center font-semibold">{student.averageT2T3}</TableCell>
                          <TableCell className="text-center font-semibold">{student.generalAverage}</TableCell>
                          <TableCell className="text-center"><ProgressionBadge value={student.progressionT1T2} /></TableCell>
                          <TableCell className="text-center"><ProgressionBadge value={student.progressionT2T3} /></TableCell>
                          <TableCell className="text-center"><ProgressionBadge value={student.generalProgression} /></TableCell>
                           <TableCell className="text-center p-2">
                            <div className="w-12 h-12 mx-auto rounded-full overflow-hidden relative border-2 border-muted bg-background">
                                <Image 
                                    src={student.photo || 'https://placehold.co/80x80.png'} 
                                    alt={`Photo de ${student.name}`} 
                                    layout="fill"
                                    objectFit="cover"
                                    data-ai-hint="player photo"
                                />
                            </div>
                          </TableCell>
                          <TableCell className="text-right no-print">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <span className="sr-only">Ouvrir le menu</span>
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                  <Link href={`/scolaire/modifier/${student.id}`}>
                                    <Pencil className="mr-2 h-4 w-4" /> Modifier
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setStudentToDelete(student)} className="text-destructive">
                                  <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={10} className="h-24 text-center">
                          Aucun joueur enregistré.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
             {students.length > 0 && (
              <CardFooter className="justify-center text-sm text-muted-foreground no-print">
                Total de {students.length} enregistrement(s).
              </CardFooter>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
