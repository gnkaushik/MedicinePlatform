import type { Metadata } from "next";
import { HomePage } from "@/components/home/home-page";

export const metadata: Metadata = {
  title: "Home | Medicine Platform",
  description: "Explore home collection lab tests in one calm, easy-to-use place."
};

export default function Home() {
  return <HomePage />;
}
