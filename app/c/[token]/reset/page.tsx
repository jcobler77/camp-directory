import ResetCamp from "@/components/ResetCamp";

// Organizer-only reset surface, gated by the admin key on submit.
export default function ResetPage({ params }: { params: { token: string } }) {
  return <ResetCamp token={params.token} />;
}
