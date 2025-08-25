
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
import { ChevronDown, RotateCw, Trash2 } from "lucide-react"
import { usePlayerStore } from '@/store/joueur-store';
import { useEvaluationStore, TestData, TestCategory } from '@/store/evaluation-store';
import { useToast } from '@/hooks/use-toast';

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
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  const pageData = useMemo(() => {
    return allData[pageCategory] || [];
  }, [allData, pageCategory]);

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
    toast({title: "Réinitialisation", description: "Les données du tableau ont été effacées."});
  };
  
  const handleRowDelete = (id: string) => {
      const updatedData = pageData.filter(row => row.id !== id);
      setData(pageCategory, updatedData);
  };

  useEffect(() => {
    if (playersHydrated && evalHydrated) {
      const existingIds = new Set(pageData.map(d => d.playerId));
      const newPlayers = players
        .filter(p => !existingIds.has(p.id))
        .map(p => ({
          id: `${p.id}-${Date.now()}`,
          playerId: p.id,
          nom: p.nom,
          prenom: p.prenom,
          test1: '',
          date1: '',
          test2: '',
          date2: '',
          moyenne: '',
        }));

      if(newPlayers.length > 0) {
        setData(pageCategory, [...pageData, ...newPlayers]);
      }
    }
  }, [playersHydrated, evalHydrated, players, pageData, pageCategory, setData]);
  
  const calculatedData = useMemo(() => {
    return pageData.map(row => {
      const test1 = parseFloat(row.test1 as string);
      const test2 = parseFloat(row.test2 as string);
      let moyenne = '';
      if (!isNaN(test1) && !isNaN(test2)) {
        moyenne = ((test1 + test2) / 2).toFixed(2);
      }
      return { ...row, moyenne };
    })
    .filter(row => row.moyenne !== '') // Filter out rows without a valid average for ranking
    .sort((a, b) => parseFloat(b.moyenne) - parseFloat(a.moyenne));
  }, [pageData]);

  if (!isClient || !playersHydrated || !evalHydrated) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold tracking-tight">{pageTitle}</h1>
      
      <Card>
        <CardContent className="pt-6">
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
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium text-muted-foreground">Titre</label>
              <Input readOnly value={selectedTestTitle} placeholder="Titre du test..." />
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium text-muted-foreground">Test</label>
              <Input readOnly value={selectedTestOption} placeholder="Option sélectionnée..." />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Saisie des Résultats</CardTitle>
          <div className="flex justify-end">
             <Button variant="destructive" onClick={handleReset}><RotateCw className="mr-2 h-4 w-4" /> Réinitialiser</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">N°</TableHead>
                  <TableHead>Nom</TableHead>
                  <TableHead>Prénom</TableHead>
                  <TableHead>1er test</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>2ème test</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Moyenne</TableHead>
                  <TableHead className="w-[50px]">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageData.map((row, index) => (
                  <TableRow key={row.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.nom}</TableCell>
                    <TableCell>{row.prenom}</TableCell>
                    <TableCell>
                      <Input type="number" value={row.test1} onChange={(e) => handleInputChange(row.id, 'test1', e.target.value)} />
                    </TableCell>
                    <TableCell>
                      <Input type="date" value={row.date1} onChange={(e) => handleInputChange(row.id, 'date1', e.target.value)} />
                    </TableCell>
                    <TableCell>
                      <Input type="number" value={row.test2} onChange={(e) => handleInputChange(row.id, 'test2', e.target.value)} />
                    </TableCell>
                     <TableCell>
                      <Input type="date" value={row.date2} onChange={(e) => handleInputChange(row.id, 'date2', e.target.value)} />
                    </TableCell>
                    <TableCell>
                      <Input readOnly value={parseFloat(calculatedData.find(d => d.id === row.id)?.moyenne || '0').toFixed(2)} className="font-bold" />
                    </TableCell>
                    <TableCell>
                        <Button variant="ghost" size="icon" onClick={() => handleRowDelete(row.id)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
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
              <CardTitle>Classement des Moyennes</CardTitle>
              <CardDescription>Classement basé sur la moyenne des deux tests saisis.</CardDescription>
          </CardHeader>
          <CardContent>
              <Table>
                  <TableHeader>
                      <TableRow>
                          <TableHead className="w-[80px]">Classement</TableHead>
                          <TableHead>Nom & Prénom</TableHead>
                          <TableHead>Moyenne</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                    {calculatedData.map((item, index) => (
                        <TableRow key={item.id}>
                            <TableCell className="font-bold text-lg text-center">{index + 1}</TableCell>
                            <TableCell>{item.nom} {item.prenom}</TableCell>
                            <TableCell className="font-semibold">{item.moyenne}</TableCell>
                        </TableRow>
                    ))}
                    {calculatedData.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center h-24 text-muted-foreground">Aucune moyenne calculée pour le moment.</TableCell>
                        </TableRow>
                    )}
                  </TableBody>
              </Table>
          </CardContent>
           <CardFooter>
                <p className="text-sm text-muted-foreground">Total de {calculatedData.length} joueurs classés.</p>
           </CardFooter>
      </Card>

    </div>
  );
}
