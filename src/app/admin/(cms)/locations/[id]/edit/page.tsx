import { LocationEditor } from "@/components/admin/location-editor";

export default async function EditLocationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LocationEditor locationId={id} />;
}
