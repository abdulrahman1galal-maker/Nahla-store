import { Home } from 'lucide-react';
import { ICON_MAP } from './roomTheme';

export function RoomIcon({ name, className = 'w-5 h-5' }) {
  const Icon = ICON_MAP[name] || Home;
  return <Icon className={className} />;
}
