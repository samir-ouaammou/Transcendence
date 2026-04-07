import { notFound } from "next/navigation";
import { getUserProfile } from "@/lib/user.service";
import ProfileClient from "../component/ProfileClient";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getUserProfile(id);

  if (!profile) notFound();

  return <ProfileClient profile={profile} />;
}
