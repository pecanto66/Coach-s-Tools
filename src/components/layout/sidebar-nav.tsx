
'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { Swords, GraduationCap, Clipboard, ClipboardList, Dumbbell, UserCheck, ClipboardCheck, LayoutDashboard, Users } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';
import React from 'react';

const navItems = [
  { href: '/', label: 'Tableau de Bord', icon: LayoutDashboard },
  { href: '/tournoi', label: 'Tournoi', icon: Swords },
  { href: '/scolaire', label: 'Scolaire', icon: GraduationCap },
  { href: '/fiche-info', label: 'Fiche Info', icon: Clipboard },
  { href: '/liste-des-joueurs', label: 'Liste des Joueurs', icon: Users },
  { href: '/fiche-de-seance', label: 'Fiche de Séance', icon: ClipboardList },
  { href: '/exercice', label: 'Exercice', icon: Dumbbell },
  { href: '/fiche-de-presence', label: 'Fiche de Présence', icon: UserCheck },
  { href: '/tests-d-evaluation', label: "Tests D'Évaluation", icon: ClipboardCheck },
];

export function SidebarNav() {
  const pathname = usePathname();
  const { setOpenMobile, state } = useSidebar();

  const handleLinkClick = () => {
    setOpenMobile(false);
  }

  return (
    <SidebarMenu>
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              isActive={isActive}
              onClick={handleLinkClick}
              tooltip={item.label}
            >
              <Link href={item.href}>
                <item.icon />
                <span className={cn(state === 'collapsed' && 'hidden')}>
                  {item.label}
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}
