import AiNative from "./sections/ai-native";
import Blocks from "./sections/blocks";
import Explore from "./sections/explore";
import Hero from "./sections/hero";
import Manual from "./sections/manual";
import Sponsors from "./sections/sponsors";

export default function Home() {
  return (
    <>
      <Hero />
      <AiNative />
      <Explore />
      <Manual />
      <Blocks />
      <Sponsors />
    </>
  );
}
