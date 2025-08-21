'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Download, Upload, Save, UserPlus, Trash2, Search, Edit } from "lucide-react";
import Image from "next/image";

const categories = ["U7", "U9", "U11", "U13", "U15", "U17", "U20"];
const postes = [
  "GB", "Arrière latérale droit", "Arrière latérale gauche", 
  "Défenseur Central", "Milieu défensif", "Milieu offensif",
  "Ailier droit", "Ailier gauche", "Avant centre"
];

export default function FicheInfoPage() {
  
  // Placeholder functions for actions
  const handleAction = (action: string) => alert(`Fonctionnalité '${action}' à implémenter.`);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Fiches de Renseignements</h1>
        <p className="text-muted-foreground">Gérez les informations détaillées de chaque joueur.</p>
      </div>
      
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => handleAction('Ajouter')}><UserPlus className="mr-2 h-4 w-4" /> Ajouter</Button>
        <Button onClick={() => handleAction('Sauvegarder')} variant="default"><Save className="mr-2 h-4 w-4" /> Sauvegarder</Button>
        <Button onClick={() => handleAction('Modifier')} variant="outline"><Edit className="mr-2 h-4 w-4" /> Modifier</Button>
        <Button onClick={() => handleAction('Supprimer')} variant="destructive"><Trash2 className="mr-2 h-4 w-4" /> Supprimer</Button>
        <Button onClick={() => handleAction('Chercher')} variant="secondary"><Search className="mr-2 h-4 w-4" /> Chercher</Button>
        <Button onClick={() => handleAction('Exporter')}><Download className="mr-2 h-4 w-4" /> Exporter</Button>
        <Button onClick={() => handleAction('Importer')}><Upload className="mr-2 h-4 w-4" /> Importer</Button>
      </div>

      <Card className="printable-card">
        <CardHeader>
          <CardTitle>Fiche Joueur</CardTitle>
          <CardDescription>Remplissez ou consultez les informations du joueur.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-full md:w-1/3 flex flex-col items-center gap-4">
              <div className="relative w-40 h-40 rounded-full overflow-hidden border-4 border-muted">
                 <Image src="https://placehold.co/160x160.png" alt="Photo du joueur" layout="fill" objectFit="cover" data-ai-hint="player portrait" />
              </div>
              <Button variant="outline">Télécharger une image</Button>
            </div>
            
            <div className="w-full md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="nom">Nom</Label>
                <Input id="nom" placeholder="Dupont" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prenom">Prénom</Label>
                <Input id="prenom" placeholder="Jean" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date-naissance">Date de naissance</Label>
                <Input id="date-naissance" type="date" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="club">Club</Label>
                <Input id="club" placeholder="FC Ville" />
              </div>
               <div className="space-y-2">
                <Label htmlFor="categorie">Catégorie</Label>
                <Select>
                  <SelectTrigger id="categorie">
                    <SelectValue placeholder="Sélectionnez une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="poste">Poste</Label>
                <Select>
                  <SelectTrigger id="poste">
                    <SelectValue placeholder="Sélectionnez un poste" />
                  </SelectTrigger>
                  <SelectContent>
                    {postes.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
               <div className="space-y-2">
                <Label htmlFor="tel">Tél</Label>
                <Input id="tel" type="tel" placeholder="06 12 34 56 78" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="jean.dupont@email.com" />
              </div>
               <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="adresse">Adresse</Label>
                <Textarea id="adresse" placeholder="123 Rue du Stade, 75000 Paris" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
