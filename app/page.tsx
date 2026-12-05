import AiNative from "./sections/ai-native";
import Charts from "./sections/blocks";
import BlocksShowcase from "./sections/composed";
import Explore from "./sections/explore";
import Faq from "./sections/faq";
import Hero from "./sections/hero";
import Manual from "./sections/manual";
import Sponsors from "./sections/sponsors";

export default function Home() {
  return (
    <>
      <Hero />
      {/* 01 Components · 02 AI-Native · 03 Charts · 04 Blocks · 05 Get started */}
      <Explore />
      <AiNative />
      <Charts />
      <BlocksShowcase />
      <Manual />
      <Sponsors />
      <Faq />
    </>
  );
}
