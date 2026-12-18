import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/fanecto/format";
import { cn } from "@/lib/utils";

export function PersonAvatar({
  name,
  src,
  large = false,
}: {
  name: string;
  src?: string;
  large?: boolean;
}) {
  return (
    <Avatar className={cn("size-10 ring-1 ring-border/60", large && "size-20")}>
      {src && <AvatarImage src={src} alt="" />}
      <AvatarFallback
        className={cn("bg-primary/10 font-semibold text-primary", large && "text-xl")}
      >
        {initials(name) || "?"}
      </AvatarFallback>
    </Avatar>
  );
}
