# **App Name**: Coach's Toolkit

## Core Features:

- Main Navigation: Navigation: Implement a main menu with buttons for each of the seven core pages: 'Tournoi', 'Scolaire', 'Fiche Info', 'Fiche De Seance', 'Exercice', 'Fiche De Présence', and 'Tests D'Evaluation'. Each button links to its respective page.
- Tournament Management: Tournament Page: Allows the user to set up team groupings; input the teams in each group; set up a schedule for all teams in a group to play each other; track each game's outcome as 'victoire' (win), 'match nul' (draw), or 'défaite' (loss); automatically assign points based on the outcome (3 for win, 1 for draw, 0 for loss); record players for each game; track players' positions; and record the number of goals scored by each player (0-10). Display the current standings using an auto-generated table element.
- Tournament Statistics: Tournament Stats: Display team rankings in each group. Display the leading scorer in each group, and the leading scorer for the entire tournament.
- Data Management: Data Export/Import: Implement 'Exporter' and 'Importer' buttons on the 'Tournoi', 'Scolaire', and 'Fiche Info' pages, allowing local data export and import as JSON files, enabling data backup and restoration. Implement 'réinitialiser' button.
- Student Record Keeping: Student Records Page: Facilitates storing individual student data (image, name, birth date, quarterly results). Automatically calculates overall averages, as well as term-over-term 'evolution' and 'regression' in performance. Evolution and Regression scores are displayed to 2 decimal places. Allows admins to store the values of average/evolution/regression over time.
- Grade calculation tool: Calculate average, rate of evolution and rate of progression between trimesters. The tool will automatically save new averages after receiving user permission.
- Training Session Planning: Training Session Planner: On the 'Fiche de Seance' page, provides a structured table layout (PARTIES DE LA SEANCE, Objectifs, Contenu, Dosage, Schéma, Observations) to plan football training sessions. The 'Schéma' column has image upload and save fields. Every data element should be saved to local storage.

## Style Guidelines:

- Primary color: Use a vibrant blue (#29ABE2) to represent trust and reliability, core to coaching.
- Background color: Light blue (#E0F7FA), a desaturated hue of the primary, creates a calm and professional backdrop.
- Accent color: Use a complementary orange (#FF8C00) to highlight interactive elements, providing clear visual cues.
- Body and headline font: 'Inter' (sans-serif) for a clean, modern, and highly readable interface. Use for all text to maintain consistency.
- Code font: 'Source Code Pro' for displaying code snippets.
- Consistent, minimalist icons to represent actions and categories, aiding intuitive navigation.
- Employ a clean, structured layout for all pages, ensuring ease of navigation and efficient data presentation.