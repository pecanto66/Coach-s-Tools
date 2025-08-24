
'use client';

import { useState, useEffect, ChangeEvent, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Download, Upload, Save, UserPlus, Trash2, Edit, ChevronLeft, ChevronRight, Loader2, User, RotateCw } from "lucide-react";
import Image from "next/image";
import { useToast } from '@/hooks/use-toast';
import { usePlayerStore, Player } from '@/store/joueur-store';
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

const formSchema = z.object({
  nom: z.string().min(1, "Le nom est requis."),
  prenom: z.string().min(1, "Le prénom est requis."),
  dateNaissance: z.string().min(1, "La date de naissance est requise."),
  club: z.string().optional(),
  categorie: z.string().optional(),
  poste: z.string().optional(),
  tel: z.string().optional(),
  email: z.string().email("Format d'email invalide.").optional().or(z.literal('')),
  adresse: z.string().optional(),
  photo: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

const categories = ["U7", "U9", "U11", "U13", "U15", "U17", "U20", "Sénior"];
const postes = [
  "Gardien de But", "Arrière Latéral Droit", "Arrière Latéral Gauche", 
  "Défenseur Central", "Milieu Défensif", "Milieu Central", "Milieu Offensif",
  "Ailier Droit", "Ailier Gauche", "Avant-Centre"
];

export default function FicheInfoPage() {
  const { toast } = useToast();
  const { players, addPlayer, updatePlayer, removePlayer, setPlayers, __hydrated } = usePlayerStore();
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [playerToDelete, setPlayerToDelete] = useState<Player | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nom: '', prenom: '', dateNaissance: '', club: '', categorie: '', 
      poste: '', tel: '', email: '', adresse: '', photo: ''
    }
  });

  const selectedPlayer = players.find(p => p.id === selectedPlayerId) || null;

  useEffect(() => {
    if (__hydrated && players.length > 0 && !selectedPlayerId) {
      setSelectedPlayerId(players[0].id);
    } else if (__hydrated && players.length === 0) {
      setSelectedPlayerId(null);
    }
  }, [__hydrated, players, selectedPlayerId]);
  
  useEffect(() => {
    if (selectedPlayer) {
      form.reset(selectedPlayer);
      setPhotoPreview(selectedPlayer.photo || null);
    } else {
      form.reset({ nom: '', prenom: '', dateNaissance: '', club: '', categorie: '', poste: '', tel: '', email: '', adresse: '', photo: '' });
      setPhotoPreview(null);
    }
  }, [selectedPlayer, form]);
  
  const handleSelectPlayer = (id: string) => {
    if (id === 'new') {
        setSelectedPlayerId(null);
    } else {
        setSelectedPlayerId(id);
    }
  };

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setPhotoPreview(dataUrl);
        form.setValue('photo', dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    if (selectedPlayer) {
      updatePlayer(selectedPlayer.id, { ...selectedPlayer, ...data });
      toast({ title: "Joueur mis à jour", description: `Les informations de ${data.prenom} ${data.nom} ont été sauvegardées.` });
    } else {
      const newPlayer = { ...data, id: Date.now().toString() };
      addPlayer(newPlayer);
      setSelectedPlayerId(newPlayer.id);
      toast({ title: "Joueur ajouté", description: `${data.prenom} ${data.nom} a été ajouté à la liste.` });
    }
    await new Promise(res => setTimeout(res, 300));
    setIsSubmitting(false);
  };

  const handleNavigation = (direction: 'prev' | 'next') => {
    const currentIndex = players.findIndex(p => p.id === selectedPlayerId);
    if (currentIndex === -1) return;
    const newIndex = direction === 'prev' ? (currentIndex - 1 + players.length) % players.length : (currentIndex + 1) % players.length;
    setSelectedPlayerId(players[newIndex].id);
  }

  const handleDeletePlayer = () => {
    if (playerToDelete) {
      const currentIndex = players.findIndex(p => p.id === playerToDelete.id);
      removePlayer(playerToDelete.id);
      toast({ title: "Joueur supprimé", description: `La fiche de ${playerToDelete.nom} a été supprimée.` });
      
      const nextPlayerIndex = players.length > 1 ? (currentIndex > 0 ? currentIndex - 1 : 0) : -1;
      if (nextPlayerIndex !== -1 && players[nextPlayerIndex]) {
          setSelectedPlayerId(players[nextPlayerIndex].id);
      } else {
          setSelectedPlayerId(null);
      }
      setPlayerToDelete(null);
    }
  };

  const handleExport = () => {
    if (players.length === 0) {
        toast({ variant: 'destructive', title: "Aucune donnée", description: "Il n'y a aucun joueur à exporter." });
        return;
    }
    const dataStr = JSON.stringify(players, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fiches-joueurs.json';
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exportation réussie", description: "Les données des joueurs ont été exportées." });
  };
  
  const handleImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target?.result;
            if (typeof text !== 'string') throw new Error("Format de fichier invalide.");
            
            const importedPlayers = JSON.parse(text);
            if (!Array.isArray(importedPlayers)) throw new Error("Le fichier JSON doit contenir un tableau.");

            setPlayers(importedPlayers);
            toast({ title: "Importation réussie", description: `${importedPlayers.length} joueurs ont été importés.`});
            if (importedPlayers.length > 0) {
              setSelectedPlayerId(importedPlayers[0].id);
            } else {
              setSelectedPlayerId(null);
            }

        } catch (error) {
            toast({ variant: 'destructive', title: "Erreur d'importation", description: (error as Error).message });
        } finally {
            if(event.target) event.target.value = '';
        }
    };
    reader.readAsText(file);
  };

  const handleResetData = () => {
    setPlayers([]);
    setSelectedPlayerId(null);
    setIsResetting(false);
    toast({
      title: "Données réinitialisées",
      description: "Toutes les fiches de joueurs ont été supprimées.",
    });
  };


  if (!__hydrated) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <>
      <AlertDialog open={!!playerToDelete} onOpenChange={(open) => !open && setPlayerToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible et supprimera la fiche de {playerToDelete?.prenom} {playerToDelete?.nom}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePlayer}>Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isResetting} onOpenChange={setIsResetting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Réinitialiser toutes les données ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible et supprimera toutes les fiches de joueurs.
              Pensez à exporter vos données si vous souhaitez les conserver.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleResetData}>
              Confirmer la réinitialisation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Fiches de Renseignements</h1>
        <p className="text-muted-foreground">Gérez les informations détaillées de chaque joueur.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sélection du Joueur</CardTitle>
          <div className="flex flex-wrap gap-2 items-center pt-2">
            <Select onValueChange={handleSelectPlayer} value={selectedPlayerId || 'new'}>
              <SelectTrigger className="w-full md:w-[300px]">
                <SelectValue placeholder="Sélectionnez un joueur ou créez-en un nouveau" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">
                    <span className='flex items-center gap-2'><UserPlus className='h-4 w-4'/>Nouveau Joueur</span>
                </SelectItem>
                {players.map(p => <SelectItem key={p.id} value={p.id}>{p.prenom} {p.nom}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="flex gap-1">
                <Button variant="outline" size="icon" onClick={() => handleNavigation('prev')} disabled={players.length < 2}><ChevronLeft/></Button>
                <Button variant="outline" size="icon" onClick={() => handleNavigation('next')} disabled={players.length < 2}><ChevronRight/></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
            <Button onClick={() => handleSelectPlayer('new')}><UserPlus className="mr-2 h-4 w-4" /> Ajouter</Button>
            <Button onClick={handleExport}><Download className="mr-2 h-4 w-4" /> Exporter</Button>
            <input type="file" ref={fileInputRef} onChange={handleImport} accept=".json" className="hidden" />
            <Button onClick={() => fileInputRef.current?.click()} variant="outline"><Upload className="mr-2 h-4 w-4" /> Importer</Button>
            <Button onClick={() => setIsResetting(true)} variant="destructive">
              <RotateCw className="mr-2 h-4 w-4" /> Réinitialiser
            </Button>
        </CardContent>
      </Card>
      
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <Card className="printable-card">
          <CardHeader>
            <CardTitle>{selectedPlayer ? `Modifier la fiche de ${selectedPlayer.prenom} ${selectedPlayer.nom}` : "Nouvelle Fiche Joueur"}</CardTitle>
            <CardDescription>Remplissez ou consultez les informations du joueur.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="w-full md:w-1/3 flex flex-col items-center gap-4">
                <div className="relative w-40 h-40 rounded-full overflow-hidden border-4 border-muted bg-background flex items-center justify-center">
                    {photoPreview ? (
                      <Image src={photoPreview} alt="Photo du joueur" layout="fill" objectFit="cover" />
                    ): (
                      <User className="w-20 h-20 text-muted-foreground" />
                    )}
                </div>
                <Input id="photo-upload" type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                <Button type="button" variant="outline" onClick={() => document.getElementById('photo-upload')?.click()}>
                  {photoPreview ? "Modifier l'image" : "Télécharger une image"}
                </Button>
              </div>
              
              <div className="w-full md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="nom">Nom</Label>
                  <Input id="nom" {...form.register('nom')} />
                  {form.formState.errors.nom && <p className="text-sm text-destructive">{form.formState.errors.nom.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="prenom">Prénom</Label>
                  <Input id="prenom" {...form.register('prenom')} />
                   {form.formState.errors.prenom && <p className="text-sm text-destructive">{form.formState.errors.prenom.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateNaissance">Date de naissance</Label>
                  <Input id="dateNaissance" type="date" {...form.register('dateNaissance')} />
                   {form.formState.errors.dateNaissance && <p className="text-sm text-destructive">{form.formState.errors.dateNaissance.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="club">Club</Label>
                  <Input id="club" {...form.register('club')} />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="categorie">Catégorie</Label>
                  <Select value={form.watch('categorie')} onValueChange={(val) => form.setValue('categorie', val)}>
                    <SelectTrigger id="categorie">
                      <SelectValue placeholder="Sélectionnez..." />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="poste">Poste</Label>
                  <Select value={form.watch('poste')} onValueChange={(val) => form.setValue('poste', val)}>
                    <SelectTrigger id="poste">
                      <SelectValue placeholder="Sélectionnez..." />
                    </SelectTrigger>
                    <SelectContent>
                      {postes.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="tel">Tél</Label>
                  <Input id="tel" type="tel" {...form.register('tel')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" {...form.register('email')} />
                   {form.formState.errors.email && <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>}
                </div>
                 <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="adresse">Adresse</Label>
                  <Textarea id="adresse" {...form.register('adresse')} />
                </div>
              </div>
            </div>
          </CardContent>
           <CardFooter className="flex justify-between">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (selectedPlayer ? <Edit className="mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />)}
              {selectedPlayer ? 'Sauvegarder les modifications' : 'Enregistrer le joueur'}
            </Button>
            {selectedPlayer && (
              <Button type="button" variant="destructive" onClick={() => setPlayerToDelete(selectedPlayer)}>
                <Trash2 className="mr-2 h-4 w-4" /> Supprimer la fiche
              </Button>
            )}
          </CardFooter>
        </Card>
      </form>
    </div>
    </>
  );
}

    