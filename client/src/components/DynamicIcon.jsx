import React from 'react';
import {
  Code2,
  Cpu,
  Terminal,
  Globe,
  Layers,
  Sparkles,
  Lightbulb,
  Hammer,
  Trophy,
  Calendar,
  MapPin,
  Users,
  FileText,
  ExternalLink,
  Award,
  CheckCircle2,
  Clock,
  ArrowRight,
<<<<<<< HEAD
  Gauge
=======
  Zap,
  HelpCircle,
  Box,
  Megaphone
>>>>>>> 6e92cebfea7a7f1b7b7f4695d1e06ce0cc6fe989
} from 'lucide-react';

const iconMap = {
  Code2,
  Cpu,
  Terminal,
  Globe,
  Layers,
  Sparkles,
  Lightbulb,
  Hammer,
  Trophy,
  Calendar,
  MapPin,
  Users,
  FileText,
  ExternalLink,
  Award,
  CheckCircle2,
  Clock,
  ArrowRight,
<<<<<<< HEAD
  Gauge
=======
  Zap,
  HelpCircle,
  Box,
  Megaphone
>>>>>>> 6e92cebfea7a7f1b7b7f4695d1e06ce0cc6fe989
};

export default function DynamicIcon({ name, className = "w-5 h-5", ...props }) {
  const IconComponent = iconMap[name] || Sparkles;
  return <IconComponent className={className} {...props} />;
}
