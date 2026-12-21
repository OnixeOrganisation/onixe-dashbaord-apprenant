import { cn } from "cn";
import { Loader2 } from "lucide-react";
import { siGoogle } from "simple-icons";

import { SimpleIcon } from "@/components/simple-icon";
import { Button } from "@/components/ui/button";

interface GoogleButtonProps extends React.ComponentProps<typeof Button> {
  isLoading?: boolean;
}

export function GoogleButton({ className, isLoading, children, ...props }: GoogleButtonProps) {
  return (
    <Button variant="secondary" className={cn("gap-2", className)} {...props}>
      {isLoading ? <Loader2 className="size-4 animate-spin" /> : <SimpleIcon icon={siGoogle} className="size-4" />}
      {children ?? "Continuer avec Google"}
    </Button>
  );
}
