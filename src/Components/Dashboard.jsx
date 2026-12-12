
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function Dashboard() {
  const [builds, setBuilds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const username = localStorage.getItem("username") || "Guitar Builder";
  const token = localStorage.getItem("token");

  useEffect(() => {
    async function loadBuilds() {
      if (!token) {
        setError("Please log in to view your dashboard.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/builds`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Could not load your saved guitars.");
        }

        const data = await response.json();
        setBuilds(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBuilds();
  }, [token]);

  return (
    <main className="dashboard-page">
      <section className="dashboard-heading">
        <p className="eyebrow">YOUR WORKSPACE</p>
        <h2>Welcome back, {username}!</h2>
        <p>Manage your custom guitar designs and start building something new.</p>
      </section>

      <section className="dashboard-stats">
        <article className="dashboard-card">
          <p className="eyebrow">YOUR COLLECTION</p>
          <h3>{loading ? "..." : builds.length}</h3>
          <p>Saved guitar builds</p>
        </article>

        <article className="dashboard-card">
          <p className="eyebrow">GET CREATIVE</p>
          <h3>Build</h3>
          <p>Design your next custom guitar.</p>
          <Link to="/builder">Open Guitar Builder</Link>
        </article>
      </section>

      <section className="dashboard-recent">
        <div className="dashboard-section-heading">
          <h3>Recently Saved Guitars</h3>
          <Link to="/builder">View Builder</Link>
        </div>

        {loading ? (
          <p>Loading your guitars...</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : builds.length === 0 ? (
          <p>You haven't saved any guitars yet. Start building your first one!</p>
        ) : (
          <div className="saved-build-list">
            {builds.slice(0, 5).map((build) => (
              <article className="saved-build-card" key={build.id}>
                <div>
                  <h4>{build.name}</h4>
                  <p>
                    {build.build?.body} · {build.build?.pickups} ·{" "}
                    {build.build?.finish}
                  </p>
                  <strong>
                    ${(build.total || 0).toLocaleString("en-US")}
                  </strong>
                </div>

                <Link to="/builder">Open Builder</Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Dashboard;
