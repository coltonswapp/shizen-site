import { notFound } from "next/navigation";
import { ImmersionHome } from "@/components/immersion-home/immersion-home";

export const metadata = {
  title: "Homepage design preview",
  robots: { index: false },
};

export default function HomepagePreview() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <ImmersionHome editable />;
}
