export type FocusCardStatus = 'Research' | 'Prototype' | 'Testing';

export interface ProcessStageData {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  order: number;
}

export interface FocusCardData {
  href?: string;
  category?: string;
  description?: string;
  id: string;
  title: string;
  status: FocusCardStatus;
  visual: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  education: string;
  description: string;
  photo: string;
}

export interface LabEntry {
  slug: string;
  date: string;
  title: string;
  body: string;
}

export interface FooterData {
  email: string;
  socialLinks: { platform: string; url: string }[];
  copyrightYear: number;
}

export interface NavProps {
  links: { label: string; href: string }[];
  visible: boolean;
}

export interface ScrollState {
  openingBottomAboveViewport: boolean;
}
