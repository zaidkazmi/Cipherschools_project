import dynamic from "next/dynamic";

const IDE = dynamic(() => import("@/components/IDE").then(m => m.IDE), { ssr: false });

export default function Home() {
  return <IDE />;
}
