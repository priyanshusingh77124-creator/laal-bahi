import Link from "next/link";
import { app } from "@/data/app";

export default function NotFound() {
  return (
    <>
      <h1 className="text-3xl leading-tight font-bold">{app.notFound.heading}</h1>
      <Link href="/" className="btn btn-main mt-6">{app.notFound.link}</Link>
    </>
  );
}
