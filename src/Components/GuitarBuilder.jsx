
import { useEffect, useMemo, useState } from "react";
import GuitarPreview from "./GuitarPreview";

const API_URL = "http://localhost:5000/api";

const options = {
  body: [
    { name: "Stratocaster", price: 250 },
    { name: "Telecaster", price: 230 },
    { name: "Les Paul", price: 320 },
    { name: "Explorer", price: 340 },
  ],
  pickups: [
    { name: "Three Single-Coils", price: 120 },
    { name: "Two Humbuckers", price: 160 },
    { name: "H-S-S Setup", price: 145 },
  ],
  neck: [
    { name: "Maple Neck", price: 180 },
    { name: "Rosewood Neck", price: 210 },
    { name: "Roasted Maple Neck", price: 245 },
  ],
  hardware: [
    { name: "Chrome Hardware", price: 85 },
    { name: "Black Hardware", price: 105 },
    { name: "Gold Hardware", price: 135 },
  ],
  finish: [
    { name: "Black", price: 75 },
    { name: "Arctic White", price: 75 },
    { name: "Ocean Blue", price: 95 },
    { name: "Candy Apple Red", price: 110 },
    { name: "Surf Green", price: 95 },
  ],
};

const initialBuild = {
  guitarName: "My Custom Guitar",
  body: options.body[0].name,
  pickups: options.pickups[0].name,
  neck: options.neck[0].name,
  hardware: options.hardware[0].name,
  finish: options.finish[0].name,
};

function selectedOption(category, name) {
  return options[category].find((option) => option.name === name);
}

