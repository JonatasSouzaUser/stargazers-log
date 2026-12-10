import {
  LayoutDashboard,
  FileText,
  HeartHandshake,
  Building2,
  Users,
  Bell,
  UserRound,
  Gauge,
  ClipboardCheck,
  Sprout,
  Wallet,
  ShieldCheck,
  MessageSquareWarning,
} from "lucide-react";

export const PARTICIPATION_NAV = [
  { to: "/painel", label: "Visão geral", icon: LayoutDashboard },
  { to: "/painel/solicitacoes", label: "Minhas solicitações", icon: FileText, roles: ["beneficiario"] },
  { to: "/painel/contribuicoes", label: "Minhas contribuições", icon: HeartHandshake, roles: ["investidor"] },
  { to: "/painel/instituicao", label: "Minha instituição", icon: Building2, roles: ["parceiro"] },
  { to: "/painel/comunidade", label: "Comunidade", icon: Users },
  { to: "/painel/notificacoes", label: "Central de atividades", icon: Bell },
  { to: "/painel/perfil", label: "Meu perfil", icon: UserRound },
];

export const ADMIN_NAV = [
  { to: "/admin", label: "Visão geral", icon: Gauge },
  { to: "/admin/solicitacoes", label: "Análise de solicitações", icon: ClipboardCheck },
  { to: "/admin/causas", label: "Gestão de causas", icon: Sprout },
  { to: "/admin/contribuicoes", label: "Controle financeiro", icon: Wallet },
  { to: "/admin/parceiros", label: "Instituições parceiras", icon: ShieldCheck },
  { to: "/admin/comunidade", label: "Moderação", icon: MessageSquareWarning },
];