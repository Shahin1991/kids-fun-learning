import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/Card";
import { PageContainer } from "@/components/PageContainer";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <PageContainer>
      <Link href="/" className="flex min-h-touch w-fit items-center rounded-3xl bg-surface px-6 text-xl font-bold shadow">🏠 Home</Link>
      <h1 className="text-3xl font-extrabold">Privacy</h1>
      <p className="text-sm opacity-70">For parents and carers. Plain words, no small print.</p>

      <Card>
        <h2 className="mb-2 text-2xl font-bold">What the app keeps</h2>
        <p>Stars, badges, scores, which games were played, and the settings you choose (sound, voice, play timer, parent PIN). These are saved only in this browser on this device. They are never sent to us or to anyone else.</p>
      </Card>
      <Card>
        <h2 className="mb-2 text-2xl font-bold">What the app does not do</h2>
        <ul className="list-disc pl-6">
          <li>No accounts, names, emails or photos are asked for.</li>
          <li>No advertising and no third-party analytics or trackers.</li>
          <li>The camera and microphone are not used.</li>
          <li>The PIN is stored only as a scrambled value, on the device.</li>
        </ul>
      </Card>
      <Card>
        <h2 className="mb-2 text-2xl font-bold">Where the app is hosted</h2>
        <p>The pages are served by Cloudflare. Like any web host, it may record routine technical details of a visit, such as the address of the device and the time, to run and protect the service. Once the app has loaded it plays offline.</p>
      </Card>
      <Card>
        <h2 className="mb-2 text-2xl font-bold">Playing with another device</h2>
        <p>If you switch this on in the parent area, two devices exchange only the game moves through a relay server. No names, messages or progress are sent, and nothing is stored. It is off by default.</p>
      </Card>
      <Card>
        <h2 className="mb-2 text-2xl font-bold">Deleting everything</h2>
        <p>Open the parent area, then choose <strong>Delete all data</strong>. This removes the stars, progress, badges and settings from this device. Clearing the browser&apos;s site data does the same.</p>
      </Card>
    </PageContainer>
  );
}