function GuitarBuilder({ token }) {
  const [build, setBuild] = useState(initialBuild);
  const [savedBuilds, setSavedBuilds] = useState([]);
  const [saveMessage, setSaveMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const total = useMemo(
    () =>
      ["body", "pickups", "neck", "hardware", "finish"].reduce(
        (sum, category) =>
          sum + selectedOption(category, build[category]).price,
        0
      ),
    [build]
  );

  // Load saved guitars belonging to the logged-in user.
  useEffect(() => {
    let ignore = false;

    async function loadSavedBuilds() {
      if (!token) {
        setSavedBuilds([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const response = await fetch(`${API_URL}/builds`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Could not load saved builds.");
        }

        const data = await response.json();

        if (!ignore) {
          setSavedBuilds(data);
          setSaveMessage("");
        }
      } catch (error) {
        if (!ignore) {
          console.error("Load builds error:", error);
          setSaveMessage(
            "Could not load saved guitars. Check that the backend is running and log in again if needed."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadSavedBuilds();

    return () => {
      ignore = true;
    };
  }, [token]);

  // Save the current guitar to the database.
  async function saveBuild() {
    if (!token) {
      setSaveMessage("Please log in before saving a guitar.");
      return;
    }

    const name = build.guitarName.trim();

    if (!name) {
      setSaveMessage("Give your guitar a name before saving it.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/builds`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          build: { ...build },
          total,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Could not save guitar build.");
      }

      const saved = await response.json();

      setSavedBuilds((current) => [saved, ...current]);
      setSaveMessage(`"${name}" was saved to the database.`);
    } catch (error) {
      console.error("Save build error:", error);
      setSaveMessage(error.message || "Could not save your guitar.");
    }
  }

  // Load a previously saved guitar into the builder.
  function loadBuild(saved) {
    if (!saved.build) {
      setSaveMessage("This saved build has an invalid format.");
      return;
    }

    setBuild({ ...saved.build });
    setSaveMessage(`Loaded "${saved.name}".`);
  }

  // Delete a saved guitar from the database.
  async function deleteBuild(id) {
    if (!token) {
      setSaveMessage("Please log in before deleting a guitar.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/builds/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Could not delete guitar build.");
      }

      setSavedBuilds((current) =>
        current.filter((saved) => saved.id !== id)
      );

      setSaveMessage("Saved build deleted.");
    } catch (error) {
      console.error("Delete build error:", error);
      setSaveMessage(
        "Could not delete this build. Check the backend connection."
      );
    }
  }

  // Update guitar selections.
  function updateBuild(event) {
    const { name, value } = event.target;

    setBuild((current) => ({
      ...current,
      [name]: value,
    }));
  }

  // Reset the builder to its original selections.
  function resetBuild() {
    setBuild(initialBuild);
    setSaveMessage("");
  }

  return (
    <section className="builder-page">
      <div className="builder-heading">
        <p className="eyebrow">DESIGN YOUR INSTRUMENT</p>
        <h2>Guitar Builder</h2>
        <p>Choose your parts and watch your custom guitar take shape.</p>
      </div>

      <div className="builder-layout">
        <form
          className="builder-controls"
          onSubmit={(event) => event.preventDefault()}
        >
          <label className="builder-field">
            Guitar name
            <input
              name="guitarName"
              value={build.guitarName}
              onChange={updateBuild}
              maxLength={40}
              placeholder="Name your guitar"
            />
          </label>

          {[
            ["body", "Body style"],
            ["pickups", "Pickup configuration"],
            ["neck", "Neck"],
            ["hardware", "Hardware"],
            ["finish", "Body finish"],
          ].map(([category, label]) => (
            <label className="builder-field" key={category}>
              {label}

              <select
                name={category}
                value={build[category]}
                onChange={updateBuild}
              >
                {options[category].map((option) => (
                  <option value={option.name} key={option.name}>
                    {option.name} — ${option.price}
                  </option>
                ))}
              </select>
            </label>
          ))}

          <button
            className="builder-save"
            type="button"
            onClick={saveBuild}
            disabled={!token}
          >
            Save guitar build
          </button>

          <button
            className="builder-reset"
            type="button"
            onClick={resetBuild}
          >
            Reset build
          </button>

          {saveMessage && (
            <p className="save-message" role="status">
              {saveMessage}
            </p>
          )}
        </form>

        <div className="builder-preview-column">
          <div
            className="guitar-render-stage"
            aria-label={`${build.body} live guitar preview`}
          >
            <GuitarPreview
              body={build.body}
              finish={build.finish}
              pickups={build.pickups}
              neck={build.neck}
              hardware={build.hardware}
            />
          </div>

          <div className="build-summary">
            <div>
              <p className="eyebrow">YOUR BUILD</p>
              <h3>{build.guitarName.trim() || "My Custom Guitar"}</h3>
              <p>
                {build.body} · {build.pickups} · {build.neck} ·{" "}
                {build.hardware} · {build.finish}
              </p>
            </div>

            <div className="build-total">
              <span>Estimated total</span>
              <strong>${total.toLocaleString("en-US")}</strong>
            </div>
          </div>

          <p className="preview-note">
            Your guitar preview updates as you change its body, finish,
            pickups, neck, and hardware.
          </p>
        </div>
      </div>

      <section className="saved-builds" aria-labelledby="saved-builds-title">
        <div className="saved-builds-heading">
          <div>
            <p className="eyebrow">YOUR COLLECTION</p>
            <h3 id="saved-builds-title">Saved Guitar Builds</h3>
          </div>

          <span>{savedBuilds.length} saved</span>
        </div>

        {loading ? (
          <p className="saved-empty">Loading saved guitars...</p>
        ) : savedBuilds.length === 0 ? (
          <p className="saved-empty">
            You haven't saved any guitars yet. Configure a guitar above and
            select "Save guitar build".
          </p>
        ) : (
          <div className="saved-build-list">
            {savedBuilds.map((saved) => (
              <article className="saved-build-card" key={saved.id}>
                <div>
                  <h4>{saved.name}</h4>

                  <p>
                    {saved.build.body} · {saved.build.finish} ·{" "}
                    {saved.build.pickups}
                  </p>

                  <strong>
                    ${(saved.total || 0).toLocaleString("en-US")}
                  </strong>
                </div>

                <div className="saved-build-actions">
                  <button
                    type="button"
                    onClick={() => loadBuild(saved)}
                  >
                    Load
                  </button>

                  <button
                    type="button"
                    className="delete-build"
                    onClick={() => deleteBuild(saved.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default GuitarBuilder;
