
'use client';

import React, { useState, useEffect, useMemo, ChangeEvent, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from '@/hooks/use-toast';
import {
  PlusCircle, Trash2, Edit, Save, X, Loader2, BarChart2,
  Download, Upload, Printer, FilePlus, Pencil, ChevronDown, ChevronUp
} from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose, DialogTrigger
} from "@/components/ui/dialog";
import { usePlayerStore } from '@/store/joueur-store';
import { useEvaluationStore, TestDefinition, TestResult } from '@/store/evaluation-store';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, Line, LineChart } from 'recharts';

export default function TestsDEvaluationPage() {
  const { toast } = useToast();
  const { players, __hydrated: playersHydrated } = usePlayerStore();
  const { tests, results, addOrUpdateTest, removeTest, setTests, setResults, __hydrated: evalHydrated } = useEvaluationStore();

  const [isClient, setIsClient] = useState(false);
  const [isDefinitionsOpen, setIsDefinitionsOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [testToDelete, setTestToDelete] = useState<TestDefinition | null>(null);
  const [currentTest, setCurrentTest] = useState<TestDefinition | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [testName, setTestName] = useState('');
  const [testUnit, setTestUnit] = useState('');
  const [testDescription, setTestDescription] = useState('');

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [currentResults, setCurrentResults] = useState<Record<string, { value: string, id: string }>>({});

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleEditClick = (test: TestDefinition | null) => {
    setCurrentTest(test);
    if (test) {
      setTestName(test.name);
      setTestUnit(test.unit);
      setTestDescription(test.description || '');
    } else {
      setTestName('');
      setTestUnit('');
      setTestDescription('');
    }
    setIsDefinitionsOpen(true);
  };

  const handleSaveTest = () => {
    if (!testName.trim() || !testUnit.trim()) {
      toast({ variant: 'destructive', title: 'Erreur', description: 'Le nom et l\'unité du test sont requis.' });
      return;
    }
    addOrUpdateTest({
      id: currentTest ? currentTest.id : Date.now().toString(),
      name: testName,
      unit: testUnit,
      description: testDescription,
    });
    toast({ title: 'Succès', description: `Test ${currentTest ? 'mis à jour' : 'créé'} avec succès.` });
    setIsDefinitionsOpen(false);
    setCurrentTest(null);
  };

  const handleDeleteClick = (test: TestDefinition) => {
    setTestToDelete(test);
    setIsDeleteAlertOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (testToDelete) {
      removeTest(testToDelete.id);
      toast({ title: 'Test supprimé', description: `Le test "${testToDelete.name}" a été supprimé.` });
      setIsDeleteAlertOpen(false);
      setTestToDelete(null);
    }
  };

  const handleResultChange = (playerId: string, testId: string, value: string) => {
    const newResults = { ...currentResults };
    newResults[`${playerId}-${testId}`] = { value, id: testId };
    setCurrentResults(newResults);
  };

  const handleSaveResults = () => {
    const resultsToSave: TestResult[] = Object.entries(currentResults)
      .map(([key, { value }]) => {
        const [playerId, testId] = key.split('-');
        const numericValue = parseFloat(value);
        if (!isNaN(numericValue)) {
          return { playerId, testId, date, value: numericValue };
        }
        return null;
      })
      .filter((r): r is TestResult => r !== null);

    if (resultsToSave.length === 0) {
      toast({ variant: 'destructive', title: 'Aucune donnée valide', description: 'Veuillez entrer des résultats numériques.' });
      return;
    }

    setResults(resultsToSave);
    toast({ title: 'Résultats enregistrés', description: `Les résultats pour le ${new Date(date).toLocaleDateString()} ont été sauvegardés.` });
    setCurrentResults({});
  };
  
  const getPlayerResultsForTest = (testId: string, playerId: string) => {
    return results
      .filter(r => r.testId === testId && r.playerId === playerId)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };
  
  const handleExport = () => {
    const data = { tests, results };
     if (tests.length === 0 && results.length === 0) {
      toast({ variant: 'destructive', title: "Aucune donnée", description: "Il n'y a aucune donnée à exporter." });
      return;
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'evaluation-tests-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.tests && data.results) {
          useEvaluationStore.setState({ tests: data.tests, results: data.results });
          toast({ title: 'Importation réussie' });
        } else {
          throw new Error('Format de fichier invalide');
        }
      } catch (error) {
        toast({ variant: 'destructive', title: 'Erreur d\'importation', description: (error as Error).message });
      }
    };
    reader.readAsText(file);
    if(e.target) e.target.value = '';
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
      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tests d'Évaluation</h1>
          <p className="text-muted-foreground">Créez des tests, enregistrez les résultats et suivez l'évolution des joueurs.</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
            <Button onClick={() => handleEditClick(null)}><FilePlus className="mr-2 h-4 w-4" />Nouveau Test</Button>
            <input type="file" ref={fileInputRef} onChange={handleImport} accept=".json" className="hidden" />
            <Button onClick={() => fileInputRef.current?.click()} variant="outline"><Upload className="mr-2 h-4 w-4" /> Importer</Button>
            <Button onClick={handleExport} variant="outline"><Download className="mr-2 h-4 w-4" /> Exporter</Button>
            <Button onClick={() => window.print()} variant="outline"><Printer className="mr-2 h-4 w-4" /> Imprimer</Button>
        </div>


        <Card>
          <CardHeader>
            <CardTitle>Saisie des Résultats</CardTitle>
            <CardDescription>Sélectionnez une date et entrez les performances de chaque joueur pour les tests définis.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4 items-end mb-6">
              <div className="grid gap-1.5">
                <Label htmlFor="evaluation-date">Date de l'évaluation</Label>
                <Input id="evaluation-date" type="date" value={date} onChange={e => setDate(e.target.value)} className="w-[180px]" />
              </div>
              <Button onClick={handleSaveResults} disabled={Object.keys(currentResults).length === 0}>
                <Save className="mr-2 h-4 w-4"/> Enregistrer les résultats du jour
              </Button>
            </div>
            
            {tests.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground border-2 border-dashed rounded-lg">
                    <p>Aucun test défini.</p>
                    <Button variant="link" onClick={() => handleEditClick(null)}>Créez votre premier test d'évaluation</Button>
                </div>
            ) : players.length === 0 ? (
                 <div className="text-center py-10 text-muted-foreground border-2 border-dashed rounded-lg">
                    <p>Aucun joueur dans votre liste.</p>
                    <Button variant="link" asChild><Link href="/fiche-info">Ajoutez des joueurs via la Fiche Info</Link></Button>
                </div>
            ) : (
                <div className="border rounded-md overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[250px] font-bold">Joueur</TableHead>
                        {tests.map(test => (
                          <TableHead key={test.id} className="text-center">
                              <div className="flex flex-col items-center">
                                  <span className="font-semibold">{test.name}</span>
                                  <span className="text-xs text-muted-foreground">({test.unit})</span>
                              </div>
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {players.map(player => (
                        <TableRow key={player.id}>
                          <TableCell className="font-medium">{player.prenom} {player.nom}</TableCell>
                          {tests.map(test => (
                            <TableCell key={test.id}>
                              <Input
                                type="number"
                                placeholder="Résultat..."
                                className="text-center min-w-[100px]"
                                value={currentResults[`${player.id}-${test.id}`]?.value ?? ''}
                                onChange={e => handleResultChange(player.id, test.id, e.target.value)}
                              />
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
            )}
          </CardContent>
        </Card>
        
        {tests.length > 0 && players.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Historique et Progression</CardTitle>
              <CardDescription>Consultez l'historique des performances de chaque joueur et visualisez leur progression.</CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="multiple" className="space-y-4">
                {tests.map(test => (
                  <Card key={test.id} className="overflow-hidden">
                    <Collapsible>
                      <CollapsibleTrigger asChild>
                        <div className="flex items-center justify-between p-4 bg-muted/50 cursor-pointer">
                          <h3 className="font-semibold text-lg flex items-center gap-2"><BarChart2 /> {test.name}</h3>
                          <div className="flex items-center gap-2">
                             <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleEditClick(test); }}><Pencil className="h-4 w-4" /></Button>
                             <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleDeleteClick(test); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                             <Button variant="ghost" size="icon" className="collapsible-chevron"><ChevronDown className="h-5 w-5"/></Button>
                          </div>
                        </div>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="p-4 space-y-6">
                          {players.map(player => {
                            const playerData = getPlayerResultsForTest(test.id, player.id);
                            if (playerData.length === 0) return null;
                            
                            const chartData = playerData.map(d => ({
                                date: new Date(d.date).toLocaleDateString('fr-FR'),
                                value: d.value
                            }));

                            return (
                              <div key={player.id} className="border rounded-lg p-4">
                                <h4 className="font-semibold mb-4">{player.prenom} {player.nom} - Progression</h4>
                                {playerData.length > 1 ? (
                                  <ResponsiveContainer width="100%" height={200}>
                                    <LineChart data={chartData}>
                                      <CartesianGrid strokeDasharray="3 3" />
                                      <XAxis dataKey="date" fontSize={12} />
                                      <YAxis fontSize={12} domain={['dataMin', 'dataMax']} />
                                      <RechartsTooltip contentStyle={{
                                        backgroundColor: 'hsl(var(--background))',
                                        borderColor: 'hsl(var(--border))'
                                      }}/>
                                      <Legend />
                                      <Line type="monotone" dataKey="value" name={test.unit} stroke="hsl(var(--primary))" strokeWidth={2} activeDot={{ r: 8 }} />
                                    </LineChart>
                                  </ResponsiveContainer>
                                ) : (
                                   <p className="text-sm text-muted-foreground">Données insuffisantes pour afficher un graphique de progression.</p>
                                )}
                                <Table className="mt-4">
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Date</TableHead>
                                      <TableHead className="text-right">Résultat ({test.unit})</TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {playerData.map((res, index) => (
                                      <TableRow key={index}>
                                        <TableCell>{new Date(res.date).toLocaleDateString('fr-FR')}</TableCell>
                                        <TableCell className="text-right font-medium">{res.value}</TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </div>
                            )
                          })}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </Card>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Dialog for adding/editing tests */}
      <Dialog open={isDefinitionsOpen} onOpenChange={setIsDefinitionsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{currentTest ? 'Modifier le Test' : 'Créer un Nouveau Test'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid gap-1.5">
              <Label htmlFor="test-name">Nom du test</Label>
              <Input id="test-name" value={testName} onChange={e => setTestName(e.target.value)} placeholder="Ex: Sprint 40m" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="test-unit">Unité de mesure</Label>
              <Input id="test-unit" value={testUnit} onChange={e => setTestUnit(e.target.value)} placeholder="Ex: secondes, cm, kg" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="test-description">Description (optionnel)</Label>
              <Input id="test-description" value={testDescription} onChange={e => setTestDescription(e.target.value)} placeholder="Décrire le protocole du test"/>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="ghost">Annuler</Button></DialogClose>
            <Button onClick={handleSaveTest}><Save className="mr-2 h-4 w-4" />{currentTest ? 'Sauvegarder' : 'Créer'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Alert for deleting a test */}
      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action supprimera le test "{testToDelete?.name}" et tous les résultats associés. Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} variant="destructive">Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <style jsx global>{`
        @media print {
            .no-print { display: none !important; }
            body { background-color: white !important; }
            main { padding: 0 !important; margin: 0 !important; }
            .card { border: none !important; box-shadow: none !important; }
        }
        .collapsible-chevron { transition: transform 0.2s; }
        [data-state='open'] .collapsible-chevron { transform: rotate(180deg); }
      `}</style>
    </>
  );
}
