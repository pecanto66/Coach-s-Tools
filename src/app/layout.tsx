import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger, SidebarHeader, SidebarContent, SidebarFooter, SidebarMenu, SidebarMenuButton } from '@/components/ui/sidebar';
import { SidebarNav } from '@/components/layout/sidebar-nav';
import { Bot, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Inter, Source_Code_Pro } from 'next/font/google';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ThemeProvider } from '@/components/layout/theme-provider';
import { ThemeSwitcher } from '@/components/layout/theme-switcher';
import Image from 'next/image';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const sourceCodePro = Source_Code_Pro({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'CoachTools',
  description: 'Votre boîte à outils pour le coaching sportif.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={cn("antialiased font-sans", inter.variable, sourceCodePro.variable)}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SidebarProvider>
            <Sidebar collapsible="icon" className="no-print">
              <SidebarHeader>
                <div className="flex items-center gap-2 p-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Image src="/logo.png" width={24} height={24} alt="CoachTools Logo" />
                  </div>
                  <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                    <h2 className="font-semibold text-lg">CoachTools</h2>
                    <p className="text-sm text-muted-foreground">Boîte à outils</p>
                  </div>
                </div>
              </SidebarHeader>
              <SidebarContent>
                <SidebarNav />
              </SidebarContent>
              <SidebarFooter>
                <SidebarMenu>
                  <SidebarTrigger className="w-full justify-start">
                    <span className="flex items-center gap-2">
                      <PanelLeftClose />
                      <span className="group-data-[state=expanded]:hidden">Développer</span>
                      <span className="group-data-[state=collapsed]:hidden">Réduire</span>
                    </span>
                  </SidebarTrigger>
                </SidebarMenu>
              </SidebarFooter>
            </Sidebar>
            <SidebarInset>
              <header className="flex items-center justify-between p-4 border-b bg-card md:justify-end no-print">
                <SidebarTrigger className="md:hidden" />
                <ThemeSwitcher />
              </header>
              <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
                {children}
              </main>
            </SidebarInset>
          </SidebarProvider>
        </ThemeProvider>
        <Toaster />
      </body>
    </html>
  );
}
