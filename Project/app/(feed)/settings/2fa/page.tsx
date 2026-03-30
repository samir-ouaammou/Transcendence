import TwoFASettings from "./TwoFASettings.tsx";
import { getCurrentUser } from "@/lib/user.service";

export default async function TwoFAPage() {
  const user = await getCurrentUser();

  if (!user) {
    return <div className="p-6 font-">Unauthorized</div>;
  }

  return (
    <section className="w-full h-full p-5 bg-gray-100 flex justify-center items-center">
      <TwoFASettings isEnabled={user.twoFAEnabled} />
    </section>
  );
}
