
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ChevronDown, RotateCw, Trash2, Loader2 } from "lucide-react"
import { usePlayerStore } from '@/store/joueur-store';
import { useEvaluationStore, TestData, TestCategory } from '@/store/evaluation-store';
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

interface TestPageTemplateProps {
  pageTitle: string;
  pageCategory: TestCategory;
  tests: {
    physique: string[];
    technique: string[];
    tactique: string[];
    mental: string[];
  };
}

export function TestPageTemplate({ pageTitle, pageCategory, tests }: TestPageTemplateProps) {
  const { toast } = useToast();
  const { players, __hydrated: playersHydrated } = usePlayerStore();
  const { 
    data: allData,
    setData,
    __hydrated: evalHydrated 
  } = useEvaluationStore();

  const [selectedTestTitle, setSelectedTestTitle] = useState('');
  const [selectedTestOption, setSelectedTestOption] = useState('');
  const [isClient, setIsClient] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<TestData | null>(null);

  const pageData = useMemo(() => {
    return allData[pageCategory] || [];
  }, [allData, pageCategory]);
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (playersHydrated && evalHydrated) {
      // Synchronize player list with evaluation data
      const existingPlayerIds = new Set(pageData.map(d => d.playerId));
      const newPlayersData = players
        .filter(p => !existingPlayerIds.has(p.id))
        .map(p => ({
          id: `${pageCategory}-${p.id}`, // More robust unique ID
          playerId: p.id,
          nom: p.nom,
          prenom: p.prenom,
          test1: '',
          date1: '',
          test2: '',
          date2: '',
          moyenne: '',
        }));

        // Keep only data for players that still exist
        const currentPlayerIds = new Set(players.map(p => p.id));
        const filteredOldData = pageData.filter(d => currentPlayerIds.has(d.playerId));

      if(newPlayersData.length > 0 || filteredOldData.length !== pageData.length) {
        setData(pageCategory, [...filteredOldData, ...newPlayersData]);
      }
    }
  }, [playersHydrated, evalHydrated, players, pageData, pageCategory, setData]);


  const handleTestSelection = (title: string, option: string) => {
    setSelectedTestTitle(title);
    setSelectedTestOption(option);
  };

  const handleInputChange = (id: string, field: keyof TestData, value: string | number) => {
    const updatedData = pageData.map(row => 
      row.id === id ? { ...row, [field]: value } : row
    );
    setData(pageCategory, updatedData);
  };
  
  const handleReset = () => {
    setData(pageCategory, []);
    toast({title: "Réinitialisation", description: "Toutes les données de test pour cette catégorie ont été effacées."});
  };
  
  const handleRowDelete = () => {
      if (!rowToDelete) return;
      const updatedData = pageData.filter(row => row.id !== rowToDelete.id);
      setData(pageCategory, updatedData);
      toast({title: "Ligne supprimée", description: `L'entrée pour ${rowToDelete.prenom} ${rowToDelete.nom} a été supprimée.`});
      setRowToDelete(null);
  };

  const dataWithCalculatedAverage = useMemo(() => {
    return pageData.map(row => {
      const test1 = parseFloat(row.test1 as string);
      const test2 = parseFloat(row.test2 as string);
      let moyenne: string | number = '';
      if (!isNaN(test1) && !isNaN(test2)) {
        moyenne = ((test1 + test2) / 2).toFixed(2);
      }
      // Return a new object to ensure re-render
      return { ...row, moyenne };
    });
  }, [pageData]);
  
  const rankedData = useMemo(() => {
    return dataWithCalculatedAverage
      .filter(row => row.moyenne !== '') // Filter out rows without a valid average for ranking
      .sort((a, b) => parseFloat(b.moyenne as string) - parseFloat(a.moyenne as string));
  }, [dataWithCalculatedAverage]);

  if (!isClient || !playersHydrated || !evalHydrated) {
    return (
        <div className="flex justify-center items-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    );
  }

  return (
    <>
    <AlertDialog open={!!rowToDelete} onOpenChange={(open) => !open && setRowToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action supprimera la ligne de test pour {rowToDelete?.prenom} {rowToDelete?.nom}. Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleRowDelete}>Confirmer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>

    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold tracking-tight">{pageTitle}</h1>
      
      <Card>
        <CardHeader>
            <CardTitle>Sélection du Test</CardTitle>
            <CardDescription>Choisissez une catégorie et un test spécifique à évaluer.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4 mb-6">
            {Object.entries(tests).map(([title, options]) => (
              <DropdownMenu key={title}>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="capitalize">
                    {title} <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {options.map(option => (
                    <DropdownMenuItem key={option} onSelect={() => handleTestSelection(title, option)}>
                      {option}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ))}
          </div>
          <div className="flex flex-wrap gap-4 p-4 border rounded-md bg-muted/50">
            <div className="flex-1 min-w-[200px] space-y-1">
              <label className="text-sm font-medium text-muted-foreground">Catégorie</label>
              <Input readOnly value={selectedTestTitle} placeholder="Catégorie du test..." className="bg-background" />
            </div>
            <div className="flex-1 min-w-[300px] space-y-1">
              <label className="text-sm font-medium text-muted-foreground">Test Spécifique</label>
              <Input readOnly value={selectedTestOption} placeholder="Test sélectionné..." className="bg-background" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <div className="flex justify-between items-center">
                <div>
                    <CardTitle>Saisie des Résultats</CardTitle>
                    <CardDescription>Entrez les performances de chaque joueur pour les deux sessions de test.</CardDescription>
                </div>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                       <Button variant="destructive"><RotateCw className="mr-2 h-4 w-4" />Réinitialiser</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Réinitialiser le tableau ?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Cette action effacera toutes les données de test pour la catégorie "{pageTitle}". Cette action est irréversible.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={handleReset}>Confirmer</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px] text-center">N°</TableHead>
                  <TableHead>Nom</TableHead>
                  <TableHead>Prénom</TableHead>
                  <TableHead>1er test</TableHead>
                  <TableHead className="min-w-[150px]">Date</TableHead>
                  <TableHead>2ème test</TableHead>
                  <TableHead className="min-w-[150px]">Date</TableHead>
                  <TableHead>Moyenne</TableHead>
                  <TableHead className="w-[50px] text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dataWithCalculatedAverage.length > 0 ? dataWithCalculatedAverage.map((row, index) => (
                  <TableRow key={row.id}>
                    <TableCell className="text-center text-muted-foreground">{index + 1}</TableCell>
                    <TableCell className="font-medium">{row.nom}</TableCell>
                    <TableCell className="font-medium">{row.prenom}</TableCell>
                    <TableCell>
                      <Input type="number" placeholder="Résultat" value={row.test1} onChange={(e) => handleInputChange(row.id, 'test1', e.target.value)} />
                    </TableCell>
                    <TableCell>
                      <Input type="date" value={row.date1} onChange={(e) => handleInputChange(row.id, 'date1', e.target.value)} />
                    </TableCell>
                    <TableCell>
                      <Input type="number" placeholder="Résultat" value={row.test2} onChange={(e) => handleInputChange(row.id, 'test2', e.target.value)} />
                    </TableCell>
                     <TableCell>
                      <Input type="date" value={row.date2} onChange={(e) => handleInputChange(row.id, 'date2', e.target.value)} />
                    </TableCell>
                    <TableCell>
                      <Input readOnly value={row.moyenne} className="font-bold border-none bg-transparent shadow-none pl-1" placeholder="-" />
                    </TableCell>
                    <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => setRowToDelete(row)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                    </TableCell>
                  </TableRow>
                )) : (
                    <TableRow>
                        <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">Aucun joueur dans la liste. Ajoutez des joueurs dans le module "Fiche Info".</TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
      <Card>
          <CardHeader>
              <CardTitle>Classement des Moyennes</CardTitle>
              <CardDescription>Classement basé sur la moyenne des deux tests saisis pour le test sélectionné.</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="border rounded-md">
              <Table>
                  <TableHeader>
                      <TableRow>
                          <TableHead className="w-[80px] text-center">Classement</TableHead>
                          <TableHead>Nom & Prénom</TableHead>
                          <TableHead className="text-right">Moyenne</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rankedData.map((item, index) => (
                        <TableRow key={item.id} className={index === 0 ? "bg-emerald-500/10" : ""}>
                            <TableCell className="font-bold text-lg text-center">{index + 1}</TableCell>
                            <TableCell>{item.nom} {item.prenom}</TableCell>
                            <TableCell className="font-semibold text-right">{item.moyenne}</TableCell>
                        </TableRow>
                    ))}
                    {rankedData.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center h-24 text-muted-foreground">Aucune moyenne calculée pour le moment.</TableCell>
                        </TableRow>
                    )}
                  </TableBody>
              </Table>
              </div>
          </CardContent>
           <CardFooter>
                <p className="text-sm text-muted-foreground">Total de {rankedData.length} joueurs classés.</p>
           </CardFooter>
      </Card>
    </div>
    </>
  );
}

    