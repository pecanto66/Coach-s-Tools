
'use client';

import React, { useState, useMemo, useEffect, useCallback, ChangeEvent, useRef } from 'react';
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
import { ChevronDown, RotateCw, Trash2, Loader2, BarChart, ArrowUpDown, PlusCircle, Download, Upload } from "lucide-react"
import { usePlayerStore } from '@/store/joueur-store';
import { useEvaluationStore, TestData, TestCategory, EvaluationStateData } from '@/store/evaluation-store';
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

type SortOrder = 'asc' | 'desc' | null;
type SortKeySaisie = keyof TestData | 'index';
type SortKeyRecap = 'nomPrenom' | string | 'moyenneGlobale';


export function TestPageTemplate({ pageTitle, pageCategory, tests }: TestPageTemplateProps) {
  const { toast } = useToast();
  const { players, __hydrated: playersHydrated } = usePlayerStore();
  const { 
    getTestData,
    setTestData,
    data: allEvaluationData,
    setAllData,
    __hydrated: evalHydrated 
  } = useEvaluationStore();

  const [selectedTestTitle, setSelectedTestTitle] = useState(Object.keys(tests)[0]);
  const [selectedTestOption, setSelectedTestOption] = useState(tests[Object.keys(tests)[0] as keyof typeof tests][0]);
  const [isClient, setIsClient] = useState(false);
  const [saisieSortConfig, setSaisieSortConfig] = useState<{ key: SortKeySaisie; order: SortOrder }>({ key: 'index', order: 'asc' });
  const [recapSortConfig, setRecapSortConfig] = useState<{ key: SortKeyRecap; order: SortOrder }>({ key: 'nomPrenom', order: 'asc' });
  const [rowToDelete, setRowToDelete] = useState<TestData | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const currentTestKey = useMemo(() => `${pageCategory}_${selectedTestOption.replace(/\s+/g, '-')}`, [pageCategory, selectedTestOption]);

  const calculateRowAverage = useCallback((row: TestData): string => {
      const test1 = parseFloat(row.test1 as string);
      const test2 = parseFloat(row.test2 as string);
      const isTest1Valid = !isNaN(test1);
      const isTest2Valid = !isNaN(test2);

      if (isTest1Valid && isTest2Valid) return ((test1 + test2) / 2).toFixed(2);
      if (isTest1Valid) return test1.toFixed(2);
      if (isTest2Valid) return test2.toFixed(2);
      return '';
  }, []);

  const displayData = useMemo(() => {
    let data = getTestData(currentTestKey) || [];

    const dataMap = new Map<string, TestData>();
    data.forEach(d => {
        if(d.playerId) dataMap.set(d.playerId, d);
        else dataMap.set(d.id, d);
    });

    let combinedList: TestData[] = players.map(p => {
      const rowData = dataMap.get(p.id);
      dataMap.delete(p.id); // Remove from map to avoid duplicates
       const updatedRow = {
          id: rowData?.id || `${pageCategory}-${p.id}-${currentTestKey}-${Date.now()}`,
          playerId: p.id,
          nom: p.nom, 
          prenom: p.prenom, 
          test1: rowData?.test1 || '', 
          date1: rowData?.date1 || '', 
          test2: rowData?.test2 || '', 
          date2: rowData?.date2 || '',
          moyenne: ''
       };
       updatedRow.moyenne = calculateRowAverage(updatedRow);
       return updatedRow;
    });

    dataMap.forEach(d => {
       if(!d.playerId) { // Only add manual entries that weren't matched
         d.moyenne = calculateRowAverage(d);
         combinedList.push(d);
       }
    });
    
    while(combinedList.length < 30 && players.length > combinedList.length){
        // This loop seems complex, let's simplify logic or ensure it works as intended
        // Main logic is now handleAddRow and player list mapping
    }

    // Apply sorting for Saisie table
    if (saisieSortConfig.order !== null) {
      const originalIndices = new Map(combinedList.map((item, index) => [item.id, index]));
      
      combinedList.sort((a, b) => {
        let aValue = saisieSortConfig.key === 'index' ? originalIndices.get(a.id) : a[saisieSortConfig.key];
        let bValue = saisieSortConfig.key === 'index' ? originalIndices.get(b.id) : b[saisieSortConfig.key];

        if (saisieSortConfig.key === 'moyenne' || saisieSortConfig.key === 'test1' || saisieSortConfig.key === 'test2') {
            const numA = parseFloat(aValue as string);
            const numB = parseFloat(bValue as string);

            if (isNaN(numA) && isNaN(numB)) return 0;
            if (isNaN(numA)) return saisieSortConfig.order === 'asc' ? 1 : -1;
            if (isNaN(numB)) return saisieSortConfig.order === 'asc' ? -1 : 1;

            return saisieSortConfig.order === 'asc' ? numA - numB : numB - numA;
        }
        
        // Handle sorting for nom and prenom
        if (saisieSortConfig.key === 'nom' || saisieSortConfig.key === 'prenom') {
             const strA = (a[saisieSortConfig.key] || '').toString();
             const strB = (b[saisieSortConfig.key] || '').toString();
             return saisieSortConfig.order === 'asc' ? strA.localeCompare(strB) : strB.localeCompare(strA);
        }

        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return saisieSortConfig.order === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
        }
        
        if (saisieSortConfig.key === 'index') {
          return saisieSortConfig.order === 'asc' ? (aValue as number) - (bValue as number) : (bValue as number) - (aValue as number);
        }

        if (aValue === undefined || aValue === null || aValue === '') return saisieSortConfig.order === 'asc' ? 1 : -1;
        if (bValue === undefined || bValue === null || bValue === '') return saisieSortConfig.order === 'asc' ? -1 : 1;
        
        if (aValue < bValue) return saisieSortConfig.order === 'asc' ? -1 : 1;
        if (aValue > bValue) return saisieSortConfig.order === 'asc' ? 1 : -1; 
        return 0;
      });
    }

    return combinedList;
  }, [currentTestKey, getTestData, players, pageCategory, calculateRowAverage, saisieSortConfig]);

  const handleTestSelection = (title: string, option: string) => {
    setSelectedTestTitle(title);
    setSelectedTestOption(option);
    // Reset sort config when test changes
    setSaisieSortConfig({ key: 'index', order: 'asc' });
    setRecapSortConfig({ key: 'nomPrenom', order: 'asc' });
  };
  
 const handleInputChange = useCallback((id: string, field: keyof Omit<TestData, 'id'>, value: string | number) => {
    let currentData = getTestData(currentTestKey) || [];
    let updatedRow;
    
    const displayRow = displayData.find(row => row.id === id);
    if (!displayRow) return;

    const existingDataIndex = currentData.findIndex(row => row.id === id);
    if (existingDataIndex !== -1) {
        updatedRow = { ...currentData[existingDataIndex], [field]: value };
    } else {
        updatedRow = { ...displayRow, [field]: value };
    }
    
    updatedRow.moyenne = calculateRowAverage(updatedRow);

    let finalData;
    if (existingDataIndex !== -1) {
        finalData = currentData.map(d => d.id === id ? updatedRow : d);
    } else {
        finalData = [...currentData, updatedRow];
    }
    
    finalData = finalData.filter(d => 
        d.playerId ||
        (d.nom && d.nom.trim() !== '') || 
        (d.prenom && d.prenom.trim() !== '') || 
        (d.test1 !== '') || (d.test2 !== '') || 
        (d.date1 !== '') || (d.date2 !== '')
    );
    
    setTestData(currentTestKey, finalData);
  }, [currentTestKey, getTestData, setTestData, displayData, calculateRowAverage]);
  
  const handleReset = () => {
    setTestData(currentTestKey, []);
    toast({title: "Réinitialisation", description: `Les données pour le test "${selectedTestOption}" ont été effacées.`});
  };
  
  const handleRowDelete = () => {
      if (!rowToDelete) return;
      const updatedData = displayData.filter(row => row.id !== rowToDelete.id);
      const nonEmptyData = updatedData.filter(d => 
          (d.nom && d.nom.trim() !== '') || (d.prenom && d.prenom.trim() !== '') || 
          d.test1 !== '' || d.test2 !== '' || d.date1 !== '' || d.date2 !== '' || !!d.playerId
      );
      setTestData(currentTestKey, nonEmptyData);
      toast({title: "Ligne supprimée", description: `L'entrée pour ${rowToDelete.prenom} ${rowToDelete.nom} a été supprimée.`});
      setRowToDelete(null);
  };
  
  const handleAddRow = () => {
      const totalRows = displayData.length;
      if (totalRows >= 30) {
          toast({
              variant: "destructive",
              title: "Limite atteinte",
              description: `Vous ne pouvez pas ajouter plus de 30 lignes.`
          });
          return;
      }
      
      const currentData = getTestData(currentTestKey) || [];
      const manualId = `${pageCategory}-manual-${Date.now()}-${Math.random()}`;
      const newRow: TestData = { 
          id: manualId, 
          playerId: '', 
          nom: '', 
          prenom: '', 
          test1: '', 
          date1: '', 
          test2: '', 
          date2: '', 
          moyenne: ''
      };
      setTestData(currentTestKey, [...currentData, newRow]);
  }


  const requestSaisieSort = (key: SortKeySaisie) => {
    let order: SortOrder = 'asc';
    if (saisieSortConfig.key === key && saisieSortConfig.order === 'asc') {
      order = 'desc';
    } else if (saisieSortConfig.key === key && saisieSortConfig.order === 'desc') {
        order = null; // Reset sorting
        key = 'index'; // Default sort
        order = 'asc';
    }
    setSaisieSortConfig({ key, order });
  };

   const requestRecapSort = (key: SortKeyRecap) => {
    let order: SortOrder = 'asc';
    if (recapSortConfig.key === key && recapSortConfig.order === 'asc') {
      order = 'desc';
    } else if (recapSortConfig.key === key && recapSortConfig.order === 'desc') {
        order = null; // Reset sorting
        key = 'nomPrenom';
        order = 'asc';
    }
    setRecapSortConfig({ key, order });
  };

  const rankedData = useMemo(() => {
      return displayData.filter(row => row.moyenne !== '' && ((row.nom && row.nom.trim() !== '') || (row.prenom && row.prenom.trim() !== ''))).sort((a,b) => parseFloat(b.moyenne as string) - parseFloat(a.moyenne as string));
  }, [displayData]); 

  const summaryData = useMemo(() => {
    const allPlayersFromStore = players;
    const allManualPlayers = new Map<string, { id: string; nom: string; prenom: string }>();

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
    const allCategoryPlayers = new Map<string, { id: string; nom: string; prenom: string; averages: Map<string, number> }>();

    combinedPlayerList.forEach(p => {
      const playerKey = p.id;
      if (!allCategoryPlayers.has(playerKey)) {
        allCategoryPlayers.set(playerKey, { id: playerKey, nom: p.nom, prenom: p.prenom, averages: new Map() });
      }
    });

    Object.values(tests).flat().forEach(testName => {
        const testKey = `${pageCategory}_${testName.replace(/\s+/g, '-')}`;
        const testData = getTestData(testKey) || [];

        testData.forEach(row => {
            const playerKey = row.playerId || row.id;
            const playerInfo = allCategoryPlayers.get(playerKey);
            if (playerInfo) {
                const avg = parseFloat(calculateRowAverage(row));
                if (!isNaN(avg)) {
                    playerInfo.averages.set(testName, avg);
                }
            }
        });
    });
    
    let summaryList = Array.from(allCategoryPlayers.values()).filter(p => ((p.nom && p.nom.trim()) || (p.prenom && p.prenom.trim())) && p.averages.size > 0);

    // Apply sorting for Recap table
    if (recapSortConfig.order !== null) {
        summaryList.sort((a, b) => {
            let aValue: any;
            let bValue: any;

            if (recapSortConfig.key === 'nomPrenom') {
                aValue = `${a.prenom || ''} ${a.nom || ''}`.trim();
                bValue = `${b.prenom || ''} ${b.nom || ''}`.trim();
                 if (typeof aValue === 'string' && typeof bValue === 'string') {
                    return recapSortConfig.order === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(bValue);
                }
            } else if (recapSortConfig.key === 'moyenneGlobale') {
                const aAverages = Array.from(a.averages.values());
                const bAverages = Array.from(b.averages.values());
                aValue = aAverages.length > 0 ? (aAverages.reduce((sum, current) => sum + current, 0) / aAverages.length) : -Infinity;
                bValue = bAverages.length > 0 ? (bAverages.reduce((sum, current) => sum + current, 0) / bAverages.length) : -Infinity;
                 return recapSortConfig.order === 'asc' ? aValue - bValue : bValue - aValue;
            } else {
                // Sorting by specific test average
                aValue = a.averages.has(recapSortConfig.key) ? a.averages.get(recapSortConfig.key)! : -Infinity;
                bValue = b.averages.has(recapSortConfig.key) ? b.averages.get(recapSortConfig.key)! : -Infinity;
                 return recapSortConfig.order === 'asc' ? aValue - bValue : bValue - aValue;
            }

            return 0;
        });
    }

    return summaryList;
  }, [getTestData, pageCategory, tests, calculateRowAverage, players, recapSortConfig]);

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
        if (value.count > 0) {
            finalAverages.set(key, value.total / value.count);
        }
    });
    return finalAverages;
  }, [summaryData]);

  const handleExport = () => {
    if (Object.keys(allEvaluationData).length === 0) {
      toast({ variant: "destructive", title: "Aucune donnée", description: "Il n'y a aucune donnée d'évaluation à exporter." });
      return;
    }
    const dataStr = JSON.stringify(allEvaluationData, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `evaluation_data.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Exportation réussie", description: "Toutes les données d'évaluation ont été exportées." });
  };

  const handleImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') throw new Error("Format de fichier invalide.");
        
        const importedData: EvaluationStateData = JSON.parse(text);
        
        if (typeof importedData !== 'object' || importedData === null || Array.isArray(importedData)) {
            throw new Error("Le fichier JSON doit contenir un objet de données d'évaluation.");
        }
        
        setAllData(importedData);
        toast({ title: "Importation réussie", description: `Les données d'évaluation ont été importées.`});
      } catch (error) {
        toast({ variant: 'destructive', title: "Erreur d'importation", description: (error as Error).message });
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };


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
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-end gap-2">
                {Object.entries(tests).map(([title, options]) => (
                  <DropdownMenu key={title}>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="capitalize w-40 justify-between">
                        <span>{title}</span> <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                      {options.map(option => (
                        <DropdownMenuItem key={option} onSelect={() => handleTestSelection(title, option)}>
                          {option}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 p-4 border rounded-md bg-muted/50 items-end">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-muted-foreground">Titre</label>
                  <Input readOnly value={selectedTestTitle} placeholder="Catégorie..." className="bg-background capitalize w-40" />
                </div>
                <div className="space-y-1 flex-grow">
                  <label className="text-sm font-medium text-muted-foreground">Test</label>
                  <Input readOnly value={selectedTestOption} placeholder="Test sélectionné..." className="bg-background w-full" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
              <div className="flex flex-wrap justify-between items-center gap-4">
                  <div>
                      <CardTitle>Saisie des Résultats</CardTitle>
                      <CardDescription>Entrez les performances de chaque joueur pour le test : <span className='font-semibold'>{selectedTestOption}</span></CardDescription>
                  </div>
                  <div className="flex flex-wrap gap-2">
                     <input type="file" ref={fileInputRef} onChange={handleImport} accept=".json" className="hidden" />
                     <Button variant="outline" onClick={() => fileInputRef.current?.click()}><Upload className="mr-2 h-4 w-4"/>Importer</Button>
                     <Button variant="outline" onClick={handleExport}><Download className="mr-2 h-4 w-4"/>Exporter</Button>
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
              </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto border rounded-md">
              <Table className="min-w-max">
                <colgroup>
                  <col className="w-[50px]" />
                  <col className="w-[150px]" />
                  <col className="w-[150px]" />
                  <col className="w-[100px]" />
                  <col className="w-[150px]" />
                  <col className="w-[100px]" />
                  <col className="w-[150px]" />
                  <col className="w-[100px]" />
                  <col className="w-[80px]" />
                </colgroup>
                <TableHeader>
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    <TableHead className="text-center p-2 cursor-pointer" onClick={() => requestSaisieSort('index')}>
                      <div className="flex items-center justify-center gap-1">
                          N° <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </TableHead>
                    <TableHead className="p-2 cursor-pointer" onClick={() => requestSaisieSort('nom')}>
                       <div className="flex items-center gap-1">
                          Nom <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </TableHead>
                    <TableHead className="p-2 cursor-pointer" onClick={() => requestSaisieSort('prenom')}>
                       <div className="flex items-center gap-1">
                          Prénom <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </TableHead>
                    <TableHead className="p-2 cursor-pointer" onClick={() => requestSaisieSort('test1')}>
                        <div className="flex items-center gap-1">
                            Note 1 <ArrowUpDown className="h-3 w-3" />
                        </div>
                    </TableHead>
                    <TableHead className="p-2 cursor-pointer" onClick={() => requestSaisieSort('date1')}>
                        <div className="flex items-center gap-1">
                            Date 1 <ArrowUpDown className="h-3 w-3" />
                        </div>
                    </TableHead>
                    <TableHead className="p-2 cursor-pointer" onClick={() => requestSaisieSort('test2')}>
                         <div className="flex items-center gap-1">
                            Note 2 <ArrowUpDown className="h-3 w-3" />
                        </div>
                    </TableHead>
                       <TableHead className="p-2 cursor-pointer" onClick={() => requestSaisieSort('date2')}>
                         <div className="flex items-center gap-1">
                            Date 2 <ArrowUpDown className="h-3 w-3" />
                        </div>
                    </TableHead>
                    <TableHead className="p-2 cursor-pointer" onClick={() => requestSaisieSort('moyenne')}>
                       <div className="flex items-center justify-center gap-1">
                          Moyenne <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </TableHead>
                    <TableHead className="text-right p-2">Action</TableHead>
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
                          className={cn("h-9 text-sm", row.playerId ? "bg-transparent border-transparent shadow-none" : "bg-background/80")}
                          readOnly={!!row.playerId}
                        />
                      </TableCell>
                      <TableCell className="p-1">
                         <Input 
                          placeholder="Prénom"
                          defaultValue={row.prenom} 
                          onBlur={(e) => handleInputChange(row.id, 'prenom', e.target.value)}
                          className={cn("h-9 text-sm", row.playerId ? "bg-transparent border-transparent shadow-none" : "bg-background/80")}
                          readOnly={!!row.playerId}
                        />
                      </TableCell>
                      <TableCell className="p-1">
                        <Input type="number" placeholder="Note" defaultValue={row.test1 as string} onBlur={(e) => handleInputChange(row.id, 'test1', e.target.value)} className="h-9 bg-background/80 text-sm"/>
                      </TableCell>
                      <TableCell className="p-1">
                        <Input type="date" defaultValue={row.date1} onBlur={(e) => handleInputChange(row.id, 'date1', e.target.value)} className="h-9 bg-background/80 text-sm"/>
                      </TableCell>
                      <TableCell className="p-1">
                        <Input type="number" placeholder="Note" defaultValue={row.test2 as string} onBlur={(e) => handleInputChange(row.id, 'test2', e.target.value)} className="h-9 bg-background/80 text-sm"/>
                      </TableCell>
                       <TableCell className="p-1">
                        <Input type="date" defaultValue={row.date2} onBlur={(e) => handleInputChange(row.id, 'date2', e.target.value)} className="h-9 bg-background/80 text-sm"/>
                      </TableCell>
                      <TableCell className="p-1">
                        <Input readOnly value={row.moyenne} className="font-bold border-transparent bg-transparent shadow-none text-center h-9 text-sm" placeholder="-" />
                      </TableCell>
                      <TableCell className="text-right p-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setRowToDelete(row)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {displayData.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center h-24 text-muted-foreground">
                        Aucun joueur. Ajoutez des joueurs depuis la "Fiche Info" ou manuellement.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
             <div className="mt-4">
                <Button 
                    onClick={handleAddRow} 
                    variant="outline" 
                    disabled={displayData.length >= 30}
                >
                    <PlusCircle className="mr-2 h-4 w-4" /> Ajouter une ligne manuelle
                </Button>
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
                      <TableHead rowSpan={2} className="sticky left-0 bg-muted/50 p-2 align-bottom border-b border-r min-w-[200px] z-20 cursor-pointer" onClick={() => requestRecapSort('nomPrenom')}>
                          <div className="flex items-center gap-1">
                              Nom & Prénom <ArrowUpDown className="h-3 w-3" />
                          </div>
                      </TableHead>
                      {Object.entries(tests).map(([category, testItems]) => (
                        <TableHead key={category} colSpan={testItems.length} className="p-2 text-center capitalize border-b border-r">{category}</TableHead>
                      ))}
                      <TableHead rowSpan={2} className="sticky right-0 bg-muted/50 p-2 font-bold text-primary text-center align-bottom border-b z-20 cursor-pointer" onClick={() => requestRecapSort('moyenneGlobale')}>
                           <div className="flex items-center justify-center gap-1">
                              Moyenne Globale <ArrowUpDown className="h-3 w-3" />
                           </div>
                      </TableHead>
                    </TableRow>
                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                      {Object.values(tests).flat().map(testName => (
                        <TableHead key={testName} className="p-2 min-w-[150px] text-center font-normal border-r cursor-pointer" onClick={() => requestRecapSort(testName)}>
                          <div className="flex items-center justify-center gap-1">
                            {testName}
                             <ArrowUpDown className="h-3 w-3" />
                          </div>
                          </TableHead>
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
