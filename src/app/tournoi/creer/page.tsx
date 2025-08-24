
'use client';

import { useState, useMemo, ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, PlusCircle, Trophy, Crown, UserPlus, Download, Upload, RotateCw, Loader2 } from 'lucide-react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

// --- Types ---
type Player = {
  id: number;
  name: string;
  position: string;
  goals: number;
};

type Team = {
  id: number;
  name: string;
  players: Player[];
  // Standing properties are calculated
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

type TournamentData = {
  groups: Group[];
};

const POSITIONS = [
  "Gardien de but", "Arrière droit", "Arrière gauche", "Défenseur central", 
  "Milieu défensif", "Milieu offensif", "Ailier droit", "Ailier gauche", "Attaquant central"
];
const GOALS_OPTIONS = Array.from({ length: 21 }, (_, i) => i); // 0-20

// --- Component ---
export default function CreerTournoiPage() {
  const { toast } = useToast();
  const [groups, setGroups] = useState<Group[]>([]);
  const [newGroupName, setNewGroupName] = useState('');
  const [newTeamNames, setNewTeamNames] = useState<{ [key: number]: string }>({});
  const [newPlayer, setNewPlayer] = useState<{ [teamId: number]: { name: string; position: string } }>({});
  const [isLoading, setIsLoading] = useState(false);

  // --- Data Management ---
  const handleExport = () => {
    const data: TournamentData = { groups };
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tournoi_data.json";
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Succès", description: "Les données du tournoi ont été exportées." });
  };

  const handleImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') {
          throw new Error("Le fichier est invalide.");
        }
        const data: TournamentData = JSON.parse(text);
        if (data.groups && Array.isArray(data.groups)) {
          setGroups(data.groups);
          toast({ title: "Succès", description: "Les données du tournoi ont été importées." });
        } else {
          throw new Error("Format de données invalide.");
        }
      } catch (error) {
        console.error("Import failed:", error);
        toast({ variant: 'destructive', title: 'Erreur d\'importation', description: (error as Error).message });
      } finally {
        if (event.target) {
            event.target.value = '';
        }
        setIsLoading(false);
      }
    };
    reader.readAsText(file);
  };
  
  const handleReset = () => {
    setGroups([]);
    setNewGroupName('');
    setNewTeamNames({});
    setNewPlayer({});
    toast({ title: "Réinitialisation", description: "Toutes les données du tournoi ont été effacées." });
  };

  // --- Group Management ---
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

  // --- Team Management ---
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
          id: Date.now(), name: teamName, players: [], played: 0, wins: 0, draws: 0, losses: 0,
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
  
  // --- Player Management ---
  const addPlayer = (groupId: number, teamId: number) => {
    const playerInfo = newPlayer[teamId];
    if (!playerInfo || !playerInfo.name.trim() || !playerInfo.position) {
        toast({ variant: 'destructive', title: 'Erreur', description: 'Le nom et la position du joueur sont requis.' });
        return;
    }
    const updatedGroups = groups.map(group => {
        if (group.id === groupId) {
            const updatedTeams = group.teams.map(team => {
                if (team.id === teamId) {
                    const newPlayerEntry: Player = { id: Date.now(), name: playerInfo.name.trim(), position: playerInfo.position, goals: 0 };
                    return { ...team, players: [...team.players, newPlayerEntry] };
                }
                return team;
            });
            return { ...group, teams: updatedTeams };
        }
        return group;
    });
    setGroups(updatedGroups);
    setNewPlayer({ ...newPlayer, [teamId]: { name: '', position: '' } });
  };
  
  const removePlayer = (groupId: number, teamId: number, playerId: number) => {
      setGroups(groups.map(g => g.id === groupId ? { ...g, teams: g.teams.map(t => t.id === teamId ? {...t, players: t.players.filter(p => p.id !== playerId)} : t) } : g));
  };
  
  const handlePlayerChange = (groupId: number, teamId: number, playerId: number, field: 'goals' | 'position', value: string | number) => {
    setGroups(groups.map(g => g.id === groupId ? { ...g, teams: g.teams.map(t => t.id === teamId ? { ...t, players: t.players.map(p => p.id === playerId ? { ...p, [field]: value } : p) } : t) } : g));
  };

  // --- Match & Standings Logic ---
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

  const getTopScorers = (players: Player[], count: number = 1) => {
    return players
      .filter(p => p.goals > 0)
      .sort((a, b) => b.goals - a.goals)
      .slice(0, count);
  };
  
  const tournamentTopScorer = useMemo(() => {
      const allPlayers = groups.flatMap(g => g.teams.flatMap(t => t.players));
      return getTopScorers(allPlayers)[0];
  }, [groups]);


  return (
    <div className="container mx-auto py-8 flex flex-col gap-8">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Création de Tournoi</h1>
            <p className="text-muted-foreground">Ajoutez des groupes, des équipes et gérez les matchs.</p>
        </div>
        <div className="flex flex-wrap gap-2">
            <Button onClick={handleExport} variant="outline"><Download className="mr-2 h-4 w-4" />Exporter</Button>
            <Button asChild variant="outline">
                <label htmlFor="import-file" className="cursor-pointer inline-flex items-center justify-center gap-2">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                    Importer
                    <input type="file" id="import-file" accept=".json" className="sr-only" onChange={handleImport} disabled={isLoading} />
                </label>
            </Button>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive"><RotateCw className="mr-2 h-4 w-4" />Réinitialiser</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Réinitialiser toutes les données ?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Cette action est irréversible et effacera tous les groupes, équipes, joueurs et scores.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={handleReset}>Confirmer</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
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

      {tournamentTopScorer && (
        <Card className="border-amber-500 border-2 bg-amber-500/10">
            <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400"><Crown/> Meilleur Buteur du Tournoi</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-xl">
                    <span className="font-bold">{tournamentTopScorer.name}</span> avec <span className="font-bold">{tournamentTopScorer.goals}</span> buts
                </p>
            </CardContent>
        </Card>
      )}

      <div className="grid gap-8 lg:grid-cols-1">
        {groups.map((group) => {
            const groupPlayers = group.teams.flatMap(t => t.players);
            const groupTopScorer = getTopScorers(groupPlayers)[0];

            return (
            <Card key={group.id} className="overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between bg-muted/50 p-4">
                    <CardTitle className="flex items-center gap-3"><Trophy/> {group.name}</CardTitle>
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
                <CardContent className="p-4 space-y-6">
                    <div className="grid gap-6 xl:grid-cols-2">
                        {/* --- Teams & Players Column --- */}
                        <div className="space-y-4">
                            <h4 className="font-bold text-lg">Équipes & Joueurs</h4>
                            <div className="flex gap-2">
                                <Input 
                                    placeholder="Nom de l'équipe" 
                                    value={newTeamNames[group.id] || ''} 
                                    onChange={e => setNewTeamNames({...newTeamNames, [group.id]: e.target.value})}
                                    onKeyPress={(e) => e.key === 'Enter' && addTeam(group.id)}
                                />
                                <Button onClick={() => addTeam(group.id)}><PlusCircle className="h-4 w-4" /></Button>
                            </div>
                            <Accordion type="multiple" className="w-full">
                                {group.teams.map(team => (
                                    <AccordionItem value={`team-${team.id}`} key={team.id}>
                                        <AccordionTrigger className="font-medium hover:no-underline text-base">
                                            <div className="flex justify-between items-center w-full pr-2">
                                                <span>{team.name}</span>
                                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); removeTeam(group.id, team.id); }}>
                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent className="space-y-4 pt-2">
                                            {/* Add Player Form */}
                                            <div className="flex gap-2 items-end p-2 border rounded-md bg-background">
                                                <div className="flex-1 space-y-1">
                                                    <label className="text-xs text-muted-foreground">Nom du joueur</label>
                                                    <Input placeholder="Nom" value={newPlayer[team.id]?.name || ''} 
                                                        onChange={(e) => setNewPlayer({...newPlayer, [team.id]: { ...newPlayer[team.id], name: e.target.value }})}
                                                    />
                                                </div>
                                                <div className="w-[150px] space-y-1">
                                                    <label className="text-xs text-muted-foreground">Poste</label>
                                                    <Select value={newPlayer[team.id]?.position || ''} onValueChange={(val) => setNewPlayer({...newPlayer, [team.id]: { ...newPlayer[team.id], position: val }})}>
                                                        <SelectTrigger><SelectValue placeholder="Poste" /></SelectTrigger>
                                                        <SelectContent>
                                                            {POSITIONS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <Button size="icon" onClick={() => addPlayer(group.id, team.id)}><UserPlus className="h-4 w-4"/></Button>
                                            </div>
                                            {/* Player List */}
                                            {team.players.map(player => (
                                                <div key={player.id} className="flex items-center justify-between gap-2 p-2 rounded-md border">
                                                    <div className="flex-1 font-medium">{player.name}</div>
                                                    <div className="w-[150px]">
                                                        <Select value={player.position} onValueChange={(val) => handlePlayerChange(group.id, team.id, player.id, 'position', val)}>
                                                            <SelectTrigger className="h-8"><SelectValue /></SelectTrigger>
                                                            <SelectContent>
                                                                {POSITIONS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <div className="w-24">
                                                        <Select value={player.goals.toString()} onValueChange={(val) => handlePlayerChange(group.id, team.id, player.id, 'goals', parseInt(val))}>
                                                          <SelectTrigger className="h-8"><SelectValue/></SelectTrigger>
                                                          <SelectContent>
                                                              {GOALS_OPTIONS.map(g => <SelectItem key={g} value={g.toString()}>{g} Buts</SelectItem>)}
                                                          </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removePlayer(group.id, team.id, player.id)}>
                                                        <Trash2 className="h-3 w-3 text-destructive" />
                                                    </Button>
                                                </div>
                                            ))}
                                            {team.players.length === 0 && <p className="text-xs text-muted-foreground text-center py-2">Aucun joueur ajouté.</p>}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                             {group.teams.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Aucune équipe ajoutée.</p>}
                        </div>
                        {/* --- Matches & Standings Column --- */}
                        <div className="space-y-6">
                            {group.matches.length > 0 && (
                                <div className="space-y-2">
                                <h4 className="font-bold text-lg">Matchs</h4>
                                <div className="space-y-2">
                                    {group.matches.map(match => (
                                    <div key={match.id} className="flex items-center justify-between gap-2 p-2 rounded-md border bg-background">
                                        <span className="flex-1 text-right font-medium">{match.team1}</span>
                                        <Input type="number" min="0" className="w-16 h-8 text-center" value={match.score1 ?? ''} onChange={e => handleScoreChange(group.id, match.id, 'score1', e.target.value)} />
                                        <span>-</span>
                                        <Input type="number" min="0" className="w-16 h-8 text-center" value={match.score2 ?? ''} onChange={e => handleScoreChange(group.id, match.id, 'score2', e.target.value)} />
                                        <span className="flex-1 text-left font-medium">{match.team2}</span>
                                    </div>
                                    ))}
                                </div>
                                </div>
                            )}
                            
                            {group.teams.length > 0 && (
                                <div className="space-y-2">
                                <h4 className="font-bold text-lg">Classement</h4>
                                <div className="overflow-x-auto rounded-md border">
                                    <Table>
                                    <TableHeader>
                                        <TableRow>
                                        <TableHead className="p-2 w-[20px] text-center">#</TableHead>
                                        <TableHead className="p-2">Équipe</TableHead>
                                        <TableHead className="p-2 text-center">Pts</TableHead>
                                        <TableHead className="p-2 text-center">J</TableHead>
                                        <TableHead className="p-2 text-center text-emerald-600">G</TableHead>
                                        <TableHead className="p-2 text-center text-amber-600">N</TableHead>
                                        <TableHead className="p-2 text-center text-red-600">P</TableHead>
                                        <TableHead className="p-2 text-center">BP</TableHead>
                                        <TableHead className="p-2 text-center">BC</TableHead>
                                        <TableHead className="p-2 text-center">Diff</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {memoizedStandings[group.id]?.map((team, index) => (
                                        <TableRow key={team.id} className={index === 0 ? "bg-emerald-500/10" : ""}>
                                            <TableCell className="p-2 font-medium text-center">{index + 1}</TableCell>
                                            <TableCell className="p-2 font-semibold">{team.name}</TableCell>
                                            <TableCell className="p-2 text-center font-bold text-primary">{team.points}</TableCell>
                                            <TableCell className="p-2 text-center">{team.played}</TableCell>
                                            <TableCell className="p-2 text-center text-emerald-600">{team.wins}</TableCell>
                                            <TableCell className="p-2 text-center text-amber-600">{team.draws}</TableCell>
                                            <TableCell className="p-2 text-center text-red-600">{team.losses}</TableCell>
                                            <TableCell className="p-2 text-center">{team.goalsFor}</TableCell>
                                            <TableCell className="p-2 text-center">{team.goalsAgainst}</TableCell>
                                            <TableCell className="p-2 text-center font-medium">{team.goalDifference}</TableCell>
                                        </TableRow>
                                        ))}
                                    </TableBody>
                                    </Table>
                                </div>
                                {groupTopScorer && (
                                  <div className="pt-4">
                                      <h5 className="font-bold flex items-center gap-2 text-amber-700 dark:text-amber-400"><Crown className="h-4 w-4"/> Meilleur Buteur du Groupe</h5>
                                      <p className="text-sm pl-6">{groupTopScorer.name} ({groupTopScorer.goals} buts)</p>
                                  </div>
                                )}
                                </div>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>
            )
        })}
      </div>
       {groups.length === 0 && (
          <Card>
            <CardContent className="p-10 text-center text-muted-foreground">
              <p>Commencez par ajouter un groupe pour démarrer votre tournoi.</p>
            </CardContent>
          </Card>
      )}
    </div>
  );
}
