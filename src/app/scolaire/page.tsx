
'use client';

import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PlusCircle, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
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

export default function ScolairePage() {
  const { toast } = useToast();
  const { students, removeStudent, __hydrated } = useStudentStore();
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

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

  if (!__hydrated) {
    return <p>Chargement des données scolaires...</p>;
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
          <div className="flex justify-start">
            <Button asChild>
              <Link href="/scolaire/ajouter">
                <PlusCircle className="mr-2 h-4 w-4" />
                Ajouter un joueur
              </Link>
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Liste des Joueurs</CardTitle>
              <CardDescription>
                Voici la liste des joueurs et leurs résultats scolaires. Vous pouvez ajouter, modifier ou supprimer des entrées.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom & Prénom</TableHead>
                    <TableHead>Date de Naissance</TableHead>
                    <TableHead className="text-center">Moyenne Générale</TableHead>
                    <TableHead className="text-center">Progression T1-T2</TableHead>
                    <TableHead className="text-center">Progression T2-T3</TableHead>
                    <TableHead className="text-center">Progression Globale</TableHead>
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.length > 0 ? (
                    students.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{new Date(student.birthDate).toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell className="text-center">{student.generalAverage}</TableCell>
                        <TableCell className="text-center">{student.progressionT1T2}%</TableCell>
                        <TableCell className="text-center">{student.progressionT2T3}%</TableCell>
                        <TableCell className="text-center">{student.generalProgression}%</TableCell>
                        <TableCell className="text-right">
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
                      <TableCell colSpan={7} className="h-24 text-center">
                        Aucun joueur enregistré.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
             {students.length > 0 && (
              <CardFooter className="justify-center text-sm text-muted-foreground">
                Total de {students.length} enregistrement(s).
              </CardFooter>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
