import React, { useMemo, useRef, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, useGLTF } from "@react-three/drei";
import { saveBuild } from "../api";

/* ================= MODEL ================= */
function Model({
  url,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0]
}) {
  const { scene } = useGLTF(url);
  const ref = useRef();

  const obj = useMemo(() => {
    const cloned = scene.clone();
    cloned.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = false;
        o.receiveShadow = false;
      }
    });
    return cloned;
  }, [scene]);

  useFrame(() => {
    if (!ref.current) return;

    ref.current.scale.x += (scale - ref.current.scale.x) * 0.12;
    ref.current.scale.y += (scale - ref.current.scale.y) * 0.12;
    ref.current.scale.z += (scale - ref.current.scale.z) * 0.12;
  });

  return (
    <primitive
      ref={ref}
      object={obj}
      scale={0.001}
      position={position}
      rotation={rotation}
    />
  );
}

/* ================= LABEL ================= */
function PartLabel({ label, position }) {
  return (
    <Html position={position} center distanceFactor={10}>
      <div className="builder3dLabel">{label}</div>
    </Html>
  );
}

/* ================= 3D PREVIEW ================= */
function PcPreview({ parts }) {
  return (
    <Canvas camera={{ position: [2.8, 1.8, 2.8], fov: 55, near: 0.1, far: 200 }}>
      <ambientLight intensity={0.85} />
      <directionalLight position={[6, 8, 6]} intensity={0.9} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.82, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#0b0c12" />
      </mesh>

      <Suspense fallback={null}>
        <Model
          url="/models/case.glb"
          scale={1.9}
          position={[0, -0.25, 0]}
          rotation={[0, 0, 0]}
        />

        {parts.mb && (
          <>
            <Model
              url="/models/motherboard.glb"
              scale={1.05}
              position={[-1.95, 0.42, 0]}
              rotation={[0, Math.PI / 4, 0]}
            />
            <PartLabel label="Motherboard" position={[-1.95, 1.05, 0]} />
          </>
        )}

        {parts.cpu && (
          <>
            <Model
              url="/models/cpu.glb"
              scale={0.75}
              position={[-1.55, -0.15, 1.25]}
              rotation={[0, Math.PI / 4, 0]}
            />
            <PartLabel label="CPU" position={[-1.55, 0.42, 1.25]} />
          </>
        )}

        {parts.ram && (
          <>
            <Model
              url="/models/ram.glb"
              scale={0.72}
              position={[1.55, -0.08, 1.15]}
              rotation={[0, -Math.PI / 4, 0]}
            />
            <PartLabel label="RAM" position={[1.55, 0.48, 1.15]} />
          </>
        )}

        {parts.gpu && (
          <>
            <Model
              url="/models/gpu.glb"
              scale={0.98}
              position={[2.15, 0.35, 0]}
              rotation={[0, -Math.PI / 4, 0]}
            />
            <PartLabel label="GPU" position={[2.15, 0.92, 0]} />
          </>
        )}

        {parts.psu && (
          <>
            <Model
              url="/models/psu.glb"
              scale={0.84}
              position={[1.7, -0.38, -1.35]}
              rotation={[0, -Math.PI / 3, 0]}
            />
            <PartLabel label="PSU" position={[1.7, 0.12, -1.35]} />
          </>
        )}

        {parts.storage && (
          <>
            <Model
              url="/models/storage.glb"
              scale={0.64}
              position={[-1.75, -0.32, -1.35]}
              rotation={[0, Math.PI / 3, 0]}
            />
            <PartLabel label="Storage" position={[-1.75, 0.08, -1.35]} />
          </>
        )}

        {parts.cooler && (
          <>
            <Model
              url="/models/cooler.glb"
              scale={0.8}
              position={[0, 1.18, 0]}
              rotation={[0, 0, 0]}
            />
            <PartLabel label="Cooler" position={[0, 1.75, 0]} />
          </>
        )}

        {parts.case && (
          <>
            <Model
              url="/models/case.glb"
              scale={0.75}
              position={[0, 1.2, -1.9]}
              rotation={[0, Math.PI / 4, 0]}
            />
            <PartLabel label="Extra Case" position={[0, 1.8, -1.9]} />
          </>
        )}
      </Suspense>

      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.7}
        minDistance={2.2}
        maxDistance={6}
      />
    </Canvas>
  );
}

/* ================= HELPERS ================= */
const PART_ORDER = [
  { key: "mb", label: "Motherboard", type: "MOTHERBOARD", optional: false },
  { key: "cpu", label: "CPU", type: "CPU", optional: false },
  { key: "ram", label: "RAM", type: "RAM", optional: false },
  { key: "gpu", label: "GPU", type: "GPU", optional: false },
  { key: "psu", label: "PSU", type: "PSU", optional: false },
  { key: "storage", label: "Storage", type: "STORAGE", optional: true },
  { key: "cooler", label: "Cooler", type: "COOLER", optional: true },
  { key: "case", label: "Case", type: "CASE", optional: true }
];

