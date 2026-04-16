import { redirect } from "next/navigation";

export default async function PinDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!id) {
    redirect("/feed");
  }

  redirect(`/feed?pinId=${id}`);
}

