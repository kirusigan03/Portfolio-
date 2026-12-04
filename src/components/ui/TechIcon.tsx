import {
  Bot,
  Cloud,
  Code2,
  Coffee,
  Database,
  Globe,
  KeyRound,
  Layers,
  Lock,
  Network,
  Route,
  Search,
  ShieldCheck,
  Webhook,
} from "lucide-react";
import { TECH_ICON_PATHS } from "./techIconPaths";

interface TechIconProps {
  iconKey: string;
  size?: number;
  className?: string;
}

export function TechIcon({ iconKey, size = 16, className = "" }: TechIconProps) {
  const path = TECH_ICON_PATHS[iconKey];

  if (path) {
    return (
      <svg
        role="img"
        aria-hidden="true"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className={`shrink-0 fill-current ${className}`}
      >
        <path d={path} />
      </svg>
    );
  }

  const lucideProps = { size, className: `shrink-0 ${className}`, "aria-hidden": true as const };

  switch (iconKey) {
    case "java":
      return <Coffee {...lucideProps} />;
    case "aws":
    case "azure":
      return <Cloud {...lucideProps} />;
    case "openai":
      return <Bot {...lucideProps} />;
    case "database":
      return <Database {...lucideProps} />;
    case "shield":
      return <ShieldCheck {...lucideProps} />;
    case "key":
      return <KeyRound {...lucideProps} />;
    case "lock":
      return <Lock {...lucideProps} />;
    case "network":
      return <Network {...lucideProps} />;
    case "layers":
      return <Layers {...lucideProps} />;
    case "gateway":
      return <Route {...lucideProps} />;
    case "webhook":
      return <Webhook {...lucideProps} />;
    case "search":
      return <Search {...lucideProps} />;
    case "api":
      return <Globe {...lucideProps} />;
    default:
      return <Code2 {...lucideProps} />;
  }
}
