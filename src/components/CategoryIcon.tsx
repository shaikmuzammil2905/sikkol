import {
  Landmark,
  ShieldAlert,
  Sprout,
  CloudSun,
  Briefcase,
  Trophy,
  Newspaper,
  MapPin,
  Globe,
} from "lucide-react";

export function CategoryIcon({
  icon,
  className = "w-4 h-4",
}: {
  icon?: string;
  className?: string;
}) {
  switch (icon) {
    case "landmark":
      return <Landmark className={className} />;
    case "shield-alert":
      return <ShieldAlert className={className} />;
    case "sprout":
      return <Sprout className={className} />;
    case "cloud-sun":
      return <CloudSun className={className} />;
    case "briefcase":
      return <Briefcase className={className} />;
    case "trophy":
      return <Trophy className={className} />;
    case "map-pin":
      return <MapPin className={className} />;
    case "globe":
      return <Globe className={className} />;
    default:
      return <Newspaper className={className} />;
  }
}
