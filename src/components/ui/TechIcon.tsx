import {
  siAndroid,
  siApachekafka,
  siApachemaven,
  siC,
  siChartdotjs,
  siCloudflare,
  siCloudinary,
  siCss,
  siDocker,
  siDotnet,
  siEslint,
  siExpo,
  siExpress,
  siFastapi,
  siGit,
  siGithub,
  siGithubactions,
  siGo,
  siHtml5,
  siJavascript,
  siJest,
  siJsonwebtokens,
  siKeycloak,
  siKubernetes,
  siLangchain,
  siMapbox,
  siMongodb,
  siMysql,
  siNextdotjs,
  siNginx,
  siNodedotjs,
  siPostgresql,
  siPostman,
  siPython,
  siRabbitmq,
  siReact,
  siRedux,
  siSpring,
  siSpringboot,
  siSpringsecurity,
  siStripe,
  siSupabase,
  siTailwindcss,
  siTerraform,
  siTypescript,
  siVercel,
  siVite,
  siVitest,
  type SimpleIcon,
} from "simple-icons";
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

const SIMPLE_ICON_MAP: Record<string, SimpleIcon> = {
  android: siAndroid,
  kafka: siApachekafka,
  maven: siApachemaven,
  c: siC,
  chartjs: siChartdotjs,
  cloudflare: siCloudflare,
  cloudinary: siCloudinary,
  css: siCss,
  docker: siDocker,
  dotnet: siDotnet,
  eslint: siEslint,
  expo: siExpo,
  express: siExpress,
  fastapi: siFastapi,
  git: siGit,
  github: siGithub,
  githubactions: siGithubactions,
  go: siGo,
  html: siHtml5,
  javascript: siJavascript,
  jest: siJest,
  jwt: siJsonwebtokens,
  keycloak: siKeycloak,
  kubernetes: siKubernetes,
  langchain: siLangchain,
  mapbox: siMapbox,
  mongodb: siMongodb,
  mysql: siMysql,
  nextjs: siNextdotjs,
  nginx: siNginx,
  nodejs: siNodedotjs,
  postgresql: siPostgresql,
  postman: siPostman,
  python: siPython,
  rabbitmq: siRabbitmq,
  react: siReact,
  redux: siRedux,
  spring: siSpring,
  springboot: siSpringboot,
  springsecurity: siSpringsecurity,
  stripe: siStripe,
  supabase: siSupabase,
  tailwind: siTailwindcss,
  terraform: siTerraform,
  typescript: siTypescript,
  vercel: siVercel,
  vite: siVite,
  vitest: siVitest,
};

interface TechIconProps {
  iconKey: string;
  size?: number;
  className?: string;
}

export function TechIcon({ iconKey, size = 16, className = "" }: TechIconProps) {
  const si = SIMPLE_ICON_MAP[iconKey];

  if (si) {
    return (
      <svg
        role="img"
        aria-hidden="true"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className={`shrink-0 fill-current ${className}`}
      >
        <path d={si.path} />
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
