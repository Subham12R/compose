import AiNative from "./sections/ai-native";
import Blocks from "./sections/blocks";
import Composed from "./sections/composed";
import EcosystemBento from "./sections/ecosystem-bento";
import Explore from "./sections/explore";
import Faq from "./sections/faq";
import Hero from "./sections/hero";
import Manual from "./sections/manual";
import Sponsors from "./sections/sponsors";

export default function Home() {
  return (
    <>
      <Hero />
      <EcosystemBento />
      <Composed />
      <AiNative />
      <Explore />
      <Manual />
      <Blocks />
      <Sponsors />
      <Faq />
    </>
  );
}
