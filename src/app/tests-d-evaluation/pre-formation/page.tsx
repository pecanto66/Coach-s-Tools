
import { TestPageTemplate } from "@/components/pages/test-page-template";

const tests = {
    physique: ["Le test de vitesse de Cazorla", "Test de demi - Cooper", "Le sargent test", "Saut en longueur avec et sans élan", "Lancer touche médecine-bail (1 kg)."],
    technique: ["Jonglerie sur 30 m (chronométré)", "Conduite balle - slalom", "Reprises", "Tête précision", "Tir au but ."],
    tactique: ["technique individuelle - protection du ballon", "prise d'information - choix tactique", "Placement – Déplacement – Replacement", "Volume de jeu", "disponibilité ."],
    mental: ["Concentration -Attention - Rigueur", "Motivation", "Agressivité", "Maitrise de soi", "Confiance en soi", "Prise d'initiative .", "Compétivité"]
};

export default function PreFormationPage() {
    return (
        <TestPageTemplate 
            pageTitle="Tests Pré-Formation (13-15 ans)"
            pageCategory="preFormation"
            tests={tests}
        />
    );
}
