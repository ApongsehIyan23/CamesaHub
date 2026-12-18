import {
  Stethoscope,
  Smile,
  Pill,
  Syringe,
  BookOpenText,
  Atom,
  FlaskConical,
  Grid2x2,
  CircleDot,
  Users,
  type LucideIcon,
} from "lucide-react";

const programmeMap: Record<string, LucideIcon> = {
  "general-medicine": Stethoscope,
  "dental-medicine": Smile,
  pharmacy: Pill,
  nursing: Syringe,
};

const subjectMap: Record<string, LucideIcon> = {
  anatomy: BookOpenText,
  physiology: Atom,
  biochemistry: FlaskConical,
  histology: Grid2x2,
  embryology: CircleDot,
  "community-medicine": Users,
};

function render(Icon: LucideIcon | undefined, size: number) {
  const C = Icon ?? BookOpenText;
  return <C size={size} strokeWidth={1.8} />;
}

export const programmeIcon = (slug: string, size = 22) =>
  render(programmeMap[slug], size);

export const subjectIcon = (slug: string, size = 20) =>
  render(subjectMap[slug], size);
