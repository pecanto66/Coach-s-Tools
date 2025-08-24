
'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { usePlayerStore } from '@/store/joueur-store';
import { Loader2, User, Users, ArrowLeft } from "lucide-react";
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ListeDesJoueursPage() {
  const { players, __hydrated } = usePlayerStore();

  if (!__hydrated) {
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
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Image</TableHead>
                  <TableHead>Nom & Prénom</TableHead>
                  <TableHead>Date de Naissance</TableHead>
                  <TableHead>Club</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>Poste</TableHead>
                  <TableHead>Tél</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Adresse</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {players.length > 0 ? (
                  players.map((player) => (
                    <TableRow key={player.id}>
                       <TableCell className="p-2">
                        <div className="w-12 h-12 mx-auto rounded-full overflow-hidden relative border-2 border-muted flex items-center justify-center bg-background">
                          {player.photo ? (
                            <Image
                              src={player.photo}
                              alt={`Photo de ${player.prenom} ${player.nom}`}
                              layout="fill"
                              objectFit="cover"
                            />
                          ) : (
                             <User className="w-6 h-6 text-muted-foreground"/>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{player.nom} {player.prenom}</TableCell>
                      <TableCell>{player.dateNaissance}</TableCell>
                      <TableCell>{player.club}</TableCell>
                      <TableCell>{player.categorie}</TableCell>
                      <TableCell>{player.poste}</TableCell>
                      <TableCell>{player.tel}</TableCell>
                      <TableCell>{player.email}</TableCell>
                      <TableCell>{player.adresse}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center">
                      Aucun joueur enregistré. Rendez-vous sur la "Fiche Info" pour en ajouter.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
