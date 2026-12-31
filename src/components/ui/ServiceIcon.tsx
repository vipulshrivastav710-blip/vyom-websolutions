import { Bot, Code2, Globe, ShoppingBag, Workflow } from "lucide-react";

export function ServiceIcon({
  icon,
  className = "h-5 w-5",
}: {
  icon: "globe" | "bot" | "workflow" | "code" | "shopping";
  className?: string;
}) {
  switch (icon) {
    case "bot":
      return <Bot className={className} aria-hidden="true" />;
    case "workflow":
      return <Workflow className={className} aria-hidden="true" />;
    case "code":
      return <Code2 className={className} aria-hidden="true" />;
    case "shopping":
      return <ShoppingBag className={className} aria-hidden="true" />;
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
}
