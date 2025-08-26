
'use client';
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Download, Upload, Printer, RotateCw, Trash2, PlusCircle, ImagePlus, Edit } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import React from 'react';

type SeancePart = {
  id: number;
  type: 'PARTIE PREPARATOIRE' | 'PARTIE PRINCIPALE' | 'PARTIE FINALE';
  exercise?: string;
  objectifs: string;
  contenu: string;
  dosage: string;
  schema?: string;
  observations: string;
};

const exerciseNumbers = Array.from({ length: 10 }, (_, i) => (i + 1).toString());

export default function FicheDeSeancePage() {
  const [seanceParts, setSeanceParts] = useState<SeancePart[]>([
    { id: 1, type: 'PARTIE PREPARATOIRE', objectifs: '', contenu: '', dosage: '', observations: '' },
    { id: 2, type: 'PARTIE PRINCIPALE', exercise: '1', objectifs: '', contenu: '', dosage: '', observations: '' },
    { id: 3, type: 'PARTIE FINALE', objectifs: '', contenu: '', dosage: '', observations: '' },
  ]);

  const handleAddPart = (type: SeancePart['type']) => {
    const newPart: SeancePart = {
      id: Date.now(),
      type: type,
      objectifs: '',
      contenu: '',
      dosage: '',
      observations: '',
      ...(type === 'PARTIE PRINCIPALE' && { exercise: '1' }),
    };
    const lastIndex = findLastIndex(seanceParts, (p) => p.type === type);
    const newParts = [...seanceParts];
    if (lastIndex !== -1) {
      newParts.splice(lastIndex + 1, 0, newPart);
    } else {
        if (type === 'PARTIE PREPARATOIRE') newParts.unshift(newPart);
        else if (type === 'PARTIE FINALE') newParts.push(newPart);
        else { // for PARTIE PRINCIPALE if none exist
            const prepIndex = findLastIndex(newParts, p => p.type === 'PARTIE PREPARATOIRE');
            newParts.splice(prepIndex + 1, 0, newPart);
        }
    }
    setSeanceParts(newParts);
  };
  
  const handleRemovePart = (id: number) => {
    if (seanceParts.length > 1) {
      setSeanceParts(seanceParts.filter(p => p.id !== id));
    } else {
      alert("Vous ne pouvez pas supprimer la dernière partie de la séance.");
    }
  };

  const findLastIndex = <T,>(array: T[], predicate: (value: T, index: number, obj: T[]) => unknown): number => {
    let l = array.length;
    while (l--) {
      if (predicate(array[l], l, array)) return l;
    }
    return -1;
  };

  const handleAction = (action: string) => alert(`Fonctionnalité '${action}' à implémenter.`);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Fiche de Séance</h1>
        <p className="text-muted-foreground">Planifiez vos unités d'entraînement de football.</p>
      </div>

      <div className="flex flex-wrap gap-2 no-print">
        <Button onClick={() => handleAction('Modifier')}><Edit className="mr-2 h-4 w-4" /> Modifier</Button>
        <Button variant="destructive" onClick={() => handleAction('Supprimer')}><Trash2 className="mr-2 h-4 w-4" /> Supprimer la fiche</Button>
        <Button variant="destructive" onClick={() => handleAction('Réinitialiser')}><RotateCw className="mr-2 h-4 w-4" /> Réinitialiser</Button>
        <Button onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" /> Imprimer</Button>
        <Button onClick={() => handleAction('Exporter')}><Download className="mr-2 h-4 w-4" /> Exporter</Button>
        <Button onClick={() => handleAction('Importer')}><Upload className="mr-2 h-4 w-4" /> Importer</Button>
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
                  <TableHead className="w-[400px]">Objectifs</TableHead>
                  <TableHead className="w-[400px]">Contenu</TableHead>
                  <TableHead>Dosage</TableHead>
                  <TableHead>Schéma</TableHead>
                  <TableHead className="w-[400px]">Observations</TableHead>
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
                            <Button size="sm" onClick={() => handleAddPart(part.type)}>
                              <PlusCircle className="mr-2 h-4 w-4"/> Ajouter
                            </Button>
                          </TableCell>
                        </TableRow>
                      )}
                      <TableRow>
                        <TableCell className="font-medium align-top pt-4">
                           {part.type === 'PARTIE PRINCIPALE' && (
                            <div className="flex items-center gap-2">
                                <Label htmlFor={`exercise-${part.id}`}>Exercice</Label>
                                <Select defaultValue={part.exercise}>
                                  <SelectTrigger id={`exercise-${part.id}`} className="w-[80px]">
                                    <SelectValue/>
                                  </SelectTrigger>
                                  <SelectContent>
                                    {exerciseNumbers.map(num => <SelectItem key={num} value={num}>{num}</SelectItem>)}
                                  </SelectContent>
                                </Select>
                            </div>
                          )}
                        </TableCell>
                        <TableCell><Textarea placeholder="Objectifs..." className="min-h-[400px] w-[400px]" /></TableCell>
                        <TableCell><Textarea placeholder="Contenu..." className="min-h-[400px] w-[400px]" /></TableCell>
                        <TableCell>
                           <div className="flex items-center gap-2">
                                <Input type="text" placeholder="de..." className="w-16"/>
                                <span>à</span>
                                <Input type="text" placeholder="..." className="w-16"/>
                           </div>
                        </TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm" className="w-full h-full min-h-[100px] flex-col">
                            <ImagePlus className="h-6 w-6 mb-2" />
                            Ajouter Schéma
                          </Button>
                        </TableCell>
                        <TableCell><Textarea placeholder="Observations..." className="min-h-[400px] w-[400px]" /></TableCell>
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
