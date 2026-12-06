import AiNative from "./sections/ai-native";
import Charts from "./sections/blocks";
import BlocksShowcase from "./sections/composed";
import Crafted from "./sections/crafted";
import Explore from "./sections/explore";
import Faq from "./sections/faq";
import Hero from "./sections/hero";
import Icons from "./sections/icons";
import LiveStrip from "./sections/live-strip";
import Manual from "./sections/manual";
import Mockups from "./sections/mockups";
import Sponsors from "./sections/sponsors";
import Testimonials from "./sections/testimonials";

export default function Home() {
  return (
    <>
      <Hero />
      <LiveStrip />
      {/* 01 Components · 02 AI-Native · 03 Charts · 04 Mockups · 05 Icons · 06 Blocks · 07 Get started */}
      <Explore />
      <Crafted />
      <AiNative />
      <Charts />
      <Mockups />
      <Icons />
      <BlocksShowcase />
      <Manual />
      <Sponsors />
      <Testimonials />
      <Faq />
    </>
  );
}
