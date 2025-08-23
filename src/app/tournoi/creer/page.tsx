
'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, PlusCircle, Trophy, Crown } from 'lucide-react';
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
import { useToast } from '@/hooks/use-toast';

type Team = {
  id: number;
  name: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
};

type Match = {
  id: number;
  team1: string;
  team2: string;
  score1: number | null;
  score2: number | null;
};

type Group = {
  id: number;
  name: string;
  teams: Team[];
  matches: Match[];
};

type PlayerScore = {
  playerName: string;
  goals: number;
};

export default function CreerTournoiPage() {
  const { toast } = useToast();
  const [groups, setGroups] = useState<Group[]>([]);
  const [newGroupName, setNewGroupName] = useState('');
  const [newTeamNames, setNewTeamNames] = useState<{ [key: number]: string }>({});
  const [bestScorer, setBestScorer] = useState<PlayerScore>({ playerName: '', goals: 0 });

  const addGroup = () => {
    if (newGroupName.trim() === '') {
      toast({ variant: 'destructive', title: 'Erreur', description: 'Le nom du groupe ne peut pas être vide.' });
      return;
    }
    const newGroup: Group = {
      id: Date.now(),
      name: newGroupName.trim(),
      teams: [],
      matches: [],
    };
    setGroups([...groups, newGroup]);
    setNewGroupName('');
  };

  const removeGroup = (groupId: number) => {
    setGroups(groups.filter((group) => group.id !== groupId));
  };

  const addTeam = (groupId: number) => {
    const teamName = newTeamNames[groupId]?.trim();
    if (!teamName) {
      toast({ variant: 'destructive', title: 'Erreur', description: "Le nom de l'équipe ne peut pas être vide." });
      return;
    }
    const updatedGroups = groups.map((group) => {
      if (group.id === groupId) {
        if (group.teams.find(t => t.name.toLowerCase() === teamName.toLowerCase())) {
          toast({ variant: 'destructive', title: 'Erreur', description: 'Cette équipe existe déjà dans le groupe.' });
          return group;
        }
        const newTeam: Team = {
          id: Date.now(), name: teamName, played: 0, wins: 0, draws: 0, losses: 0,
          goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0
        };
        const updatedTeams = [...group.teams, newTeam];
        const updatedMatches = generateMatches(updatedTeams);
        return { ...group, teams: updatedTeams, matches: updatedMatches };
      }
      return group;
    });
    setGroups(updatedGroups);
    setNewTeamNames({ ...newTeamNames, [groupId]: '' });
  };

  const removeTeam = (groupId: number, teamId: number) => {
    const updatedGroups = groups.map((group) => {
      if (group.id === groupId) {
        const updatedTeams = group.teams.filter((team) => team.id !== teamId);
        const updatedMatches = generateMatches(updatedTeams);
        return { ...group, teams: updatedTeams, matches: updatedMatches };
      }
      return group;
    });
    setGroups(updatedGroups);
  };

  const generateMatches = (teams: Team[]): Match[] => {
    const matches: Match[] = [];
    for (let i = 0; i < teams.length; i++) {
      for (let j = i + 1; j < teams.length; j++) {
        matches.push({ id: Date.now() + i + j, team1: teams[i].name, team2: teams[j].name, score1: null, score2: null });
      }
    }
    return matches;
  };
  
  const handleScoreChange = (groupId: number, matchId: number, team: 'score1' | 'score2', value: string) => {
    const score = value === '' ? null : parseInt(value, 10);
    const updatedGroups = groups.map(group => {
        if (group.id === groupId) {
            const updatedMatches = group.matches.map(match => 
                match.id === matchId ? { ...match, [team]: isNaN(score!) ? null : score } : match
            );
            return { ...group, matches: updatedMatches };
        }
        return group;
    });
    setGroups(updatedGroups);
  };

  const calculateStandings = (group: Group): Team[] => {
    let teams = group.teams.map(t => ({ ...t, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0 }));
    
    group.matches.forEach(match => {
        if (match.score1 !== null && match.score2 !== null) {
            const team1 = teams.find(t => t.name === match.team1);
            const team2 = teams.find(t => t.name === match.team2);

            if (team1 && team2) {
                team1.played++;
                team2.played++;
                team1.goalsFor += match.score1;
                team2.goalsFor += match.score2;
                team1.goalsAgainst += match.score2;
                team2.goalsAgainst += match.score1;
                team1.goalDifference = team1.goalsFor - team1.goalsAgainst;
                team2.goalDifference = team2.goalsFor - team2.goalsAgainst;

                if (match.score1 > match.score2) {
                    team1.wins++;
                    team2.losses++;
                    team1.points += 3;
                } else if (match.score1 < match.score2) {
                    team2.wins++;
                    team1.losses++;
                    team2.points += 3;
                } else {
                    team1.draws++;
                    team2.draws++;
                    team1.points++;
                    team2.points++;
                }
            }
        }
    });

    return teams.sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
        if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
        return a.name.localeCompare(b.name);
    });
  };

  const memoizedStandings = useMemo(() => {
    const standings: { [key: number]: Team[] } = {};
    groups.forEach(group => {
        standings[group.id] = calculateStandings(group);
    });
    return standings;
  }, [groups]);


  return (
    <div className="container mx-auto py-8 flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Création de Tournoi</h1>
        <p className="text-muted-foreground">Ajoutez des groupes, des équipes et gérez les matchs.</p>
      </div>
      
      <Card>
          <CardHeader>
              <CardTitle>Ajouter un Groupe</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
              <Input
                  placeholder="Nom du groupe (ex: Groupe A)"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addGroup()}
              />
              <Button onClick={addGroup}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Ajouter Groupe
              </Button>
          </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Crown className="text-yellow-500"/> Meilleur Buteur</CardTitle>
          <CardDescription>Indiquez le joueur ayant marqué le plus de buts dans le tournoi.</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-4 items-end">
            <div className="flex-1">
              <label htmlFor="scorer-name" className="text-sm font-medium">Nom du joueur</label>
              <Input id="scorer-name" value={bestScorer.playerName} onChange={(e) => setBestScorer({...bestScorer, playerName: e.target.value})} placeholder="ex: Kylian Mbappé" />
            </div>
            <div className="w-32">
              <label htmlFor="scorer-goals" className="text-sm font-medium">Buts</label>
              <Input id="scorer-goals" type="number" value={bestScorer.goals} onChange={(e) => setBestScorer({...bestScorer, goals: parseInt(e.target.value) || 0})} placeholder="ex: 8" />
            </div>
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-2">
        {groups.map((group) => (
          <Card key={group.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2"><Trophy/> {group.name}</CardTitle>
                <CardDescription>Gérez les équipes et les matchs du groupe.</CardDescription>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4" /></Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Cette action est irréversible et supprimera le groupe "{group.name}" et toutes ses données.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction onClick={() => removeGroup(group.id)}>Supprimer</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <h4 className="font-medium">Équipes</h4>
                <div className="flex gap-2">
                  <Input 
                    placeholder="Nom de l'équipe" 
                    value={newTeamNames[group.id] || ''} 
                    onChange={e => setNewTeamNames({...newTeamNames, [group.id]: e.target.value})}
                    onKeyPress={(e) => e.key === 'Enter' && addTeam(group.id)}
                  />
                  <Button onClick={() => addTeam(group.id)}><PlusCircle className="h-4 w-4" /></Button>
                </div>
                <ul className="space-y-1 pl-4 list-disc">
                  {group.teams.map(team => (
                    <li key={team.id} className="flex items-center justify-between">
                      <span>{team.name}</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeTeam(group.id, team.id)}>
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>

              {group.matches.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium">Matchs</h4>
                  <div className="space-y-2">
                    {group.matches.map(match => (
                      <div key={match.id} className="flex items-center justify-between gap-2 p-2 rounded-md border">
                        <span className="flex-1 text-right">{match.team1}</span>
                        <Input type="number" className="w-16 h-8 text-center" value={match.score1 ?? ''} onChange={e => handleScoreChange(group.id, match.id, 'score1', e.target.value)} />
                        <span>-</span>
                        <Input type="number" className="w-16 h-8 text-center" value={match.score2 ?? ''} onChange={e => handleScoreChange(group.id, match.id, 'score2', e.target.value)} />
                        <span className="flex-1 text-left">{match.team2}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {group.teams.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium">Classement</h4>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="p-2">#</TableHead>
                          <TableHead className="p-2">Équipe</TableHead>
                          <TableHead className="p-2 text-center">Pts</TableHead>
                          <TableHead className="p-2 text-center">J</TableHead>
                          <TableHead className="p-2 text-center">G</TableHead>
                          <TableHead className="p-2 text-center">N</TableHead>
                          <TableHead className="p-2 text-center">P</TableHead>
                          <TableHead className="p-2 text-center">BP</TableHead>
                          <TableHead className="p-2 text-center">BC</TableHead>
                          <TableHead className="p-2 text-center">Diff</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                         {memoizedStandings[group.id]?.map((team, index) => (
                           <TableRow key={team.id}>
                              <TableCell className="p-2 font-medium">{index + 1}</TableCell>
                              <TableCell className="p-2">{team.name}</TableCell>
                              <TableCell className="p-2 text-center font-bold">{team.points}</TableCell>
                              <TableCell className="p-2 text-center">{team.played}</TableCell>
                              <TableCell className="p-2 text-center">{team.wins}</TableCell>
                              <TableCell className="p-2 text-center">{team.draws}</TableCell>
                              <TableCell className="p-2 text-center">{team.losses}</TableCell>
                              <TableCell className="p-2 text-center">{team.goalsFor}</TableCell>
                              <TableCell className="p-2 text-center">{team.goalsAgainst}</TableCell>
                              <TableCell className="p-2 text-center">{team.goalDifference}</TableCell>
                           </TableRow>
                         ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

