
'use client';

import React, { useState, useEffect, useMemo, ChangeEvent, useRef } from 'react';
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePlayerStore, Player } from '@/store/joueur-store';
import { usePresenceStore } from '@/store/presence-store';
import { Loader2, Download, Upload, Printer, ChevronLeft, ChevronRight, X } from "lucide-react";
import { format, getDaysInMonth, startOfMonth, addMonths, subMonths, setMonth, setYear } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const TOTAL_ROWS = 30;

export default function FicheDePresencePage() {
  const { players, __hydrated: playersHydrated } = usePlayerStore();
  const { attendances, setAttendance, setAttendances, manualNames, setManualName, __hydrated: presenceHydrated } = usePresenceStore();
  const { toast } = useToast();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isClient, setIsClient] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const todayKey = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const monthKey = format(currentDate, 'yyyy-MM');
  const monthlyAttendances = useMemo(() => attendances[monthKey] || {}, [attendances, monthKey]);

  const handleStatusChange = (playerId: string, day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateKey = format(date, 'yyyy-MM-dd');
    const isPresent = monthlyAttendances[playerId]?.[dateKey] || false;
    
    setAttendance(monthKey, playerId, dateKey, isPresent ? 'absent' : 'present'); 
  };
  
  const handleNameChange = (playerId: string, newName: string) => {
    setManualName(monthKey, playerId, newName);
  };


  const daysInMonth = getDaysInMonth(currentDate);
  const monthStart = startOfMonth(currentDate);

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => {
      const date = new Date(monthStart.getFullYear(), monthStart.getMonth(), i + 1);
      return {
          dayNumber: i + 1,
          dayName: format(date, 'EEE', { locale: fr }),
          dateKey: format(date, 'yyyy-MM-dd')
      };
  });

  const displayPlayers = useMemo(() => {
    const playerMap = new Map<string, Player>(players.map(p => [p.id, p]));
    const currentMonthManualNames = manualNames[monthKey] || {};

    const combinedList = players.map(p => ({
        ...p,
        displayName: currentMonthManualNames[p.id] !== undefined ? currentMonthManualNames[p.id] : `${p.prenom} ${p.nom}`,
    }));
    
    const existingIds = new Set(players.map(p => p.id));
    for (let i = 1; i <= TOTAL_ROWS; i++) {
        const manualId = `manual-${i}`;
        if (combinedList.length < TOTAL_ROWS && !existingIds.has(manualId)) {
            const displayName = currentMonthManualNames[manualId] !== undefined ? currentMonthManualNames[manualId] : '';
            if (players.length + Object.keys(currentMonthManualNames).filter(k => k.startsWith('manual-')).length < TOTAL_ROWS && displayName === '') {
                 if(combinedList.some(p=>p.id === manualId)) continue;
                 combinedList.push({ id: manualId, prenom: '', nom: '', dateNaissance:'', displayName: '' });
            } else if (displayName !== '') {
                 if(combinedList.some(p=>p.id === manualId)) continue;
                 combinedList.push({ id: manualId, prenom: '', nom: '', dateNaissance:'', displayName });
            }
        }
    }
    
    while(combinedList.length < TOTAL_ROWS) {
        const manualId = `manual-${combinedList.length + 1}`;
        if(!combinedList.some(p => p.id === manualId)){
           combinedList.push({ id: manualId, prenom: '', nom: '', dateNaissance:'', displayName: '' });
        }
    }

    return combinedList.slice(0, TOTAL_ROWS);
  }, [players, monthKey, manualNames]);

  const playerTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    displayPlayers.forEach(player => {
      const dailyStatuses = monthlyAttendances[player.id] || {};
      totals[player.id] = Object.values(dailyStatuses).filter(status => status === 'present').length;
    });
    return totals;
  }, [displayPlayers, monthlyAttendances]);


  const handleDateChange = (direction: 'prev' | 'next') => {
    setCurrentDate(direction === 'prev' ? subMonths(currentDate, 1) : addMonths(currentDate, 1));
  };
  
  const handleMonthSelect = (monthIndex: string) => {
    setCurrentDate(setMonth(currentDate, parseInt(monthIndex, 10)));
  };

  const handleYearSelect = (year: string) => {
    setCurrentDate(setYear(currentDate, parseInt(year, 10)));
  };

  const handleExport = () => {
    if (Object.keys(attendances).length === 0) {
      toast({ variant: 'destructive', title: "Aucune donnée", description: "Il n'y a aucune donnée de présence à exporter." });
      return;
    }
    const dataToExport = {
      attendances: get().attendances,
      manualNames: get().manualNames
    }
    const dataStr = JSON.stringify(dataToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `presences_${format(new Date(), 'yyyy-MM-dd')}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exportation réussie", description: "Les données de présence ont été exportées." });
  };

  const handleImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') throw new Error("Format de fichier invalide.");
        const importedData = JSON.parse(text);
        if (importedData.attendances) setAttendances(importedData.attendances);
        if (importedData.manualNames) usePresenceStore.setState({ manualNames: importedData.manualNames });
        
        toast({ title: "Importation réussie", description: "Les données de présence ont été importées." });
      } catch (error) {
        toast({ variant: 'destructive', title: "Erreur d'importation", description: (error as Error).message });
      } finally {
        if(fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };
  
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({length: 10}, (_, i) => currentYear - 5 + i);

  const { get } = usePresenceStore;

  if (!isClient || !playersHydrated || !presenceHydrated) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 printable-area">
      <div className="no-print">
        <h1 className="text-3xl font-bold tracking-tight">FICHE DE PRESENCE</h1>
        <p className="text-muted-foreground">Cochez la présence des joueurs pour chaque jour du mois.</p>
      </div>

      <Card>
        <CardHeader className="border-b">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={() => handleDateChange('prev')}><ChevronLeft/></Button>
                    <Select value={currentDate.getMonth().toString()} onValueChange={handleMonthSelect}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Mois" />
                        </SelectTrigger>
                        <SelectContent>
                            {Array.from({length: 12}).map((_, i) => (
                                <SelectItem key={i} value={i.toString()}>
                                    {format(new Date(2000, i), 'MMMM', { locale: fr })}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                     <Select value={currentDate.getFullYear().toString()} onValueChange={handleYearSelect}>
                        <SelectTrigger className="w-[120px]">
                            <SelectValue placeholder="Année" />
                        </SelectTrigger>
                        <SelectContent>
                            {yearOptions.map(year => (
                                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button variant="outline" size="icon" onClick={() => handleDateChange('next')}><ChevronRight/></Button>
                </div>
                <div className="flex flex-wrap gap-2">
                    <input type="file" ref={fileInputRef} id="import-presence" accept=".json" className="hidden" onChange={handleImport} />
                    <Button variant="outline" onClick={() => fileInputRef.current?.click()}><Upload className="mr-2 h-4 w-4" />Importer</Button>
                    <Button variant="outline" onClick={handleExport}><Download className="mr-2 h-4 w-4" />Exporter</Button>
                    <Button variant="outline" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Imprimer</Button>
                </div>
            </div>
        </CardHeader>
        <CardContent className="p-0">
            <div className="overflow-x-auto border-t">
                <Table className="min-w-max border-collapse">
                    <TableHeader>
                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead className="p-2 sticky left-0 bg-muted/50 z-20 w-[50px] border-r">N°</TableHead>
                            <TableHead className="p-2 sticky left-[50px] bg-muted/50 z-20 w-[250px] border-r">Nom & Prénom</TableHead>
                            <TableHead colSpan={daysInMonth} className="p-0 text-center border-b h-auto">
                                <div className="border-l py-2 font-semibold">Jours</div>
                            </TableHead>
                            <TableHead rowSpan={2} className="p-2 text-center align-bottom w-[80px] border-l bg-muted/50">Total</TableHead>
                        </TableRow>
                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead className="p-2 sticky left-0 bg-muted/50 z-20 w-[50px] border-r"></TableHead>
                            <TableHead className="p-2 sticky left-[50px] bg-muted/50 z-20 w-[250px] border-r font-semibold">Dates</TableHead>
                            {daysArray.map(day => (
                                <TableHead key={day.dayNumber} className={cn(
                                    "p-2 text-center border-l w-12",
                                    (day.dayName === 'sam' || day.dayName === 'dim') ? 'bg-muted' : '',
                                    day.dateKey === todayKey && 'bg-primary/20'
                                    )}>
                                    <div className="text-xs font-normal capitalize">{day.dayName}</div>
                                    <div className="font-bold">{day.dayNumber}</div>
                                </TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {displayPlayers.map((player, index) => (
                            <TableRow key={player.id} className="hover:bg-transparent">
                                <TableCell className="p-2 sticky left-0 bg-background z-10 w-[50px] border-r text-center">{index + 1}</TableCell>
                                <TableCell className="p-0 font-medium sticky left-[50px] bg-background z-10 w-[250px] border-r">
                                  <Input
                                    type="text"
                                    value={player.displayName}
                                    onChange={(e) => handleNameChange(player.id, e.target.value)}
                                    placeholder="Nom & Prénom..."
                                    className="border-none rounded-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring h-full p-2"
                                  />
                                </TableCell>
                                {daysArray.map(day => (
                                    <TableCell 
                                        key={day.dateKey} 
                                        className={cn(
                                            "p-0 text-center border-l w-12 h-12 cursor-pointer hover:bg-accent/80 transition-colors", 
                                            (day.dayName === 'sam' || day.dayName === 'dim') ? 'bg-muted/60' : '',
                                            monthlyAttendances[player.id]?.[day.dateKey] === 'present' ? 'bg-accent text-accent-foreground' : '',
                                            day.dateKey === todayKey && 'bg-primary/10'
                                        )} 
                                        onClick={() => handleStatusChange(player.id, day.dayNumber)}>
                                        {monthlyAttendances[player.id]?.[day.dateKey] === 'present' && <X className="w-5 h-5 mx-auto text-primary" />}
                                    </TableCell>
                                ))}
                                <TableCell className="p-2 text-center font-bold text-lg border-l bg-muted/50">{playerTotals[player.id] || 0}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </CardContent>
      </Card>

      <style jsx global>{`
        @media print {
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
          .printable-area {
            padding: 0;
            margin: 0;
          }
          .card {
            border: none !important;
            box-shadow: none !important;
          }
          .overflow-x-auto {
            overflow: visible !important;
          }
          .bg-muted, .bg-muted\\/50, .bg-muted\\/60 {
            background-color: #f1f5f9 !important;
          }
          .bg-accent {
            background-color: hsl(var(--accent)) !important;
          }
           .bg-primary\\/10 {
            background-color: hsla(var(--primary), 0.1) !important;
          }
          .bg-primary\\/20 {
            background-color: hsla(var(--primary), 0.2) !important;
          }
          .text-primary {
            color: hsl(var(--primary)) !important;
          }
          .sticky {
            position: static !important;
          }
          table, tr, td, th {
            page-break-inside: avoid !important;
          }
          .w-12 { width: 2.5rem !important; }
          input {
            border: none !important;
            box-shadow: none !important;
            background-color: transparent !important;
          }
          .border, .border-r, .border-l, .border-b {
            border-color: #e2e8f0 !important;
          }
          .table-header, .table-cell {
              padding: 0.5rem !important;
          }
          body, .table {
            font-size: 10px;
          }
        }
      `}</style>
    </div>
  );
}

    