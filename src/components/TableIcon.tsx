import {
  Users,
  Tag,
  Package,
  Percent,
  ShoppingCart,
  ListOrdered,
  ClipboardList,
  FileText,
  LucideProps,
} from 'lucide-react';

const ICON_MAP: Record<string, React.FC<LucideProps>> = {
  Users,
  Tag,
  Package,
  Percent,
  ShoppingCart,
  ListOrdered,
  ClipboardList,
  FileText,
};

export function TableIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = ICON_MAP[name] ?? Package;
  return <Icon {...props} />;
}
