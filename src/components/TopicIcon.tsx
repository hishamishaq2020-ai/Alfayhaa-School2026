import {
  Atom,
  Award,
  BookOpen,
  Compass,
  Crown,
  Feather,
  Globe,
  HeartPulse,
  Landmark,
  Languages,
  Leaf,
  Library,
  Lightbulb,
  MapPin,
  MessageSquareQuote,
  Moon,
  PawPrint,
  Quote,
  Sparkles,
  UserCheck,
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
    case 'Sparkles':
      return <Sparkles className={className} style={style} />;
    case 'Feather':
      return <Feather className={className} style={style} />;
    case 'Languages':
      return <Languages className={className} style={style} />;
    case 'Leaf':
      return <Leaf className={className} style={style} />;
    case 'HeartPulse':
      return <HeartPulse className={className} style={style} />;
    case 'PawPrint':
      return <PawPrint className={className} style={style} />;
    case 'MessageSquareQuote':
      return <MessageSquareQuote className={className} style={style} />;
    case 'Library':
      return <Library className={className} style={style} />;
    case 'Landmark':
      return <Landmark className={className} style={style} />;
    case 'Globe':
      return <Globe className={className} style={style} />;
    case 'MapPin':
      return <MapPin className={className} style={style} />;
    case 'Atom':
      return <Atom className={className} style={style} />;
    case 'UserCheck':
      return <UserCheck className={className} style={style} />;
    case 'Lightbulb':
      return <Lightbulb className={className} style={style} />;
    case 'Quote':
      return <Quote className={className} style={style} />;
    case 'Compass':
      return <Compass className={className} style={style} />;
    case 'Award':
      return <Award className={className} style={style} />;
    case 'Crown':
      return <Crown className={className} style={style} />;
    default:
      return <BookOpen className={className} style={style} />;
  }
}
