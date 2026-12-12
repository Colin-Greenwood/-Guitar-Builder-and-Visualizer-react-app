
import { useState } from "react";
import { Link, Routes, Route, Navigate } from "react-router-dom";

import Header from "./Components/Header";
import Footer from "./Components/Footer";
import Home from "./Components/Home";
import ItemList from "./Components/ItemList";
import ItemDetails from "./Components/ItemDetails";
import GuitarBuilder from "./Components/GuitarBuilder";

import "./App.css";

function ProtectedRoute({ isLoggedIn, children }) {
  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );

  const [username, setUsername] = useState(
    localStorage.getItem("username") || ""
  );

  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const isLoggedIn = Boolean(token);

  async function handleAuth(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const usernameInput = formData.get("username");
    const passwordInput = formData.get("password");

    setLoading(true);
    setAuthError("");
    setAuthMessage("");

    const endpoint = isRegistering ? "register" : "login";

    try {
      const response = await fetch(
        `http://localhost:5000/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: usernameInput,
            password: passwordInput,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.user.username);

      setToken(data.token);
      setUsername(data.user.username);
      setAuthMessage(data.message || "Success!");
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");

    setToken("");
    setUsername("");
    setAuthError("");
    setAuthMessage("");
  }

  return (
    <div className="container">
      <Header />

      <nav className="navigation">
        <Link to="/">Home</Link>
        <Link to="/builder">Guitar Builder</Link>

        {isLoggedIn && <Link to="/items">Guitar Parts</Link>}

        {isLoggedIn ? (
          <button type="button" onClick={handleLogout}>
            Log Out
          </button>
        ) : (
          <Link to="/login">Login / Register</Link>
        )}
      </nav>

      <main>
        {isLoggedIn && (
          <p className="auth-status">
            Logged in as: <strong>{username}</strong>
          </p>
        )}

        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/login"
            element={
              isLoggedIn ? (
                <Navigate to="/builder" replace />
              ) : (
                <section className="part-card">
                  <h2>
                    {isRegistering
                      ? "Create Your Account"
                      : "Guitar Builder Login"}
                  </h2>

                  <p>
                    {isRegistering
                      ? "Create an account to save your custom guitars."
                      : "Log in to access your guitar collection."}
                  </p>

                  <form onSubmit={handleAuth}>
                    <label htmlFor="username">Username</label>
                    <input
                      id="username"
                      name="username"
                      type="text"
                      minLength={3}
                      maxLength={20}
                      required
                    />

                    <label htmlFor="password">Password</label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      minLength={8}
                      maxLength={72}
                      required
                    />

                    <button type="submit" disabled={loading}>
                      {loading
                        ? "Please wait..."
                        : isRegistering
                          ? "Create Account"
                          : "Log In"}
                    </button>
                  </form>

                  {authError && (
                    <p className="error-message">{authError}</p>
                  )}

                  {authMessage && (
                    <p className="save-message">{authMessage}</p>
                  )}

                  <p>
                    {isRegistering
                      ? "Already have an account?"
                      : "Don't have an account?"}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setIsRegistering(!isRegistering);
                      setAuthError("");
                      setAuthMessage("");
                    }}
                  >
                    {isRegistering
                      ? "Log In Instead"
                      : "Create an Account"}
                  </button>
                </section>
              )
            }
          />

          <Route
            path="/builder"
            element={
              <ProtectedRoute isLoggedIn={isLoggedIn}>
                <GuitarBuilder token={token} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/items"
            element={
              <ProtectedRoute isLoggedIn={isLoggedIn}>
                <ItemList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/items/:id"
            element={
              <ProtectedRoute isLoggedIn={isLoggedIn}>
                <ItemDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={
              <section className="part-card">
                <h2>Page Not Found</h2>
                <p>The page you requested does not exist.</p>
                <Link to="/" className="nav-button">
                  Return Home
                </Link>
              </section>
            }
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
