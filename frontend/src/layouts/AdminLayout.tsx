import {
  Calendar,
  CalendarClock,
  CalendarOff,
  DollarSign,
  Image,
  LayoutDashboard,
  Palette,
  Scissors,
  Share2,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { BotaoWebPush } from '../components/barbeiro/BotaoWebPush';
import { MonitorTempoRealBarbeiro } from '../components/barbeiro/MonitorTempoRealBarbeiro';
import { BaseLayout } from './BaseLayout';

interface AdminLayoutProps {
  titulo: string;
  subtitulo?: string;
  acaoDireita?: ReactNode;
  children: ReactNode;
}

const LINKS_ADMIN = [
  { to: '/admin', label: 'Visão Geral', icon: LayoutDashboard, end: true },
  { to: '/admin/agenda', label: 'Agenda', icon: Calendar, end: false },
  { to: '/admin/financeiro', label: 'Financeiro', icon: DollarSign, end: false },
  { to: '/admin/stories', label: 'Stories / Status', icon: Share2, end: false },
  { to: '/admin/configuracoes', label: 'Configurações & Tema', icon: Palette, end: false },
  { to: '/admin/servicos', label: 'Serviços', icon: Scissors, end: false },
  { to: '/admin/banners', label: 'Banners', icon: Image, end: false },
  { to: '/admin/expediente', label: 'Expediente', icon: CalendarClock, end: false },
  { to: '/admin/bloqueios', label: 'Bloqueios', icon: CalendarOff, end: false },
];

export function AdminLayout({ titulo, subtitulo, acaoDireita, children }: AdminLayoutProps) {
  return (
    <BaseLayout>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p
              className="text-xs font-semibold tracking-[0.2em] uppercase"
              style={{ color: 'var(--cor-destaque-legivel)' }}
            >
              Painel do Barbeiro
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold uppercase sm:text-3xl" style={{ color: 'var(--cor-texto)' }}>
              {titulo}
            </h1>
            {subtitulo && (
              <p className="mt-1 text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                {subtitulo}
              </p>
            )}
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <BotaoWebPush />
            {acaoDireita}
          </div>
        </div>

        <nav
          aria-label="Navegação administrativa"
          className="kort-card flex gap-1.5 overflow-x-auto rounded-2xl p-1.5"
        >
          {LINKS_ADMIN.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition"
              style={({ isActive }) =>
                isActive
                  ? {
                      backgroundColor: 'var(--cor-destaque)',
                      color: 'var(--cor-destaque-texto)',
                    }
                  : {
                      color: 'var(--cor-texto-suave)',
                    }
              }
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div>{children}</div>
      </div>
      <MonitorTempoRealBarbeiro />
    </BaseLayout>
  );
}
