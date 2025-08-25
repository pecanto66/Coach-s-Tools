
import { TestPageTemplate } from "@/components/pages/test-page-template";

const tests = {
    physique: ["Jonglerie (Équilibre. Coordination.)", "Vitesse 10 m", "Vitesse 20 m", "Vitesse 30 m", "Agilité : Test du double 8."],
    technique: ["Conduite de balle", "Contrôle de balle", "Tir au but", "La passe ."],
    tactique: ["Placement-Déplacement- Replacement", "Maitrise et Utuliisation Du Ballon", "Capacité à lire le jeu ( prise d'info ) ."],
    mental: ["Concentration", "Motivation", "Leadership", "Maitrise de soi", "Confiance en soi", "Prise d'initiative ."]
};

export default function FormationBasePage() {
    return (
        <TestPageTemplate 
            pageTitle="Tests Formation de base (6-12 ans)"
            pageCategory="formationBase"
            tests={tests}
        />
    );
}
