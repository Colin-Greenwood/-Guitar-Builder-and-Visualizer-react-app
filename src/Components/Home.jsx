
import { Link } from "react-router-dom";

function Home() {
  return (
    <section className="hero">
      <h2>Build Your Dream Guitar</h2>

      <p>
        Welcome to the Custom Guitar Builder!
        Explore different guitar components and
        find the parts for your ideal instrument.
      </p>

      <Link to="/builder" className="nav-button">
        Start Building
      </Link>
    </section>
  );
}

export default Home;
