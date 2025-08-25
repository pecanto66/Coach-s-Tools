
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { usePlayerStore } from '@/store/joueur-store';
import { usePresenceStore, AttendanceStatus } from '@/store/presence-store';
import { Loader2, User, UserCheck, UserX, UserClock, ShieldQuestion, ChevronLeft, ChevronRight, Download, Upload, Printer } from "lucide-react";
import Image from 'next/image';
import { format, addDays, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const statusConfig: Record<AttendanceStatus, { label: string; icon: React.ElementType; color: string }> = {
  present: { label: 'Présent', icon: UserCheck, color: 'bg-emerald-500/20 text-emerald-700 border-emerald-500/30' },
  absent: { label: 'Absent', icon: UserX, color: 'bg-red-500/20 text-red-700 border-red-500/30' },
  justified: { label: 'Justifié', icon: ShieldQuestion, color: 'bg-blue-500/20 text-blue-700 border-blue-500/30' },
  late: { label: 'En retard', icon: UserClock, color: 'bg-amber-500/20 text-amber-700 border-amber-500/30' },
};

export default function FicheDePresencePage() {
  const { players, __hydrated: playersHydrated } = usePlayerStore();
  const { attendances, setAttendance, setAttendances, __hydrated: presenceHydrated } = usePresenceStore();
  const { toast } = useToast();
  
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const dateKey = format(selectedDate, 'yyyy-MM-dd');
  const dailyAttendances = attendances[dateKey] || {};

  const handleStatusChange = (playerId: string, status: AttendanceStatus) => {
    setAttendance(dateKey, playerId, status);
  };

  const attendanceSummary = useMemo(() => {
    const summary = { present: 0, absent: 0, justified: 0, late: 0, total: players.length };
    players.forEach(player => {
      const status = dailyAttendances[player.id];
      if (status) {
        summary[status]++;
      }
    });
    return summary;
  }, [dailyAttendances, players]);

  const handleDateChange = (direction: 'prev' | 'next') => {
    const newDate = direction === 'prev' ? subDays(selectedDate, 1) : addDays(selectedDate, 1);
    setSelectedDate(newDate);
  };
  
  const handleExport = () => {
    if (Object.keys(attendances).length === 0) {
      toast({ variant: 'destructive', title: "Aucune donnée", description: "Il n'y a aucune donnée de présence à exporter." });
      return;
    }
    const dataStr = JSON.stringify(attendances, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `presences_${format(new Date(), 'yyyy-MM-dd')}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exportation réussie", description: "Les données de présence ont été exportées." });
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') throw new Error("Format de fichier invalide.");
        const importedData = JSON.parse(text);
        // Add some basic validation if needed
        setAttendances(importedData);
        toast({ title: "Importation réussie", description: "Les données de présence ont été importées." });
      } catch (error) {
        toast({ variant: 'destructive', title: "Erreur d'importation", description: (error as Error).message });
      } finally {
        if(event.target) event.target.value = '';
      }
    };
    reader.readAsText(file);
  };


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
        <h1 className="text-3xl font-bold tracking-tight">Fiche de Présence</h1>
        <p className="text-muted-foreground">Marquez les joueurs présents, absents ou en retard pour chaque séance.</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap justify-between items-center gap-4">
             <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={() => handleDateChange('prev')}><ChevronLeft/></Button>
                <div className="text-center w-64">
                    <h2 className="text-xl font-semibold capitalize">{format(selectedDate, 'eeee dd MMMM yyyy', { locale: fr })}</h2>
                </div>
                <Button variant="outline" size="icon" onClick={() => handleDateChange('next')}><ChevronRight/></Button>
             </div>
             <div className="flex flex-wrap gap-2">
                <input type="file" id="import-presence" accept=".json" className="hidden" onChange={handleImport} />
                <Button variant="outline" onClick={() => document.getElementById('import-presence')?.click()}><Upload className="mr-2 h-4 w-4" />Importer</Button>
                <Button variant="outline" onClick={handleExport}><Download className="mr-2 h-4 w-4" />Exporter</Button>
                <Button variant="outline" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Imprimer</Button>
             </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 mb-6 text-center">
            <div className={cn("p-3 rounded-lg font-semibold", statusConfig.present.color)}>Présents: {attendanceSummary.present}</div>
            <div className={cn("p-3 rounded-lg font-semibold", statusConfig.absent.color)}>Absents: {attendanceSummary.absent}</div>
            <div className={cn("p-3 rounded-lg font-semibold", statusConfig.justified.color)}>Justifiés: {attendanceSummary.justified}</div>
            <div className={cn("p-3 rounded-lg font-semibold", statusConfig.late.color)}>En retard: {attendanceSummary.late}</div>
            <div className="p-3 rounded-lg font-semibold bg-muted text-muted-foreground border">Total: {attendanceSummary.total}</div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {players.length > 0 ? players.map(player => (
              <Card key={player.id} className={cn("transition-all", dailyAttendances[player.id] && statusConfig[dailyAttendances[player.id]].color )}>
                <CardContent className="p-4 flex flex-col gap-3">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full overflow-hidden relative border-2 border-muted bg-background shrink-0">
                      {player.photo ? (
                        <Image src={player.photo} alt={`Photo de ${player.prenom}`} layout="fill" objectFit="cover" />
                      ) : (
                        <User className="w-8 h-8 text-muted-foreground m-auto" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-lg">{player.prenom} {player.nom}</p>
                      <p className="text-sm text-muted-foreground">{player.poste || 'Non défini'}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.keys(statusConfig) as AttendanceStatus[]).map(status => {
                      const { label, icon: Icon } = statusConfig[status];
                      const isActive = dailyAttendances[player.id] === status;
                      return (
                        <Button 
                            key={status}
                            variant={isActive ? 'default' : 'outline'}
                            size="sm"
                            className={cn(isActive && statusConfig[status].color, 'justify-start')}
                            onClick={() => handleStatusChange(player.id, status)}
                        >
                            <Icon className="mr-2 h-4 w-4" /> {label}
                        </Button>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )) : (
              <div className="col-span-full h-40 text-center flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                <p className="font-semibold">Aucun joueur dans votre liste.</p>
                <p className="text-sm">Veuillez d'abord ajouter des joueurs dans le module "Fiche Info".</p>
                <Button asChild size="sm" className="mt-4">
                  <a href="/fiche-info">Ajouter un joueur</a>
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            background-color: white !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .printable-area {
            padding: 0;
            margin: 0;
          }
          .printable-area .grid > div,
          .printable-area .grid > .card {
            page-break-inside: avoid;
          }
          .card {
            border: 1px solid #e5e7eb !important;
            box-shadow: none !important;
          }
          .bg-emerald-500\/20 { background-color: rgba(16, 185, 129, 0.2) !important; }
          .bg-red-500\/20 { background-color: rgba(239, 68, 68, 0.2) !important; }
          .bg-blue-500\/20 { background-color: rgba(59, 130, 246, 0.2) !important; }
          .bg-amber-500\/20 { background-color: rgba(245, 158, 11, 0.2) !important; }
          .bg-muted { background-color: #f1f5f9 !important; }
        }
      `}</style>

    </div>
  );
}

