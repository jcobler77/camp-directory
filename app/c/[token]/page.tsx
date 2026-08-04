import CampApp from "@/components/CampApp";

// The camp shell. The client component fetches the roster on mount and keeps
// it fresh on focus; 40 records is nothing to move around.
export default function CampPage({ params }: { params: { token: string } }) {
  return <CampApp token={params.token} />;
}
