import { BuildCta } from "@/components/build/cta";
import { BuildHero } from "@/components/build/hero";
import { Position } from "@/components/build/position";
import { RedLine } from "@/components/build/red-line";
import { TypesStudio } from "@/components/crew/studio";
import { Footer } from "@/components/footer";
import { Inspection } from "@/components/inspect/inspection";
import { Loader } from "@/components/loader";
import { MotionProvider } from "@/components/motion";
import { Nav } from "@/components/nav";
import { Pendulum } from "@/components/pendulum/pendulum";
import { Runway } from "@/components/runway/runway";
import { SiteProvider } from "@/components/site-context";
import { Developer } from "@/components/tour/developer";
import { Estate } from "@/components/tour/estate";
import { TourHero } from "@/components/tour/hero";
import { Testimonial } from "@/components/tour/testimonial";

/**
 * The Paradise Abuja — one continuous walk:
 * 01 welcome (pendulum) → 02 the tour (walkthrough film, the developer, a
 * homeowner, the estate) → 03 blueprint to keys (film, position, the red
 * line) → 04 building types (the crew builds them) → 05 the homes
 * (runway) → 06 inspection.
 */
export default function Home() {
  return (
    <MotionProvider>
      <SiteProvider>
        <Loader />
        <Nav />
        <main className="overflow-x-clip">
          <Pendulum />
          <TourHero />
          <Developer />
          <Testimonial />
          <Estate />
          <BuildHero />
          <Position />
          <RedLine />
          <BuildCta />
          <TypesStudio />
          <Runway />
          <Inspection />
        </main>
        <Footer />
      </SiteProvider>
    </MotionProvider>
  );
}
