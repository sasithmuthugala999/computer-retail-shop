import React, { useEffect, useState } from "react";
import { fetchBuilds, deleteBuild } from "../api";

export default function MyBuilds({ token }) {
  const [builds, setBuilds] = useState([]);
  const [msg, setMsg] = useState("");

  async function loadBuilds() {
    setMsg("");

    if (!token) return;

    try {
      const res = await fetchBuilds(token);

      if (Array.isArray(res)) {
        setBuilds(res);
        return;
      }

      if (res?.ok && Array.isArray(res.builds)) {
        setBuilds(res.builds);
        return;
      }

      setBuilds([]);
    } catch (err) {
      console.error(err);
      setMsg("❌ Failed to load builds");
    }
  }

  useEffect(() => {
    loadBuilds();
  }, [token]);

  async function removeBuild(id) {
    if (!token) return;

    try {
      const res = await deleteBuild(id, token);

      if (!res?.ok) {
        setMsg(res?.error || "❌ Delete failed");
        return;
      }

      setMsg("✅ Build deleted");
      loadBuilds();
    } catch (err) {
      console.error(err);
      setMsg("❌ Server error");
    }
  }

  return (
    <div className="myBuildsPremiumPage">
      <div className="pageHead myBuildsHead">
        <div>
          <div className="title">My Builds</div>
          <div className="muted">Your premium saved PC configurations</div>
        </div>

        <button className="btn ghost" onClick={loadBuilds}>
          Refresh
        </button>
      </div>

      {msg && <div className="warn">{msg}</div>}

      <div className="myBuildsGrid">
        {builds.length === 0 ? (
          <div className="card emptyStateCard">
            <div className="title">No builds saved yet</div>
            <div className="muted">Go to PC Builder and save your first build.</div>
          </div>
        ) : (
          builds.map((build) => (
            <div className="card myBuildCard" key={build.id}>
              <div className="myBuildTop">
                <div>
                  <div className="myBuildName">
                    {build.build_name || "Untitled Build"}
                  </div>
                  <div className="muted" style={{ marginTop: 4 }}>
                    Build ID: {build.id}
                  </div>
                </div>

                <div className="pill small">
                  <span className="dotGold" />
                  Saved
                </div>
              </div>

              <div className="myBuildMeta">
                <div className="myBuildMetaBox">
                  <span className="muted">Total</span>
                  <strong>Rs {Number(build.total || 0).toFixed(2)}</strong>
                </div>

                <div className="myBuildMetaBox">
                  <span className="muted">Created</span>
                  <strong>
                    {build.created_at
                      ? String(build.created_at).slice(0, 10)
                      : "N/A"}
                  </strong>
                </div>
              </div>

              <div className="myBuildBottom">
                <div className="muted">
                  Premium custom PC configuration saved to your account.
                </div>

                <button
                  className="btn danger"
                  onClick={() => removeBuild(build.id)}
                >
                  Delete Build
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}