function parseSpecs(product) {
  try {
    return typeof product.specs_json === "string"
      ? JSON.parse(product.specs_json)
      : product.specs_json || {};
  } catch {
    return {};
  }
}

function uniqById(arr) {
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

/* ================= MAIN ================= */
export default function PcBuilder({
  products = [],
  addToCart,
  token,
  onGoMyBuilds
}) {
  const pcParts = useMemo(
    () => products.filter((p) => p.category === "pc_part"),
    [products]
  );

  const byType = useMemo(() => {
    const map = {
      CPU: [],
      GPU: [],
      RAM: [],
      PSU: [],
      MOTHERBOARD: [],
      STORAGE: [],
      COOLER: [],
      CASE: []
    };

    for (const p of pcParts) {
      const specs = parseSpecs(p);
      const type = String(specs?.type || "").trim().toUpperCase();
      if (map[type]) map[type].push({ ...p, _specs: specs });
    }

    Object.keys(map).forEach((key) => {
      map[key] = uniqById(map[key]);
    });

    return map;
  }, [pcParts]);

  const [selected, setSelected] = useState({
    mb: null,
    cpu: null,
    ram: null,
    gpu: null,
    psu: null,
    storage: null,
    cooler: null,
    case: null
  });

  const [activeType, setActiveType] = useState("CPU");
  const [search, setSearch] = useState("");
  const [buildName, setBuildName] = useState("");
  const [msg, setMsg] = useState("");

  const activeList = useMemo(() => {
    const list = byType[activeType] || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((p) => String(p.name || "").toLowerCase().includes(q));
  }, [byType, activeType, search]);

  const total = useMemo(() => {
    return Object.values(selected)
      .filter(Boolean)
      .reduce((sum, p) => sum + Number(p.price || 0), 0);
  }, [selected]);

  const selectedCount = useMemo(() => {
    return Object.values(selected).filter(Boolean).length;
  }, [selected]);

  const warning = useMemo(() => {
    const mb = selected.mb?._specs;
    const cpu = selected.cpu?._specs;
    const ram = selected.ram?._specs;

    if (
      selected.mb &&
      selected.cpu &&
      mb?.socket &&
      cpu?.socket &&
      String(mb.socket) !== String(cpu.socket)
    ) {
      return `⚠ Socket mismatch: Motherboard (${mb.socket}) vs CPU (${cpu.socket})`;
    }

    if (
      selected.mb &&
      selected.ram &&
      mb?.ramType &&
      ram?.ramType &&
      String(mb.ramType) !== String(ram.ramType)
    ) {
      return `⚠ RAM mismatch: Motherboard (${mb.ramType}) vs RAM (${ram.ramType})`;
    }

    return "";
  }, [selected]);

  function pickByType(type, product) {
    const found = PART_ORDER.find((x) => x.type === type);
    if (!found) return;

    setSelected((prev) => ({
      ...prev,
      [found.key]: product
    }));

    setMsg(`✅ ${product.name} selected`);
  }

  function removePart(key) {
    setSelected((prev) => ({
      ...prev,
      [key]: null
    }));
  }

  function resetBuild() {
    setSelected({
      mb: null,
      cpu: null,
      ram: null,
      gpu: null,
      psu: null,
      storage: null,
      cooler: null,
      case: null
    });
    setMsg("");
  }

  function addBuildToCart() {
    Object.values(selected)
      .filter(Boolean)
      .forEach((part) => addToCart?.(part));

    setMsg("✅ Selected parts added to cart");
  }

  async function saveMyBuild() {
    setMsg("");

    if (!token) {
      setMsg("❌ Please login to save builds.");
      return;
    }

    if (buildName.trim().length < 2) {
      setMsg("❌ Enter build name.");
      return;
    }

    if (total <= 0) {
      setMsg("❌ Select parts first.");
      return;
    }

    try {
      const res = await saveBuild(
        {
          build_name: buildName.trim(),
          parts_json: selected,
          total
        },
        token
      );

      if (!res?.ok) {
        setMsg(res?.error || "❌ Save failed");
        return;
      }

      setMsg("✅ Build saved!");
      setBuildName("");
      onGoMyBuilds?.();
    } catch (err) {
      console.error(err);
      setMsg("❌ Server error");
    }
  }

  return (
    <div className="builderFuturePage">
      <div className="pageHead builderPremiumHead">
        <div>
          <div className="title">Futuristic PC Builder</div>
          <div className="muted">Optimized live builder preview</div>
        </div>

        <div className="builderHeadBadges">
          <div className="badge">{selectedCount} Parts</div>
          <div className="badge">Rs {total.toFixed(2)}</div>
        </div>
      </div>

      <div className="builderFutureStats">
        <div className="builderFutureStatCard">
          <div className="builderFutureStatLabel">Build Cost</div>
          <div className="builderFutureStatValue">Rs {total.toFixed(2)}</div>
        </div>

        <div className="builderFutureStatCard">
          <div className="builderFutureStatLabel">Selected Parts</div>
          <div className="builderFutureStatValue">{selectedCount}</div>
        </div>

        <div className="builderFutureStatCard">
          <div className="builderFutureStatLabel">Current Category</div>
          <div className="builderFutureStatValue">{activeType}</div>
        </div>
      </div>

      <div className="builderFutureLayout">
        <div className="builderFutureLeft">
          <div className="builderFuturePreviewCard">
            <div className="builderFuturePreviewTop">
              <div>
                <div className="title">3D Preview</div>
                <div className="muted">Optimized preview mode</div>
              </div>

              <div className="pill small">
                <span className="dotGold" />
                Live
              </div>
            </div>

            <div className="builderFutureCanvasWrap">
              <PcPreview parts={selected} />
            </div>

            {warning && <div className="warn">{warning}</div>}

            <div className="builderFutureNameBar">
              <input
                className="input"
                placeholder="Build name (Ex: RTX Cyber Build)"
                value={buildName}
                onChange={(e) => setBuildName(e.target.value)}
              />
            </div>

            <div className="action-btns">
              <button className="btn primary" onClick={saveMyBuild}>
                Save Build
              </button>

              <button
                className="btn ghost"
                onClick={addBuildToCart}
                disabled={total === 0}
              >
                Add to Cart
              </button>

              <button className="btn danger" onClick={resetBuild}>
                Reset
              </button>
            </div>

            {msg && <div className="warn">{msg}</div>}
          </div>

          <div className="builderFutureSummaryCard">
            <div className="title">Selected Components</div>
            <div className="muted">Current build summary</div>

            <div className="builderFutureSummaryGrid">
              {PART_ORDER.map((part) => {
                const item = selected[part.key];

                return (
                  <div className="builderFutureSummaryItem" key={part.key}>
                    <div className="builderFutureSummaryTop">
                      <div className="builderFutureSummaryLabel">
                        {part.label}{" "}
                        {part.optional ? (
                          <span className="muted">(optional)</span>
                        ) : null}
                      </div>

                      {item ? (
                        <button
                          className="btnMiniX ghost"
                          onClick={() => removePart(part.key)}
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          className="btnMiniX ghost"
                          onClick={() => setActiveType(part.type)}
                        >
                          Choose
                        </button>
                      )}
                    </div>

                    <div className="builderFutureSummaryValue">
                      {item ? item.name : "Not selected"}
                    </div>

                    <div className="builderFutureSummaryPrice">
                      {item ? `Rs ${Number(item.price || 0).toFixed(2)}` : ""}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="builderFutureRight">
          <div className="builderFuturePartsCard">
            <div className="title">Component Library</div>
            <div className="muted">Choose category and select a part</div>

            <div className="builderFutureTabs">
              {PART_ORDER.map((part) => (
                <button
                  key={part.type}
                  className={`builderFutureTab ${activeType === part.type ? "active" : ""}`}
                  onClick={() => setActiveType(part.type)}
                >
                  {part.label}
                </button>
              ))}
            </div>

            <div className="builderFutureSearchRow">
              <input
                className="input"
                placeholder={`Search in ${activeType}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="badge">{activeList.length} Items</div>
            </div>

            <div className="builderFuturePartList">
              {activeList.length === 0 ? (
                <div className="emptyStateCard card">
                  <div className="title">No parts found</div>
                  <div className="muted">Try another category or keyword.</div>
                </div>
              ) : (
                activeList.map((part) => {
                  const selectedKey = PART_ORDER.find(
                    (x) => x.type === activeType
                  )?.key;

                  const isSelected = selectedKey
                    ? selected[selectedKey]?.id === part.id
                    : false;

                  return (
                    <button
                      key={part.id}
                      className={`builderFuturePartItem ${isSelected ? "selected" : ""}`}
                      onClick={() => pickByType(activeType, part)}
                    >
                      <div className="builderFuturePartTop">
                        <div className="builderFuturePartName">{part.name}</div>
                        <div className="builderFuturePartPrice">
                          Rs {Number(part.price || 0).toFixed(2)}
                        </div>
                      </div>

                      <div className="builderFuturePartBottom">
                        <span>Stock: {part.stock ?? 0}</span>
                        <span>{activeType}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}