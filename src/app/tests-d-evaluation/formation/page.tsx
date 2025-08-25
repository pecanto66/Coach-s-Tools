
import { TestPageTemplate } from "@/components/pages/test-page-template";

const tests = {
    physique: ["Saut en longueur avex et sans élan", "Le T-Test : test de vitesse non linéaire ou d’agilité", "PAMEVAL", "Lancer touche médecine-bail (2 kg)", "Le sargent test."],
    technique: ["Echainement technique chronométré", "Transversales pied Droit, pied Gauche", "coups francs", "pénalties", "Shoot out (5 ballons)."],
    tactique: ["technique individuelle - protection du ballon", "prise d'information - choix tactique", "Placement – Déplacement – Replacement", "Volume de jeu - disponibilité", "attitude lors de la transition phase d'attaque / phase de défense, anticipation"],
    mental: ["Concentration", "Motivation", "Résistance au stress", "Maitrise de soi", "Confiance en soi", "Prise d'initiative", "Endurance psychologique", "Accomplissement."]
};

export default function FormationPage() {
    return (
        <TestPageTemplate 
            pageTitle="Tests Formation (16-18 ans)"
            pageCategory="formation"
            tests={tests}
        />
    );
}
