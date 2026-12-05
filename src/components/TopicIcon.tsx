import {
  Atom,
  Award,
  BookOpen,
  Calculator,
  Compass,
  Cpu,
  Crown,
  Feather,
  Globe,
  HeartPulse,
  Landmark,
  Languages,
  Leaf,
  Library,
  MessageSquareQuote,
  Moon,
  Palette,
  Rocket,
  Sprout,
  Trophy,
} from 'lucide-react';

interface TopicIconProps {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}

export function TopicIcon({ name, className = 'w-5 h-5', style }: TopicIconProps) {
  switch (name) {
    case 'BookOpen':
      return <BookOpen className={className} style={style} />;
    case 'Moon':
      return <Moon className={className} style={style} />;
    case 'Feather':
      return <Feather className={className} style={style} />;
    case 'Languages':
      return <Languages className={className} style={style} />;
    case 'Leaf':
      return <Leaf className={className} style={style} />;
    case 'HeartPulse':
      return <HeartPulse className={className} style={style} />;
    case 'MessageSquareQuote':
      return <MessageSquareQuote className={className} style={style} />;
    case 'Library':
      return <Library className={className} style={style} />;
    case 'Landmark':
      return <Landmark className={className} style={style} />;
    case 'Globe':
      return <Globe className={className} style={style} />;
    case 'Sprout':
      return <Sprout className={className} style={style} />;
    case 'Atom':
      return <Atom className={className} style={style} />;
    case 'Calculator':
      return <Calculator className={className} style={style} />;
    case 'Cpu':
      return <Cpu className={className} style={style} />;
    case 'Trophy':
      return <Trophy className={className} style={style} />;
    case 'Palette':
      return <Palette className={className} style={style} />;
    case 'Compass':
      return <Compass className={className} style={style} />;
    case 'Rocket':
      return <Rocket className={className} style={style} />;
    case 'Award':
      return <Award className={className} style={style} />;
    case 'Crown':
      return <Crown className={className} style={style} />;
    default:
      return <BookOpen className={className} style={style} />;
  }
}
