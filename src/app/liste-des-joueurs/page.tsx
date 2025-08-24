
'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { usePlayerStore } from '@/store/joueur-store';
import { Loader2, User, Users, ArrowLeft, Edit } from "lucide-react";
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function ListeDesJoueursPage() {
  const { players, __hydrated } = usePlayerStore();
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient || !__hydrated) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Liste des Joueurs</h1>
          <p className="text-muted-foreground">Consultez ici la liste complète de tous les joueurs enregistrés.</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/fiche-info">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour à la Fiche Info
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Users /> Effectif ({players.length})</CardTitle>
          <CardDescription>
            Voici les détails de chaque joueur que vous avez ajouté dans le module Fiche Info.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {players.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {players.map((player) => (
                <Card key={player.id} className="flex flex-col">
                  <CardHeader className="flex-row gap-4 items-center">
                    <div className="w-16 h-16 rounded-full overflow-hidden relative border-2 border-muted flex items-center justify-center bg-background shrink-0">
                      {player.photo ? (
                        <Image
                          src={player.photo}
                          alt={`Photo de ${player.prenom} ${player.nom}`}
                          layout="fill"
                          objectFit="cover"
                        />
                      ) : (
                         <User className="w-8 h-8 text-muted-foreground"/>
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-xl">{player.prenom} {player.nom}</CardTitle>
                      <CardDescription>{player.poste || 'Poste non défini'}</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm flex-grow">
                     <p><span className="font-semibold">Naissance:</span> {player.dateNaissance}</p>
                     <p><span className="font-semibold">Catégorie:</span> {player.categorie || 'N/A'}</p>
                     <p><span className="font-semibold">Club:</span> {player.club || 'N/A'}</p>
                     <p><span className="font-semibold">Tél:</span> {player.tel || 'N/A'}</p>
                     <p><span className="font-semibold">Email:</span> {player.email || 'N/A'}</p>
                     <p><span className="font-semibold">Adresse:</span> {player.adresse || 'N/A'}</p>
                  </CardContent>
                  <CardContent>
                     <Button className="w-full" variant="secondary" onClick={() => router.push(`/fiche-info?id=${player.id}`)}>
                        <Edit className="mr-2 h-4 w-4"/>
                        Modifier
                     </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="h-24 text-center flex items-center justify-center text-muted-foreground">
              Aucun joueur enregistré. Rendez-vous sur la "Fiche Info" pour en ajouter.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
