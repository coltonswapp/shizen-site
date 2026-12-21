import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import scene from "@/content/scenes/takoyaki-booth.json";
import { prepareScene } from "@/lib/scenes";
import Preview from "./preview";

export const metadata = { title: "Scene player concepts", robots: { index: false } };

export default function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <>
      <Preview scene={prepareScene(scene)} />
      <SiteFooter />
    </>
  );
}
