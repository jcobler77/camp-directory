import { redirect } from "next/navigation";

// The QR poster points at one unguessable /c/<camp-token> URL. There's no
// index directory of camps; hitting the bare domain drops you into the camp
// named by CAMP_HOME_TOKEN (set this to your real camp token in production),
// or the demo camp when it's unset.
export default function Home() {
  redirect(`/c/${process.env.CAMP_HOME_TOKEN || "demo"}`);
}
