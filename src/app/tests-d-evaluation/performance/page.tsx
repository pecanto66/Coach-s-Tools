
import { TestPageTemplate } from "@/components/pages/test-page-template";

const tests = {
    physique: ["Saut Triple sans élan.", "L'évaluation de l'état de forme par le test de Ruffier", "Test VMA 45sec-15sec de Georges GACON (courses intermittentes)", "Lancer touche médecine-bail (2 kg)", "Agilité : Test du double 8."],
    technique: ["Echainement technique chronométré", "Transversales pied Droit, pied Gauche", "coups francs", "pénalties", "Shoot out (5 ballons)."],
    tactique: ["technique individuelle - protection du ballon", "prise d'information - choix tactique", "Placement – Déplacement – Replacement", "Volume de jeu - disponibilité", "attitude lors de la transition phase d'attaque / phase de défense, anticipation"],
    mental: ["Concentration", "Motivation", "Résistance au stress", "Maitrise de soi", "Confiance en soi", "Prise d'initiative", "Endurance psychologique", "Accomplissement."]
};

export default function PerformancePage() {
    return (
        <TestPageTemplate 
            pageTitle="Tests Performance (19-21 ans et plus)"
            pageCategory="performance"
            tests={tests}
        />
    );
}
