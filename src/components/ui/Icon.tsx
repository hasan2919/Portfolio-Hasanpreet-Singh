import { createElement, type ComponentType } from "react";

import {
  ArrowUpRight,
  BookOpen,
  Brain,
  BriefcaseBusiness,
  CalendarCheck,
  CircleCheck,
  ClipboardList,
  Cloud,
  Code2,
  Database,
  FileText,
  Globe,
  Laptop,
  Layers,
  LayoutDashboard,
  Mail,
  MessageSquare,
  MessagesSquare,
  Monitor,
  Network,
  Palette,
  Rocket,
  Server,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Workflow,
  Wrench,
  Zap,
  type LucideProps,
} from "lucide-react";

import { GitHubIcon } from "./GitHubIcon";

type IconComponent = ComponentType<LucideProps>;

/* =========================================
   ICON REGISTRY
   Data files reference icons by name. Only the
   icons listed here are bundled.
========================================= */

const iconRegistry: Record<string, IconComponent> = {
  GitHub: GitHubIcon as IconComponent,
  ArrowUpRight,
  BookOpen,
  Brain,
  BriefcaseBusiness,
  CalendarCheck,
  CheckCircle: CircleCheck,
  CircleCheck,
  ClipboardList,
  Cloud,
  Code2,
  Database,
  FileText,
  Globe,
  Laptop,
  Layers,
  LayoutDashboard,
  Mail,
  MessageSquare,
  MessagesSquare,
  Monitor,
  Network,
  Palette,
  Rocket,
  Server,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Workflow,
  Wrench,
  Zap,
};

export function getIcon(name: string | undefined): IconComponent {
  return (name && iconRegistry[name]) || Sparkles;
}

export interface IconProps extends LucideProps {
  name: string | undefined;
}

/** Renders a decorative icon from its data name. */
export function Icon({ name, ...props }: IconProps) {
  // The registry holds static, module-level components;
  // lookup by name does not create a new component.
  return createElement(getIcon(name), {
    "aria-hidden": true,
    ...props,
  });
}
