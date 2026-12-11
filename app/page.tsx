import { Closing } from "@/components/Closing";
import { Hero } from "@/components/Hero";
import { Nav } from "@/components/Nav";
import { Playground } from "@/components/Playground";
import { Problem } from "@/components/Problem";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Specs } from "@/components/Specs";
import { Story } from "@/components/Story";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <Problem />
        <Story />
        <Playground />
        <Specs />
        <Closing />
      </main>
    </>
  );
}
