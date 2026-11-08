import React, { useEffect, useMemo, useState } from "react";
import { adminFetchAnalytics } from "../api";

export default function AdminAnalytics() {
  const token = localStorage.getItem("token");

  const [stats, setStats] = useState({
    total_orders: 0,
    total_revenue: 0
  });
  const [topProducts, setTopProducts] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    setMsg("");

    try {
      const res = await adminFetchAnalytics(token);

      if (!res?.ok) {
        setMsg(res?.error || "Failed to load analytics");
        return;
      }

      setStats(res.stats || { total_orders: 0, total_revenue: 0 });
      setTopProducts(Array.isArray(res.topProducts) ? res.topProducts : []);
    } catch (err) {
      console.error(err);
      setMsg("❌ Server error");
    }
  }

  const bestSeller = useMemo(() => {
    if (!topProducts.length) return null;
    return topProducts[0];
  }, [topProducts]);

  const totalSold = useMemo(() => {
    return topProducts.reduce((sum, item) => sum + Number(item.sold || 0), 0);
  }, [topProducts]);

  const avgRevenuePerOrder = useMemo(() => {
    const orders = Number(stats.total_orders || 0);
    const revenue = Number(stats.total_revenue || 0);
    if (!orders) return 0;
    return revenue / orders;
  }, [stats]);

  return (
    <div className="netflixAdminPage">
      <div className="netflixGlow glowLeft" />
      <div className="netflixGlow glowRight" />

      <section className="netflixAdminHero">
        <div>
          <div className="netflixAdminBadge">ADMIN CONTROL ROOM</div>
          <h1 className="netflixAdminTitle">TEAM-ZONE Dashboard</h1>
          <p className="netflixAdminText">
            Premium ecommerce performance overview with top-selling products,
            revenue signals, and live business health indicators.
          </p>
        </div>

        <button className="btn ghost" onClick={loadAnalytics}>
          Refresh
        </button>
      </section>

      {msg && <div className="warn">{msg}</div>}

      <section className="netflixHeroStats">
        <div className="netflixHeroCard featured">
          <div className="netflixHeroLabel">Total Revenue</div>
          <div className="netflixHeroValue">
            Rs {Number(stats.total_revenue || 0).toFixed(2)}
          </div>
          <div className="netflixHeroSub">Overall revenue across all orders</div>
        </div>

        <div className="netflixHeroCard">
          <div className="netflixHeroLabel">Orders</div>
          <div className="netflixHeroValue">
            {Number(stats.total_orders || 0)}
          </div>
          <div className="netflixHeroSub">Processed customer orders</div>
        </div>

        <div className="netflixHeroCard">
          <div className="netflixHeroLabel">Best Seller</div>
          <div className="netflixHeroValue small">
            {bestSeller ? bestSeller.name : "No data"}
          </div>
          <div className="netflixHeroSub">Top performing item</div>
        </div>

        <div className="netflixHeroCard">
          <div className="netflixHeroLabel">Avg / Order</div>
          <div className="netflixHeroValue">
            Rs {Number(avgRevenuePerOrder || 0).toFixed(2)}
          </div>
          <div className="netflixHeroSub">Average revenue per order</div>
        </div>
      </section>

      <section className="netflixDashboardGrid">
        <div className="netflixPanel wide">
          <div className="netflixPanelTop">
            <div>
              <div className="title">Top Selling Products</div>
              <div className="muted">Ranked by sold quantity</div>
            </div>
          </div>

          <div className="netflixTopList">
            {topProducts.length === 0 ? (
              <div className="netflixEmptyState">
                <div className="title">No sales data yet</div>
                <div className="muted">
                  Orders will start showing analytics here.
                </div>
              </div>
            ) : (
              topProducts.map((item, index) => {
                const sold = Number(item.sold || 0);
                const width =
                  totalSold > 0 ? Math.max(8, (sold / totalSold) * 100) : 8;

                return (
                  <div className="netflixTopRow" key={`${item.name}-${index}`}>
                    <div className="netflixTopLeft">
                      <div className="netflixRankBox">#{index + 1}</div>

                      <div className="netflixTopMeta">
                        <div className="netflixTopName">{item.name}</div>
                        <div className="muted">Top performing product</div>
                      </div>
                    </div>

                    <div className="netflixTopRight">
                      <div className="netflixTopSold">{sold} sold</div>
                    </div>

                    <div className="netflixBarTrack">
                      <div
                        className="netflixBarFill"
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="netflixPanel">
          <div className="netflixPanelTop">
            <div>
              <div className="title">System Snapshot</div>
              <div className="muted">Business health overview</div>
            </div>
          </div>

          <div className="netflixMiniGrid">
            <div className="netflixMiniCard">
              <span className="muted">Orders Health</span>
              <strong>
                {Number(stats.total_orders || 0) > 0 ? "Active" : "Idle"}
              </strong>
            </div>

            <div className="netflixMiniCard">
              <span className="muted">Revenue Flow</span>
              <strong>
                {Number(stats.total_revenue || 0) > 0 ? "Positive" : "Pending"}
              </strong>
            </div>

            <div className="netflixMiniCard">
              <span className="muted">Best Seller Qty</span>
              <strong>{bestSeller ? Number(bestSeller.sold || 0) : 0}</strong>
            </div>

            <div className="netflixMiniCard">
              <span className="muted">Ranked Products</span>
              <strong>{topProducts.length}</strong>
            </div>
          </div>

          <div className="netflixPulseStatus">
            <span className="netflixPulseDot" />
            Analytics engine online
          </div>
        </div>

        <div className="netflixPanel">
          <div className="netflixPanelTop">
            <div>
              <div className="title">Revenue Intelligence</div>
              <div className="muted">Core business indicators</div>
            </div>
          </div>

          <div className="netflixInsightList">
            <div className="netflixInsightRow">
              <span>Total Revenue</span>
              <strong>Rs {Number(stats.total_revenue || 0).toFixed(2)}</strong>
            </div>

            <div className="netflixInsightRow">
              <span>Total Orders</span>
              <strong>{Number(stats.total_orders || 0)}</strong>
            </div>

            <div className="netflixInsightRow">
              <span>Total Units Sold</span>
              <strong>{totalSold}</strong>
            </div>

            <div className="netflixInsightRow">
              <span>Average Order Value</span>
              <strong>Rs {Number(avgRevenuePerOrder || 0).toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}