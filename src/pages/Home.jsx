import Hero from "../components/Hero.jsx";
import Categories from "../components/Categories.jsx";
import Services from "../components/Services.jsx";
import About from "../components/About.jsx";

function Home() {
  return (
    <>
      {/* The sections appear in this exact order */}
      <Hero />
      <Categories />
      <Services />
      <About />
    </>
  );
}

export default Home;