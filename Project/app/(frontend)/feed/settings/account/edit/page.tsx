import EditProfileForm from "./EditProfileForm";
import { getCurrentUser } from "@/lib/user.service";

export const dynamic = "force-dynamic";

export default async function EditProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    return <div className="p-6">Unauthorized</div>;
  }

  return (
    <section className="w-full h-full p-5 bg-gray-100 rounded-md flex flex-col gap-10">
      <EditProfileForm user={user} />
    </section>
  );
}
