import { notFound } from "next/navigation";
import { parseRoute } from "@/lib/routes";
import Page from "../page";

export default async function Section({ params }: { params: Promise<{ section: string[] }> }) {
  const { section } = await params;
  if (!parseRoute("/" + section.join("/"), new URLSearchParams()).valid) notFound();
  return <Page />;
}
