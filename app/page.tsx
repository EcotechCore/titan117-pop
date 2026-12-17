import { redirect } from "next/navigation";

// The portal opens on its error screens (phase 5).
export default function Home() {
  redirect("/errors");
}
