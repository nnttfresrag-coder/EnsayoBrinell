/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowDown, 
  RotateCcw, 
  Search, 
  Info, 
  Settings2, 
  Activity,
  Layers,
  Cog,
  ShieldCheck
} from 'lucide-react';

// --- Types ---
type TestStep = 'initial' | 'applying' | 'done' | 'zoom';

interface Material {
  name: string;
  hb: number;
  color: string;
  description: string;
}

const MATERIALS: Material[] = [
  { name: 'Aluminio', hb: 60, color: '#e2e8f0', description: 'Material blando, huella profunda.' },
  { name: 'Cobre', hb: 100, color: '#fbd38d', description: 'Dureza media.' },
  { name: 'Acero Suave', hb: 150, color: '#cbd5e0', description: 'Material estándar de construcción.' },
  { name: 'Acero Templado', hb: 300, color: '#718096', description: 'Alta dureza, huella superficial.' },
];

// --- Components ---

export default function App() {
  const [step, setStep] = useState<TestStep>('initial');
  const [material, setMaterial] = useState<Material>(MATERIALS[2]);
  const [force, setForce] = useState(3000); // Kp
  const [ballDiameter, setBallDiameter] = useState(10); // mm
  
  // Calculate indentation dimensions
  // HB = F / (pi * D * h)
  // h = F / (pi * D * HB)
  const h = force / (Math.PI * ballDiameter * material.hb);
  // d = sqrt(D^2 - (D - 2h)^2)
  const d = Math.sqrt(Math.pow(ballDiameter, 2) - Math.pow(ballDiameter - 2 * h, 2));

  const resetTest = () => {
    setStep('initial');
  };

  const startTest = () => {
    setStep('applying');
    setTimeout(() => {
      setStep('done');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 py-6 px-4 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <Activity size={24} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Simulador de Ensayo Brinell</h1>
          </div>
          <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#simulacion" className="hover:text-blue-600 transition-colors">Simulación</a>
            <a href="#teoria" className="hover:text-blue-600 transition-colors">Teoría</a>
            <a href="#aplicaciones" className="hover:text-blue-600 transition-colors">Aplicaciones</a>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12 space-y-20">
        
        {/* Simulation Section */}
        <section id="simulacion" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="relative bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200 aspect-video lg:aspect-auto h-[500px]">
              <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] opacity-30" />
              
              {/* Simulation Canvas */}
              <div className="relative w-full h-full flex items-center justify-center p-8">
                <Stage 
                  step={step} 
                  material={material} 
                  h={h} 
                  D={ballDiameter} 
                  d={d} 
                />

                {/* Force Indicator */}
                <AnimatePresence>
                  {step === 'applying' && (
                    <motion.div 
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="absolute top-10 left-1/2 -translate-x-1/2 flex flex-col items-center"
                    >
                      <motion.div 
                        animate={{ y: [0, 5, 0] }} 
                        transition={{ repeat: Infinity, duration: 0.5 }}
                        className="text-blue-600 mb-1"
                      >
                        <ArrowDown size={32} strokeWidth={3} />
                      </motion.div>
                      <span className="font-mono font-bold bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                        {force} Kp
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Labels during Zoom */}
                {step === 'zoom' && (
                  <div className="absolute inset-0 pointer-events-none">
                    {/* Placeholder for labels if needed in overlay */}
                  </div>
                )}
              </div>

              {/* Progress UI */}
              <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Estado del Ensayo</p>
                  <p className="text-lg font-semibold text-slate-700">
                    {step === 'initial' && "Listo para comenzar"}
                    {step === 'applying' && "Aplicando carga gradual..."}
                    {step === 'done' && "Huella generada"}
                    {step === 'zoom' && "Vista detallada de la impronta"}
                  </p>
                </div>
                
                <div className="flex gap-3">
                  {step === 'initial' ? (
                    <button 
                      onClick={startTest}
                      className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-200 transition-all flex items-center gap-2"
                    >
                      Iniciar Ensayo <ArrowDown size={18} />
                    </button>
                  ) : (
                    <>
                      <button 
                        onClick={resetTest}
                        className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-all flex items-center gap-2 border border-slate-200"
                      >
                        <RotateCcw size={18} /> Reiniciar
                      </button>
                      {step === 'done' && (
                        <button 
                          onClick={() => setStep('zoom')}
                          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-200 transition-all flex items-center gap-2"
                        >
                          <Search size={18} /> Ver Detalle
                        </button>
                      )}
                      {step === 'zoom' && (
                        <button 
                          onClick={() => setStep('done')}
                          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 transition-all flex items-center gap-2"
                        >
                          <Layers size={18} /> Volver a General
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Controls Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-8">
              <div className="flex items-center gap-2 text-slate-800 font-bold border-b border-slate-100 pb-4">
                <Settings2 size={20} className="text-blue-500" />
                Parámetros del Ensayo
              </div>

              {/* Material Selection */}
              <div className="space-y-4">
                <label className="text-sm font-bold text-slate-500 flex justify-between items-center">
                  MATERIAL DE LA PROBETA
                  <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded uppercase tracking-tighter">Probeta de 20mm</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {MATERIALS.map((m) => (
                    <button
                      key={m.name}
                      onClick={() => {
                        setMaterial(m);
                        resetTest();
                      }}
                      className={`p-3 rounded-xl border text-sm font-semibold transition-all ${
                        material.name === m.name 
                          ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm' 
                          : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-400 italic px-1 leading-relaxed">
                  {material.description}
                </p>
              </div>

              {/* Force & Diameter Slider */}
              <div className="space-y-6 pt-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm font-bold">
                    <span className="text-slate-500">CARGA APLICADA (F)</span>
                    <span className="text-blue-600 font-mono">{force} Kp</span>
                  </div>
                  <input 
                    type="range" min="500" max="3000" step="500" 
                    value={force} 
                    onChange={(e) => {
                      setForce(Number(e.target.value));
                      resetTest();
                    }}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm font-bold">
                    <span className="text-slate-500">DIÁMETRO BOLA (D)</span>
                    <span className="text-blue-600 font-mono">{ballDiameter} mm</span>
                  </div>
                  <input 
                    type="range" min="2.5" max="10" step="2.5" 
                    value={ballDiameter} 
                    onChange={(e) => {
                      setBallDiameter(Number(e.target.value));
                      resetTest();
                    }}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>
              </div>

              {/* Real-time Result */}
              <div className="pt-6 border-t border-slate-100">
                <div className="bg-slate-900 rounded-xl p-6 text-white overflow-hidden relative group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <ShieldCheck size={80} />
                  </div>
                  <p className="text-[10px] font-black tracking-[0.2em] text-slate-400 mb-1">CÁLCULO TEÓRICO</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-blue-400">{material.hb}</span>
                    <span className="text-xl font-bold text-slate-300">HB</span>
                  </div>
                  <div className="mt-4 space-y-1 text-xs text-slate-400">
                    <p className="flex justify-between"><span>Profundidad (h):</span> <span className="text-slate-200 font-mono">{h.toFixed(3)} mm</span></p>
                    <p className="flex justify-between"><span>Diám. Huella (d):</span> <span className="text-slate-200 font-mono">{d.toFixed(2)} mm</span></p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </section>

        {/* Theory Section */}
        <section id="teoria" className="space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h2 className="text-3xl font-extrabold text-slate-900">¿Qué medimos en el Ensayo Brinell?</h2>
            <p className="text-lg text-slate-600">
              El ensayo de dureza Brinell mide la resistencia de un material a ser penetrado. Se basa en la relación entre la carga aplicada y el área de la huella permanente que deja un penetrador esférico.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                <Info size={24} />
              </div>
              <h3 className="text-xl font-bold">Relación Propiedades</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                La dureza está directamente relacionada con la <strong>resistencia a la tracción</strong>. En muchos aceros, existe una proporcionalidad constante (aproximadamente Resistencia ≈ 3.45 × HB) que permite estimar propiedades mecánicas sin ensayos destructivos costosos.
              </p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center">
                <Cog size={24} />
              </div>
              <h3 className="text-xl font-bold">Resistencia al Desgaste</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Una alta dureza superficial previene que el material se raye o erosione por contacto. Es inversamente proporcional a la <strong>ductilidad</strong>: un material muy duro suele ser frágil (rompe sin deformarse).
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center">
                <ShieldCheck size={24} />
              </div>
              <h3 className="text-xl font-bold">Uniformidad</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                A diferencia de Vickers o Rockwell, el ensayo Brinell usa un penetrador grande, lo que ayuda a promediar las heterogeneidades del material y defectos locales del grano.
              </p>
            </div>
          </div>
        </section>

        {/* Applications / Gear Section */}
        <section id="aplicaciones" className="bg-slate-900 rounded-[32px] p-8 md:p-16 text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-blue-600/20 to-transparent pointer-events-none" />
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <span className="text-blue-400 font-bold tracking-widest text-sm uppercase">Caso de Estudio: Engranajes</span>
                <h2 className="text-4xl font-black leading-tight italic">Dureza Selectiva vs. Tenacidad del Núcleo</h2>
                <p className="text-slate-400 text-lg leading-relaxed">
                  En un engranaje de alto rendimiento, necesitamos propiedades opuestas en diferentes partes de la pieza para evitar fallos catastróficos.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex gap-4 group">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center group-hover:bg-blue-500 transition-colors">
                    <span className="font-bold">1</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-xl text-blue-400">Superficie (Dientes)</h4>
                    <p className="text-slate-400 text-sm">Alta Dureza para máxima resistencia al desgaste y fatiga superficial. Se logra mediante tratamientos térmicos (temple, cementación).</p>
                  </div>
                </div>

                <div className="flex gap-4 group">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-500/50 flex items-center justify-center group-hover:bg-indigo-500 transition-colors">
                    <span className="font-bold">2</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-xl text-indigo-400">Zona Interna (Núcleo)</h4>
                    <p className="text-slate-400 text-sm">Tenacidad y Ductilidad para absorber impactos y cargas de choque. Un engranaje "duro en todo su volumen" se rompería como cristal ante un tirón.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="bg-slate-800/50 border border-slate-700 p-8 rounded-3xl backdrop-blur-sm space-y-8">
                <h3 className="text-2xl font-bold flex items-center gap-3">
                  <Search className="text-blue-500" /> ¿Cuándo elegir Alta Dureza?
                </h3>
                <ul className="space-y-4 text-slate-300">
                  <li className="flex items-start gap-3">
                    <div className="mt-1 w-2 h-2 rounded-full bg-blue-500" />
                    <span><strong>Resistencia abrasiva:</strong> Cuando hay partículas de arena, polvo o rozamiento metal-metal constante.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="mt-1 w-2 h-2 rounded-full bg-blue-500" />
                    <span><strong>Mantenimiento de forma:</strong> En herramientas de corte o punzones que no deben deformarse plásticamente.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="mt-1 w-2 h-2 rounded-full bg-blue-500" />
                    <span><strong>Componentes de apoyo:</strong> Pistas de rodamiento donde la presión de contacto es extrema.</span>
                  </li>
                </ul>
                <div className="p-4 bg-orange-500/10 border border-orange-500/30 rounded-xl text-orange-200 text-xs leading-relaxed">
                  <strong>Aviso de Ingeniería:</strong> El incremento de dureza suele venir acompañado de un aumento en la propensión a la corrosión bajo tensión y fragilización por hidrógeno.
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200 py-12 px-4 mt-20">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3 opacity-50">
            <Activity size={20} />
            <p className="text-sm font-semibold">Simulador de Ingeniería Metalúrgica</p>
          </div>
          <p className="text-slate-400 text-xs text-center">
            &copy; {new Date().getFullYear()} - Basado en estándares ISO 6506 / ASTM E10
          </p>
        </div>
      </footer>
    </div>
  );
}

// --- Stages Component ---

function Stage({ step, material, h, D, d }: { step: TestStep, material: Material, h: number, D: number, d: number }) {
  // Conversions from mm to SVG units
  // Let's assume diameter D=10mm maps to 100 units
  const scale = 10;
  const svgD = D * scale;
  const svgH = h * scale;
  const svgR = svgD / 2;
  const svgD_huella = d * scale;

  const isZoom = step === 'zoom';

  return (
    <div className="w-full h-full flex flex-col items-center justify-center transition-all duration-700">
      <AnimatePresence mode="wait">
        {!isZoom ? (
          <motion.div 
            key="general"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="w-full h-full flex items-center justify-center relative"
          >
            <svg viewBox="0 0 400 300" className="w-[400px] h-[300px]">
              {/* Material Block */}
              <rect x="50" y="180" width="300" height="100" fill={material.color} className="transition-colors duration-500" rx="4" />
              <line x1="50" y1="180" x2="350" y2="180" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 2" />
              
              {/* Indentation (Masked for realism) */}
              <mask id="dentMask">
                <rect x="0" y="0" width="400" height="400" fill="white" />
                {step !== 'initial' && (
                  <circle cx="200" cy={180 - svgR + svgH} r={svgR} fill="black" />
                )}
              </mask>
              
              {/* The "Deformed" Surface */}
              <motion.path 
                initial={false}
                animate={{ 
                  d: step === 'initial' 
                    ? "M 50 180 L 350 180 L 350 280 L 50 280 Z" 
                    : `M 50 180 L ${200 - svgD_huella/2} 180 A ${svgR} ${svgR} 0 0 0 ${200 + svgD_huella/2} 180 L 350 180 L 350 280 L 50 280 Z`
                }}
                fill={material.color}
                className="transition-colors duration-500"
              />

              {/* Indenter Ball */}
              <motion.circle 
                cx="200" 
                initial={{ cy: 100 }}
                animate={{ 
                  cy: step === 'initial' ? 80 : 180 - svgR + svgH,
                  transition: { 
                    duration: step === 'applying' ? 2 : 0.5,
                    ease: step === 'applying' ? "easeInOut" : "easeOut"
                  }
                }}
                r={svgR}
                fill="url(#ballGradient)"
                stroke="#475569"
                strokeWidth="1"
              />

              <defs>
                <radialGradient id="ballGradient" cx="30%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#f8fafc" />
                  <stop offset="60%" stopColor="#94a3b8" />
                  <stop offset="100%" stopColor="#475569" />
                </radialGradient>
              </defs>
            </svg>
          </motion.div>
        ) : (
          <motion.div 
            key="zoom"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="w-full h-full flex flex-col md:flex-row items-center justify-around gap-8"
          >
            {/* Cross Section Detail */}
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold text-slate-400 mb-2">SECCIÓN TRANSVERSAL</span>
              <svg viewBox="0 0 200 150" className="w-[200px] h-[150px] bg-white rounded-lg shadow-inner p-2 border border-slate-100">
                {/* Surface */}
                <path d={`M 20 70 L ${100 - svgD_huella/2} 70 A ${svgR} ${svgR} 0 0 0 ${100 + svgD_huella/2} 70 L 180 70`} fill="none" stroke="#64748b" strokeWidth="2" />
                {/* Indentation Shadow */}
                <path d={`M ${100 - svgD_huella/2} 70 A ${svgR} ${svgR} 0 0 0 ${100 + svgD_huella/2} 70 Z`} fill={material.color} />
                
                {/* Height Label h */}
                <line x1="100" y1="70" x2="100" y2={70 + svgH} stroke="#ef4444" strokeWidth="1.5" markerEnd="url(#arrowRed)" />
                <text x="105" y={70 + svgH/2 + 4} fill="#ef4444" fontSize="10" fontWeight="bold">h</text>
                
                {/* Diameter D Label */}
                <line x1="130" y1="70" x2="130" y2="20" stroke="#3b82f6" strokeWidth="1" strokeDasharray="2 2" />
                <line x1="100" y1="20" x2="100" y2="70" stroke="#3b82f6" strokeWidth="1" strokeDasharray="2 2" />
                <circle cx="100" cy={70 - svgR + svgH} r={svgR} fill="none" stroke="#3b82f6" strokeWidth="1" opacity="0.4" />
                <line x1="100" y1={70 - svgR + svgH} x2={100 + svgR} y2={70 - svgR + svgH} stroke="#3b82f6" strokeWidth="1.5" />
                <text x="110" y={70 - svgR + svgH - 5} fill="#3b82f6" fontSize="10" fontWeight="bold">R = D/2</text>

                <defs>
                  <marker id="arrowRed" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill="#ef4444" />
                  </marker>
                </defs>
              </svg>
            </div>

            {/* Top View Detail */}
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold text-slate-400 mb-2">VISTA EN PLANTA</span>
              <svg viewBox="0 0 150 150" className="w-[150px] h-[150px] bg-white rounded-lg shadow-inner p-2 border border-slate-100">
                <circle cx="75" cy="75" r={svgD_huella/2} fill="url(#indentGradient)" stroke="#64748b" strokeWidth="1" />
                
                {/* Diameter d Label */}
                <line x1={75 - svgD_huella/2} y1="75" x2={75 + svgD_huella/2} y2="75" stroke="#10b981" strokeWidth="2" />
                <line x1={75 - svgD_huella/2} y1="70" x2={75 - svgD_huella/2} y2="80" stroke="#10b981" strokeWidth="2" />
                <line x1={75 + svgD_huella/2} y1="70" x2={75 + svgD_huella/2} y2="80" stroke="#10b981" strokeWidth="2" />
                <text x="75" y="90" textAnchor="middle" fill="#10b981" fontSize="12" fontWeight="black">d</text>

                <defs>
                  <radialGradient id="indentGradient" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#1e293b" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#64748b" stopOpacity="0.1" />
                  </radialGradient>
                </defs>
              </svg>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
