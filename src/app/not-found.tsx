import Link from "next/link";
import { FRIENDLY_BUTTON, FriendlyScreen } from "@/components/FriendlyScreen";

export default function NotFound() {
  return (
    <FriendlyScreen emoji="🧭🐻" title="Oops! We can't find that page.">
      <Link href="/" className={FRIENDLY_BUTTON}>🏠 Back to the fun</Link>
    </FriendlyScreen>
  );
}
