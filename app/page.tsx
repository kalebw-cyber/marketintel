"use client";

import dynamic from "next/dynamic";

const MarketAnalyzer = dynamic(
  () => import("@/components/remixed-b439f33c"),
  {
    ssr: false,
  }
);

export default function Home() {
  return <MarketAnalyzer />;
}