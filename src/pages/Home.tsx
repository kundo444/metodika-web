import { Contact } from '../sections/Contact';
import { Featured } from '../sections/Featured';
import { Hero } from '../sections/Hero';
import { Intro } from '../sections/Intro';
import { Services } from '../sections/Services';
import { Studio } from '../sections/Studio';

export function Home() {
  return (
    <>
      <Hero />
      <Intro />
      <Featured />
      <Studio />
      <Services />
      <Contact />
    </>
  );
}
