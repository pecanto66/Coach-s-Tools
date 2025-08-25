
'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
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
import { ChevronDown, RotateCw, Trash2, Loader2, BarChart } from "lucide-react"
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
import { cn } from '@/lib/utils';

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

const TOTAL_ROWS = 30;

export function TestPageTemplate({ pageTitle, pageCategory, tests }: TestPageTemplateProps) {
  const { toast } = useToast();
  const { players, __hydrated: playersHydrated } = usePlayerStore();
  const { 
    getTestData,
    setTestData,
    __hydrated: evalHydrated 
  } = useEvaluationStore();

  const [selectedTestTitle, setSelectedTestTitle] = useState(Object.keys(tests)[0]);
  const [selectedTestOption, setSelectedTestOption] = useState(tests[Object.keys(tests)[0] as keyof typeof tests][0]);
  const [isClient, setIsClient] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<TestData | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const currentTestKey = useMemo(() => `${pageCategory}_${selectedTestOption.replace(/\s+/g, '-')}`, [pageCategory, selectedTestOption]);

  // This is the source of truth for the editable table.
  const displayData = useMemo(() => {
    const data = getTestData(currentTestKey) || [];
    let combinedList: TestData[] = [];

    const dataMap = new Map<string, TestData>();
    data.forEach(d => dataMap.set(d.playerId || d.id, d));

    // Sync with global players list
    players.forEach(p => {
        if (dataMap.has(p.id)) {
            const existingData = dataMap.get(p.id)!;
            combinedList.push({ ...existingData, nom: p.nom, prenom: p.prenom });
            dataMap.delete(p.id);
        } else {
            combinedList.push({ 
                id: `${pageCategory}-${p.id}-${Date.now()}`,
                playerId: p.id,
                nom: p.nom, 
                prenom: p.prenom, 
                test1: '', date1: '', test2: '', date2: '', moyenne: ''
            });
        }
    });

    // Add remaining manual entries from data that weren't matched with a player
    dataMap.forEach(d => combinedList.push(d));

    // Fill up to TOTAL_ROWS
    while(combinedList.length < TOTAL_ROWS) {
        const manualId = `${pageCategory}-manual-${combinedList.length + 1}-${Date.now()}`;
        if(!combinedList.some(p => p.id === manualId)){
           combinedList.push({ 
                id: manualId, 
                playerId: '',
                nom: '', 
                prenom: '', 
                test1: '', date1: '', test2: '', date2: '', moyenne: ''
           });
        }
    }
    return combinedList.slice(0, TOTAL_ROWS);
  }, [getTestData, currentTestKey, pageCategory, players, evalHydrated, playersHydrated]);


  const handleTestSelection = (title: string, option: string) => {
    setSelectedTestTitle(title);
    setSelectedTestOption(option);
  };
  
  const calculateRowAverage = useCallback((row: TestData): string => {
      const test1 = parseFloat(row.test1 as string);
      const test2 = parseFloat(row.test2 as string);
      if (!isNaN(test1) && !isNaN(test2)) return ((test1 + test2) / 2).toFixed(2);
      if (!isNaN(test1)) return test1.toFixed(2);
      if (!isNaN(test2)) return test2.toFixed(2);
      return '';
  }, []);

 const handleInputChange = (id: string, field: keyof TestData, value: string | number) => {
    const currentData = getTestData(currentTestKey) || [];
    let updatedData = [...displayData]; // Work with a mutable copy of what's on screen
    const rowIndex = updatedData.findIndex(row => row.id === id);

    if (rowIndex !== -1) {
        // Create a new object for the updated row
        const updatedRow = { ...updatedData[rowIndex], [field]: value };
        
        // Recalculate average on data change
        const newAverage = calculateRowAverage(updatedRow);
        updatedRow.moyenne = newAverage;
        
        // Replace the old row with the updated one
        updatedData[rowIndex] = updatedRow;

        // Filter out fully empty rows from what we will save
        const nonEmptyData = updatedData.filter(d => 
            (d.nom && d.nom.trim() !== '') || 
            (d.prenom && d.prenom.trim() !== '') || 
            d.test1 !== '' || d.test2 !== '' || d.date1 !== '' || d.date2 !== ''
        );
        
        setTestData(currentTestKey, nonEmptyData);
    }
  };
  
  const handleReset = () => {
    setTestData(currentTestKey, []);
    toast({title: "Réinitialisation", description: `Les données pour le test "${selectedTestOption}" ont été effacées.`});
  };
  
  const handleRowDelete = () => {
      if (!rowToDelete) return;
      const updatedData = displayData.filter(row => row.id !== rowToDelete.id);
      setTestData(currentTestKey, updatedData);
      toast({title: "Ligne supprimée", description: `L'entrée pour ${rowToDelete.prenom} ${rowToDelete.nom} a été supprimée.`});
      setRowToDelete(null);
  };

  const rankedData = useMemo(() => {
    return displayData
      .map(row => ({...row, moyenne: calculateRowAverage(row)}))
      .filter(row => row.moyenne !== '' && ((row.nom && row.nom.trim() !== '') || (row.prenom && row.prenom.trim() !== '')))
      .sort((a, b) => parseFloat(b.moyenne as string) - parseFloat(a.moyenne as string));
  }, [displayData, calculateRowAverage]);

  const summaryData = useMemo(() => {
    const allCategoryPlayers = new Map<string, { id: string; nom: string; prenom: string; averages: Map<string, number> }>();
    const allPlayersFromStore = players;
    const allManualPlayers = new Map<string, { id: string; nom: string; prenom: string }>();

    // First pass: collect all players from all test data to include manual entries
    Object.values(tests).flat().forEach(testName => {
        const testKey = `${pageCategory}_${testName.replace(/\s+/g, '-')}`;
        const dataForTest = getTestData(testKey) || [];
        dataForTest.forEach(row => {
            if (!row.playerId && ((row.nom && row.nom.trim()) || (row.prenom && row.prenom.trim()))) {
                 allManualPlayers.set(row.id, { id: row.id, nom: row.nom, prenom: row.prenom });
            }
        });
    });
    
    const combinedPlayerList = [...allPlayersFromStore, ...Array.from(allManualPlayers.values())];

    // Initialize map for all players
    combinedPlayerList.forEach(p => {
      const playerKey = p.id;
      if (!allCategoryPlayers.has(playerKey)) {
        allCategoryPlayers.set(playerKey, { id: playerKey, nom: p.nom, prenom: p.prenom, averages: new Map() });
      }
    });

    // Second pass: populate averages
    Object.values(tests).flat().forEach(testName => {
        const testKey = `${pageCategory}_${testName.replace(/\s+/g, '-')}`;
        const testData = getTestData(testKey) || [];

        testData.forEach(row => {
            const playerKey = row.playerId || row.id;
            if (allCategoryPlayers.has(playerKey)) {
                const avg = parseFloat(calculateRowAverage(row));
                if (!isNaN(avg)) {
                    allCategoryPlayers.get(playerKey)!.averages.set(testName, avg);
                }
            }
        });
    });

    return Array.from(allCategoryPlayers.values()).filter(p => p.averages.size > 0);
  }, [getTestData, pageCategory, tests, calculateRowAverage, players]);

  const teamAveragesByTest = useMemo(() => {
    const averages = new Map<string, { total: number; count: number }>();
    summaryData.forEach(playerData => {
        playerData.averages.forEach((avg, testName) => {
            if (!averages.has(testName)) {
                averages.set(testName, { total: 0, count: 0 });
            }
            const current = averages.get(testName)!;
            current.total += avg;
            current.count += 1;
        });
    });
    
    const finalAverages = new Map<string, number>();
    averages.forEach((value, key) => {
        finalAverages.set(key, value.total / value.count);
    });
    return finalAverages;
  }, [summaryData]);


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
              <label className="text-sm font-medium text-muted-foreground">Titre</label>
              <Input readOnly value={selectedTestTitle} placeholder="Catégorie du test..." className="bg-background capitalize" />
            </div>
            <div className="flex-1 min-w-[300px] space-y-1">
              <label className="text-sm font-medium text-muted-foreground">Test</label>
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
                    <CardDescription>Entrez les performances de chaque joueur pour le test : <span className='font-semibold'>{selectedTestOption}</span></CardDescription>
                </div>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                       <Button variant="destructive"><RotateCw className="mr-2 h-4 w-4" />Réinitialiser</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Réinitialiser ce tableau ?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Cette action effacera toutes les données de test pour "{selectedTestOption}". Cette action est irréversible.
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
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="w-[50px] text-center p-2">N°</TableHead>
                  <TableHead className="min-w-[150px] p-2">Nom</TableHead>
                  <TableHead className="min-w-[150px] p-2">Prénom</TableHead>
                  <TableHead className="min-w-[120px] p-2">1er test</TableHead>
                  <TableHead className="min-w-[180px] p-2">Date</TableHead>
                  <TableHead className="min-w-[120px] p-2">2ème test</TableHead>
                  <TableHead className="min-w-[180px] p-2">Date</TableHead>
                  <TableHead className="min-w-[100px] p-2">Moyenne</TableHead>
                  <TableHead className="w-[60px] text-right p-2">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayData.map((row, index) => (
                  <TableRow key={row.id}>
                    <TableCell className="text-center text-muted-foreground p-2">{index + 1}</TableCell>
                    <TableCell className="p-1">
                      <Input 
                        placeholder="Nom"
                        defaultValue={row.nom} 
                        onBlur={(e) => handleInputChange(row.id, 'nom', e.target.value)}
                        className={cn("h-10", !row.playerId && "bg-background/50")}
                        readOnly={!!row.playerId}
                      />
                    </TableCell>
                    <TableCell className="p-1">
                       <Input 
                        placeholder="Prénom"
                        defaultValue={row.prenom} 
                        onBlur={(e) => handleInputChange(row.id, 'prenom', e.target.value)}
                        className={cn("h-10", !row.playerId && "bg-background/50")}
                        readOnly={!!row.playerId}
                      />
                    </TableCell>
                    <TableCell className="p-1">
                      <Input type="number" placeholder="Résultat" defaultValue={row.test1} onBlur={(e) => handleInputChange(row.id, 'test1', e.target.value)} className="h-10 bg-background/50"/>
                    </TableCell>
                    <TableCell className="p-1">
                      <Input type="date" defaultValue={row.date1} onBlur={(e) => handleInputChange(row.id, 'date1', e.target.value)} className="h-10 bg-background/50"/>
                    </TableCell>
                    <TableCell className="p-1">
                      <Input type="number" placeholder="Résultat" defaultValue={row.test2} onBlur={(e) => handleInputChange(row.id, 'test2', e.target.value)} className="h-10 bg-background/50"/>
                    </TableCell>
                     <TableCell className="p-1">
                      <Input type="date" defaultValue={row.date2} onBlur={(e) => handleInputChange(row.id, 'date2', e.target.value)} className="h-10 bg-background/50"/>
                    </TableCell>
                    <TableCell className="p-1">
                      <Input readOnly value={calculateRowAverage(row)} className="font-bold border-transparent bg-transparent shadow-none pl-1" placeholder="-" />
                    </TableCell>
                    <TableCell className="text-right p-1">
                        <Button variant="ghost" size="icon" onClick={() => setRowToDelete(row)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
      <Card>
          <CardHeader>
              <CardTitle>Classement du Test : {selectedTestOption}</CardTitle>
              <CardDescription>Classement basé sur la moyenne des deux sessions pour le test sélectionné.</CardDescription>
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
                            <TableCell>{item.prenom} {item.nom}</TableCell>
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

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><BarChart />Récapitulatif des Moyennes Générales</CardTitle>
          <CardDescription>
            Vue d'ensemble des moyennes pour chaque joueur sur l'ensemble des tests de la catégorie {pageTitle}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto border rounded-md">
            <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    <TableHead rowSpan={2} className="sticky left-0 bg-muted/50 p-2 align-bottom border-b border-r min-w-[200px] z-20">Nom & Prénom</TableHead>
                    {Object.entries(tests).map(([category, testItems]) => (
                      <TableHead key={category} colSpan={testItems.length} className="p-2 text-center capitalize border-b border-r">{category}</TableHead>
                    ))}
                    <TableHead rowSpan={2} className="sticky right-0 bg-muted/50 p-2 font-bold text-primary text-center align-bottom border-b z-20">Moyenne Globale</TableHead>
                  </TableRow>
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    {Object.values(tests).flat().map(testName => (
                      <TableHead key={testName} className="p-2 min-w-[150px] text-center font-normal border-r">{testName}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                    {summaryData.length > 0 ? (
                        <>
                          {summaryData.map(playerData => {
                             const playerAverages = Array.from(playerData.averages.values());
                             const globalAverage = playerAverages.length > 0 ? (playerAverages.reduce((a, b) => a + b, 0) / playerAverages.length) : 0;
                             return (
                              <TableRow key={playerData.id}>
                                  <TableCell className="sticky left-0 bg-background/95 backdrop-blur-sm font-semibold p-2 border-r z-10">
                                    {`${playerData.prenom || ''} ${playerData.nom || ''}`.trim()}
                                  </TableCell>
                                  {Object.values(tests).flat().map(testName => (
                                      <TableCell key={testName} className="text-center p-2 border-r">
                                          {playerData.averages.has(testName) ? playerData.averages.get(testName)!.toFixed(2) : '-'}
                                      </TableCell>
                                  ))}
                                  <TableCell className="sticky right-0 bg-background/95 backdrop-blur-sm font-bold text-primary text-center p-2 z-10">
                                    {globalAverage > 0 ? globalAverage.toFixed(2) : '-'}
                                  </TableCell>
                              </TableRow>
                             )
                          })}
                          <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableCell className="sticky left-0 bg-muted/50 font-bold p-2 border-r z-20">Moyenne de l'Équipe</TableCell>
                            {Object.values(tests).flat().map(testName => (
                                <TableCell key={testName} className="text-center font-bold p-2 border-r">
                                    {teamAveragesByTest.has(testName) ? teamAveragesByTest.get(testName)!.toFixed(2) : '-'}
                                </TableCell>
                            ))}
                            <TableCell className="sticky right-0 bg-muted/50 font-bold p-2 z-20"></TableCell>
                          </TableRow>
                        </>
                    ) : (
                        <TableRow>
                            <TableCell colSpan={Object.values(tests).flat().length + 2} className="h-24 text-center text-muted-foreground">
                                Aucune donnée d'évaluation disponible pour ce récapitulatif.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
    </>
  );
}
