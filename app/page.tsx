"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars, useTexture } from "@react-three/drei";
import { useRef, useState } from "react";
import * as THREE from "three";

function Earth({ settings }: any) {
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const waterRef = useRef<THREE.Mesh>(null);
  const atmosphereRef = useRef<THREE.Mesh>(null);
  const fireRef = useRef<THREE.Mesh>(null);

  const earthTexture = useTexture("/textures/earth.jpg");
  const cloudsTexture = useTexture("/textures/clouds.png");

  useFrame(() => {
    if (earthRef.current) earthRef.current.rotation.y += 0.002;
    if (cloudsRef.current) cloudsRef.current.rotation.y += 0.0025;

    if (waterRef.current) {
      const scale = 1 + settings.seaLevel * 0.08;
      waterRef.current.scale.set(scale, scale, scale);
    }

    if (cloudsRef.current) {
      const mat = cloudsRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = 0.25 + settings.pollution * 0.6;
    }

    if (atmosphereRef.current) {
      const mat = atmosphereRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.1 + settings.temperature * 0.25;
    }

    if (fireRef.current) {
      const mat = fireRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = settings.temperature > 0.6 ? 0.6 : 0;
    }
  });

  return (
    <group>
      <mesh ref={earthRef}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshStandardMaterial
          map={earthTexture}
          color={
            new THREE.Color(
              1,
              1 - settings.deforestation * 0.4,
              1 - settings.temperature * 0.25
            )
          }
        />
      </mesh>

      <mesh ref={waterRef}>
        <sphereGeometry args={[2.02, 64, 64]} />
        <meshStandardMaterial color="#2aa8ff" transparent opacity={0.22} />
      </mesh>

      <mesh ref={cloudsRef}>
        <sphereGeometry args={[2.05, 64, 64]} />
        <meshStandardMaterial map={cloudsTexture} transparent opacity={0.35} />
      </mesh>

      <mesh ref={fireRef}>
        <sphereGeometry args={[2.03, 64, 64]} />
        <meshBasicMaterial color="#ff3300" transparent opacity={0} />
      </mesh>

      <mesh ref={atmosphereRef}>
        <sphereGeometry args={[2.2, 64, 64]} />
        <meshBasicMaterial
          color={settings.temperature > 0.7 ? "#ff6633" : "#4da6ff"}
          transparent
          opacity={0.15}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}

export default function Home() {
  const [settings, setSettings] = useState({
    pollution: 0.3,
    temperature: 0.3,
    deforestation: 0.3,
    seaLevel: 0.3,
  });

  const [openInfo, setOpenInfo] = useState<string | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  const toggleInfo = (key: string) => {
    setOpenInfo(openInfo === key ? null : key);
  };

  const setForecast = (type: string) => {
    if (type === "heatwave") {
      setSettings({ pollution: 0.6, temperature: 1, deforestation: 0.3, seaLevel: 0.2 });
    }
    if (type === "flood") {
      setSettings({ pollution: 0.4, temperature: 0.5, deforestation: 0.4, seaLevel: 1 });
    }
    if (type === "wildfire") {
      setSettings({ pollution: 0.5, temperature: 0.9, deforestation: 1, seaLevel: 0.2 });
    }
    if (type === "normal") {
      setSettings({ pollution: 0.2, temperature: 0.2, deforestation: 0.2, seaLevel: 0.2 });
    }
  };

  const regions = [
    { name: "Amazon Rainforest", risk: "Wildfire Risk High", desc: "Deforestation reduces biodiversity and increases fire risk." },
    { name: "Arctic", risk: "Ice Melt Critical", desc: "Rapid warming is accelerating polar ice loss." },
    { name: "Coastal Cities", risk: "Flood Risk High", desc: "Sea level rise threatens population centers." },
    { name: "Industrial Zones", risk: "Air Quality Risk High", desc: "Emissions contribute to warming and pollution." },
  ];

  const overall =
    (settings.pollution +
      settings.temperature +
      settings.deforestation +
      settings.seaLevel) / 4;

  let status = "Stable";
  let color = "text-green-400";

  if (overall > 0.4) {
    status = "At Risk";
    color = "text-yellow-400";
  }
  if (overall > 0.7) {
    status = "Critical";
    color = "text-red-500";
  }

  return (
    <main className="w-screen h-screen bg-black overflow-hidden">
      <Canvas camera={{ position: [0, 0, 6] }}>
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 3, 5]} intensity={3} />
        <Stars radius={100} depth={50} count={5000} factor={4} fade speed={1} />
        <Earth settings={settings} />
        <OrbitControls enableZoom />
      </Canvas>

      <div className="absolute top-6 left-6 text-white bg-black/60 backdrop-blur-md p-5 rounded-2xl w-80 border border-white/10 max-h-[92vh] overflow-y-auto">

        <h1 className="text-3xl font-bold">TerraPulse</h1>
        <p className="text-sm text-gray-300 mb-3">
          Real-time Climate Risk & Disaster Intelligence System
        </p>

        <div className="mb-3">
          <p className="text-xs text-gray-400">Planet Status</p>
          <h2 className={`text-xl font-bold ${color}`}>{status}</h2>
        </div>

        {/* SLIDERS */}
        {[
          { key: "pollution", text: "Air quality affects health and climate stability." },
          { key: "temperature", text: "Heat increases extreme weather events." },
          { key: "deforestation", text: "Forest loss increases wildfire and CO₂ levels." },
          { key: "seaLevel", text: "Rising oceans threaten coastal cities." },
        ].map((item) => (
          <div key={item.key} className="mb-4">
            <div className="flex justify-between">
              <label className="capitalize">
                {item.key === "pollution"
                  ? "Air Quality Risk"
                  : item.key === "temperature"
                  ? "Heatwave Risk"
                  : item.key === "deforestation"
                  ? "Wildfire Risk"
                  : "Flood Risk"}
              </label>

              <button
                className="text-blue-400"
                onClick={() => toggleInfo(item.key)}
              >
                ❓
              </button>
            </div>

            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={(settings as any)[item.key]}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  [item.key]: Number(e.target.value),
                })
              }
              className="w-full"
            />

            {openInfo === item.key && (
              <p className="text-xs text-gray-300 mt-2">
                {item.text}
              </p>
            )}
          </div>
        ))}

        {/* FORECAST MODE */}
        <div className="mt-4 border-t border-white/10 pt-4">
          <h3 className="text-blue-400 font-bold mb-2">🌦️ Forecast Mode</h3>

          <div className="space-y-2">
            <button onClick={() => setForecast("heatwave")} className="w-full bg-orange-600 p-2 rounded-lg">
              🔥 Heatwave Alert
            </button>
            <button onClick={() => setForecast("flood")} className="w-full bg-blue-600 p-2 rounded-lg">
              🌊 Flood Warning
            </button>
            <button onClick={() => setForecast("wildfire")} className="w-full bg-red-600 p-2 rounded-lg">
              🔥 Wildfire Risk
            </button>
            <button onClick={() => setForecast("normal")} className="w-full bg-green-600 p-2 rounded-lg">
              🟢 Normal Conditions
            </button>
          </div>
        </div>

        {/* HOTSPOTS */}
        <div className="mt-4 border-t border-white/10 pt-4">
          <h3 className="text-green-400 font-bold mb-2">🌎 Risk Zones</h3>

          {regions.map((r) => (
            <button
              key={r.name}
              onClick={() =>
                setSelectedRegion(selectedRegion === r.name ? null : r.name)
              }
              className="w-full text-left bg-white/5 hover:bg-white/10 p-2 rounded-lg mb-2"
            >
              <p className="text-sm font-semibold">{r.name}</p>
              <p className="text-xs text-gray-400">{r.risk}</p>

              {selectedRegion === r.name && (
                <p className="text-xs text-gray-300 mt-2">{r.desc}</p>
              )}
            </button>
          ))}
        </div>

        {/* SOLUTIONS */}
        <div className="mt-5 border-t border-white/10 pt-4">
          <h3 className="text-green-400 font-bold mb-2">
            🌱 How Can We Fix This?
          </h3>

          <ul className="text-xs text-gray-300 space-y-2 list-disc list-inside">
            <li>Switch to renewable energy</li>
            <li>Protect forests and ecosystems</li>
            <li>Reduce emissions</li>
            <li>Improve disaster preparedness</li>
            <li>Support climate policy innovation</li>
          </ul>
        </div>

      </div>
    </main>
  );
}