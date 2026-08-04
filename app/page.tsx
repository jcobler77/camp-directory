import { redirect } from "next/navigation";

// The QR poster points at one unguessable /c/<camp-token> URL. There's no
// index directory of camps; hitting the root just drops you into the demo camp.
export default function Home() {
  redirect("/c/demo");
}
