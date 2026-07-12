/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Shield, Cpu, Terminal, Sparkles, UserCheck, Activity, Wifi, Lock, Unlock, RefreshCw, Volume2, VolumeX, AlertTriangle, Fingerprint, RefreshCcw } from "lucide-react";

interface CyberBootWelcomeProps {
  onComplete: () => void;
  operatorName?: string;
  operatorEmail?: string;
}

export default function CyberBootWelcome({ onComplete, operatorName = "Parag Patel", operatorEmail = "paragpateld1020@gmail.com" }: CyberBootWelcomeProps) {
  const [bootProgress, setBootProgress] = useState(0);
  const [currentStage, setCurrentStage] = useState(0);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [hexLogs, setHexLogs] = useState<string[]>([]);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  
  // Audio configuration
  const [audioEnabled, setAudioEnabled] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientOscRef = useRef<OscillatorNode | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);

  // Biometric scanning state
  const [scanProgress, setScanProgress] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const scanIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const scanOscRef = useRef<OscillatorNode | null>(null);
  const scanGainRef = useRef<GainNode | null>(null);

  // Live telemetry feeds
  const [latency, setLatency] = useState(12);
  const [coreTemp, setCoreTemp] = useState(37.4);
  const [memoryLoad, setMemoryLoad] = useState(11.8);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const bootStages = [
    { text: "Mounting secure Aegis AI Core subsystems...", duration: 400 },
    { text: "Initializing live memory sockets & physical host descriptors (10.0.12.45)...", duration: 500 },
    { text: "Scanning Windows EDR telemetry receivers for anomaly streams...", duration: 450 },
    { text: "Securing local SIEM persistent database cache clusters...", duration: 550 },
    { text: "Mapping MITRE ATT&CK enterprise threat vectors and rulesets...", duration: 500 },
    { text: "Evaluating neural heuristic model confidence score parameters...", duration: 450 },
    { text: "Decrypting high-level Gemini SOC interaction API keys...", duration: 500 },
    { text: "Verifying active clearance operator authorization matrix: parag1020...", duration: 700 },
    { text: "Systems Initialized. Threat vector logs clear (Aegis Shield SECURE).", duration: 250 }
  ];

  // Helper: Safely initialize Web Audio Context
  const getAudioContext = (): AudioContext => {
    if (!audioCtxRef.current) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new AudioCtxClass();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  // Sound generator: Audio Synthesizer Beep (Diagnostic tick)
  const playBeep = (freq = 800, duration = 0.08, type: OscillatorType = "sine") => {
    if (!audioEnabled) return;
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.value = freq;
      
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio Context blocked by browser safety configuration.", e);
    }
  };

  // Sound generator: Ambient SIEM background grid hum
  const startAmbientHum = () => {
    if (!audioEnabled) return;
    try {
      const ctx = getAudioContext();
      
      // Stop existing if any
      stopAmbientHum();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(55, ctx.currentTime); // Low 55Hz G-note power hum
      
      gain.gain.setValueAtTime(0.0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 2); // Soft fade-in

      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      
      ambientOscRef.current = osc;
      ambientGainRef.current = gain;
    } catch (e) {
      console.warn(e);
    }
  };

  const stopAmbientHum = () => {
    try {
      if (ambientOscRef.current) {
        ambientOscRef.current.stop();
        ambientOscRef.current.disconnect();
        ambientOscRef.current = null;
      }
      if (ambientGainRef.current) {
        ambientGainRef.current.disconnect();
        ambientGainRef.current = null;
      }
    } catch (e) {
      console.warn(e);
    }
  };

  // Sound generator: Active biometric scanning hum sweep
  const startScanHum = () => {
    if (!audioEnabled) return;
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(110, ctx.currentTime); // Standard 110Hz initial base
      
      gain.gain.setValueAtTime(0.0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.1);

      // Simple lowpass filter to make it sound warm/analog
      const biquad = ctx.createBiquadFilter();
      biquad.type = "lowpass";
      biquad.frequency.setValueAtTime(450, ctx.currentTime);

      osc.connect(biquad);
      biquad.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      
      scanOscRef.current = osc;
      scanGainRef.current = gain;
    } catch (e) {
      console.warn(e);
    }
  };

  const updateScanHumFrequency = (percentage: number) => {
    if (!audioEnabled || !scanOscRef.current) return;
    try {
      const ctx = getAudioContext();
      // Linearly sweep frequency upward as scan approaches 100%
      const targetFreq = 110 + (percentage * 5); // 110Hz up to 610Hz
      scanOscRef.current.frequency.setValueAtTime(targetFreq, ctx.currentTime);
    } catch (e) {
      console.warn(e);
    }
  };

  const stopScanHum = () => {
    try {
      if (scanOscRef.current) {
        scanOscRef.current.stop();
        scanOscRef.current.disconnect();
        scanOscRef.current = null;
      }
      if (scanGainRef.current) {
        scanGainRef.current.disconnect();
        scanGainRef.current = null;
      }
    } catch (e) {
      console.warn(e);
    }
  };

  // Sound generator: Grand authorization success chord
  const playSuccessChime = () => {
    if (!audioEnabled) return;
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      
      // Beautiful minor/suspended cyber triad chord (C, G, C, Eb, Bb)
      const freqs = [130.81, 196.00, 261.63, 311.13, 466.16]; 
      
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        
        // Slightly detune to sound lush and dimensional
        osc.detune.setValueAtTime((idx - 2) * 5, now);
        
        gain.gain.setValueAtTime(0.0, now);
        gain.gain.linearRampToValueAtTime(0.04, now + 0.1 + (idx * 0.05));
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now);
        osc.stop(now + 2.6);
      });
    } catch (e) {
      console.warn(e);
    }
  };

  // Toggle master audio
  const toggleAudio = () => {
    const nextState = !audioEnabled;
    setAudioEnabled(nextState);
    if (!nextState) {
      stopAmbientHum();
      stopScanHum();
    } else {
      startAmbientHum();
    }
  };

  // Fluctuating hardware stats simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setLatency(prev => Math.max(8, Math.min(20, prev + (Math.random() > 0.5 ? 1 : -1))));
      setCoreTemp(prev => Math.max(35.2, Math.min(41.8, +(prev + (Math.random() > 0.5 ? 0.1 : -0.1)).toFixed(1))));
      setMemoryLoad(prev => Math.max(10.5, Math.min(14.8, +(prev + (Math.random() > 0.5 ? 0.15 : -0.15)).toFixed(1))));
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  // Generate random scrolling hexadecimal streams
  useEffect(() => {
    const interval = setInterval(() => {
      if (bootProgress < 100) {
        const hexChars = "0123456789ABCDEF";
        let hexString = "";
        for (let i = 0; i < 8; i++) {
          hexString += hexChars[Math.floor(Math.random() * 16)];
        }
        const offset = "0x" + hexString;
        const opcodes = ["MOV", "PUSH", "XOR", "CMP", "JMP", "CALL", "RET", "ADD", "SUB"];
        const registers = ["EAX", "EBX", "ECX", "EDX", "ESI", "EDI", "EBP", "ESP"];
        const randomOp = opcodes[Math.floor(Math.random() * opcodes.length)];
        const randomReg1 = registers[Math.floor(Math.random() * registers.length)];
        const randomReg2 = registers[Math.floor(Math.random() * registers.length)];
        const mockHexLog = `${offset}   [SYS_CORE]   ${randomOp} ${randomReg1}, ${randomReg2}   -- OK`;
        setHexLogs(prev => [...prev.slice(-7), mockHexLog]);
      }
    }, 120);
    return () => clearInterval(interval);
  }, [bootProgress]);

  // Handle automatic EDR diagnostic boot progression
  useEffect(() => {
    let currentIdx = 0;
    let progressTimer: NodeJS.Timeout;
    
    // Auto-initialize audio on first log
    setTimeout(() => {
      startAmbientHum();
    }, 1000);

    const runBootSequence = () => {
      if (currentIdx < bootStages.length) {
        const stage = bootStages[currentIdx];
        setCurrentStage(currentIdx);
        
        // Add log entry
        setTerminalLogs(prev => [
          ...prev,
          `[${new Date().toLocaleTimeString()}] INF >> SYSTEM_INIT: ${stage.text}`
        ]);
        
        playBeep(440 + (currentIdx * 45), 0.05, "sine");

        // Calculate progress percentage
        const nextProgress = Math.min(100, Math.floor(((currentIdx + 1) / bootStages.length) * 100));
        
        // Fluid transition fill
        let currentP = Math.floor((currentIdx / bootStages.length) * 100);
        const steps = 15;
        const pStep = (nextProgress - currentP) / steps;
        let stepCount = 0;

        const interval = setInterval(() => {
          if (stepCount < steps) {
            currentP += pStep;
            setBootProgress(Math.floor(currentP));
            stepCount++;
          } else {
            clearInterval(interval);
          }
        }, stage.duration / steps);

        progressTimer = setTimeout(() => {
          currentIdx++;
          runBootSequence();
        }, stage.duration);
      } else {
        // Core successfully loaded
        setBootProgress(100);
        setIsAuthorized(true);
        playBeep(880, 0.15, "triangle");
        setTerminalLogs(prev => [
          ...prev,
          `[${new Date().toLocaleTimeString()}] SUCCESS >> AEGIS COGNITIVE WORKSPACE AUTHORIZED FOR OPERATOR [parag1020]`,
          `[${new Date().toLocaleTimeString()}] REQUIREMENT >> PRESS AND HOLD BIOMETRIC SENSOR ARRAY TO DECRYPT WORKSPACE`
        ]);
      }
    };

    runBootSequence();

    return () => {
      clearTimeout(progressTimer);
      stopAmbientHum();
      stopScanHum();
    };
  }, []);

  // Biometric hand/fingerprint hold loop handlers
  const handleScanStart = () => {
    if (!isAuthorized || isUnlocking || isScanning) return;
    setIsScanning(true);
    startScanHum();
    
    playBeep(600, 0.1, "sine");

    // Reset scan progress first
    setScanProgress(0);

    scanIntervalRef.current = setInterval(() => {
      setScanProgress(prev => {
        const next = Math.min(100, prev + 5);
        updateScanHumFrequency(next);
        
        // Generate random scan feedback logs
        if (next % 15 === 0) {
          setTerminalLogs(logs => [
            ...logs,
            `[${new Date().toLocaleTimeString()}] SCANNED >> Biometric segment block verified ${next}% -- SECURE`
          ]);
          playBeep(700 + next, 0.04, "sine");
        }

        if (next >= 100) {
          // Success triggered
          if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
          setIsScanning(false);
          stopScanHum();
          playSuccessChime();
          
          setTerminalLogs(logs => [
            ...logs,
            `[${new Date().toLocaleTimeString()}] DECRYPTION_KEYS >> HIGH-CONFIDENCE MATCH IDENTIFIED (Operator: Parag Patel)`,
            `[${new Date().toLocaleTimeString()}] INGESTION >> SYNCHRONIZING SECURE SOCKET CORE MATRIX...`
          ]);
          
          setIsUnlocking(true);
          setTimeout(() => {
            onComplete();
          }, 1400);
        }
        return next;
      });
    }, 60);
  };

  // Auto-scroll logs
  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [terminalLogs, hexLogs]);

  return (
    <div className="fixed inset-0 bg-[#020204] z-[9999] flex flex-col justify-center items-center overflow-hidden font-mono text-slate-300 select-none">
      
      {/* Immersive Scanline overlays and glowing radial patterns */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,24,90,0.3),transparent_75%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(59,130,246,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.035)_1px,transparent_1px)] bg-[size:28px_28px]" />
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.3)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%]" />

      {/* Cyber Sweep Laser HUD Line */}
      <div className="absolute top-0 left-0 w-full h-[2.5px] bg-gradient-to-r from-transparent via-cyan-500/80 to-transparent animate-pulse shadow-[0_0_15px_rgba(34,211,238,0.7)]" style={{
        animation: "cyberRadarScan 5s linear infinite"
      }} />

      <style>{`
        @keyframes cyberRadarScan {
          0% { top: -2%; opacity: 0; }
          10% { opacity: 0.9; }
          90% { opacity: 0.9; }
          100% { top: 102%; opacity: 0; }
        }
        @keyframes rotateOuterRing {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes rotateInnerRing {
          0% { transform: rotate(360deg); }
          100% { transform: rotate(0deg); }
        }
      `}</style>

      {/* Futuristic Holographic SIEM Dashboard Container */}
      <div className="w-full max-w-4xl p-6 sm:p-8 rounded-2xl border border-indigo-500/25 bg-[#040409]/90 backdrop-blur-3xl shadow-[0_0_100px_rgba(30,58,138,0.35)] flex flex-col space-y-6 relative z-10 m-4 overflow-hidden border-t-indigo-500/40">
        
        {/* Neon Light Bars */}
        <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
        <div className="absolute bottom-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />

        {/* Structural Heavy-Metal Brackets */}
        <div className="absolute top-0 left-0 w-12 h-12 border-t-[3px] border-l-[3px] border-cyan-400/45 rounded-tl-xl" />
        <div className="absolute top-0 right-0 w-12 h-12 border-t-[3px] border-r-[3px] border-cyan-400/45 rounded-tr-xl" />
        <div className="absolute bottom-0 left-0 w-12 h-12 border-b-[3px] border-l-[3px] border-cyan-400/45 rounded-bl-xl" />
        <div className="absolute bottom-0 right-0 w-12 h-12 border-b-[3px] border-r-[3px] border-cyan-400/45 rounded-br-xl" />

        {/* Top-Level High-Tech HUD Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-900 pb-5 relative">
          <div className="flex items-center gap-4">
            {/* Spinning Radar Target Node */}
            <div className="relative flex-shrink-0">
              <div className="w-14 h-14 rounded-full border-2 border-dashed border-cyan-400/30 flex items-center justify-center" style={{ animation: "rotateOuterRing 18s linear infinite" }}>
                <div className="w-10 h-10 rounded-full border border-dotted border-indigo-500/40 flex items-center justify-center" style={{ animation: "rotateInnerRing 10s linear infinite" }}>
                  <Shield className="w-5 h-5 text-cyan-400" />
                </div>
              </div>
              <div className="absolute inset-0 bg-cyan-400/10 blur-md rounded-full animate-pulse" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping shrink-0" />
                <h1 className="text-sm font-black tracking-widest text-slate-100 uppercase font-mono">
                  Aegis SIEM Cognitive Array
                </h1>
                <span className="text-[9px] font-mono font-black text-cyan-400 px-2 py-0.5 rounded bg-cyan-950/40 border border-cyan-400/30">L3 CLEARANCE</span>
              </div>
              <span className="text-[9px] uppercase tracking-wider text-slate-500 block font-mono mt-1">Multi-Host Neural Intrusion Shield & Behavioral Decryptor</span>
            </div>
          </div>

          {/* Interactive Sound Settings & Live Diagnostics HUD */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <button
              onClick={toggleAudio}
              className={`p-2 rounded-lg border transition-all ${
                audioEnabled ? "bg-indigo-950/45 text-cyan-400 border-cyan-400/30 hover:bg-indigo-950" : "bg-slate-950 text-slate-600 border-slate-900 hover:text-slate-400"
              }`}
              title="Toggle Audio Feedback Synth"
            >
              {audioEnabled ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <div className="flex gap-2 text-[10px] font-mono text-slate-400">
              <div className="flex items-center gap-1.5 bg-slate-950/80 px-3 py-2 rounded-lg border border-slate-900">
                <span className="text-slate-600 font-bold">RTT</span>
                <span className="text-cyan-400 font-bold">{latency}ms</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-950/80 px-3 py-2 rounded-lg border border-slate-900">
                <span className="text-slate-600 font-bold">TEMP</span>
                <span className="text-emerald-400 font-bold">{coreTemp}&deg;C</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-950/80 px-3 py-2 rounded-lg border border-slate-900 col-span-2">
                <span className="text-slate-600 font-bold">SYS_MEM</span>
                <span className="text-purple-400 font-bold">{memoryLoad}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dual Split Screens: Hex Code Stream & Core Diagnostics Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          
          {/* Opcode Stream */}
          <div className="lg:col-span-5 p-4 rounded-xl bg-slate-950/95 border border-slate-900 h-[190px] flex flex-col justify-end text-left overflow-hidden relative">
            <div className="absolute top-2.5 left-3 flex justify-between items-center w-[92%] border-b border-slate-900/60 pb-1 text-[9px] font-bold text-slate-500 tracking-wider">
              <span>DECRYPTION PIPELINE</span>
              <span className="text-cyan-400 animate-pulse">ACTIVE VECTOR</span>
            </div>
            
            <div className="space-y-1 mt-4">
              {hexLogs.length === 0 ? (
                <div className="text-[10px] text-slate-700 animate-pulse">Synchronizing decryptor feeds...</div>
              ) : (
                hexLogs.map((log, idx) => (
                  <div key={idx} className="text-[9px] font-mono text-slate-500 hover:text-cyan-400/50 transition-colors truncate">
                    {log}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* System Diagnostics Output Console */}
          <div className="lg:col-span-7 p-4 rounded-xl bg-slate-950/95 border border-slate-900 h-[190px] overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-slate-900 flex flex-col justify-end text-left relative">
            <div className="absolute top-2.5 left-3 flex justify-between items-center w-[94%] border-b border-slate-900/60 pb-1 text-[9px] font-bold text-slate-500 tracking-wider">
              <span>SYSTEM EVENT ALIAS</span>
              <span>STATE MATCH</span>
            </div>

            <div className="space-y-1.5 mt-4 overflow-y-auto max-h-[145px] pr-1 scrollbar-thin scrollbar-thumb-slate-900">
              {terminalLogs.map((log, idx) => {
                const isSuccess = log.includes("SUCCESS") || log.includes("Systems Initialized");
                const isWarning = log.includes("WARNING");
                const isScan = log.includes("SCANNED");
                return (
                  <div key={idx} className="text-[10px] sm:text-xs font-mono flex items-start gap-1.5 animate-[fadeIn_0.08s_ease-out]">
                    <span className="text-slate-600 font-bold shrink-0">&raquo;</span>
                    <span className={
                      isSuccess ? "text-emerald-400 font-black" : 
                      isWarning ? "text-amber-400 font-bold animate-pulse" : 
                      isScan ? "text-cyan-400 font-bold" :
                      idx === terminalLogs.length - 1 ? "text-cyan-300 font-bold" : "text-slate-400"
                    }>
                      {log}
                    </span>
                  </div>
                );
              })}
              {bootProgress < 100 && (
                <div className="text-[11px] text-cyan-400 animate-pulse font-bold flex items-center gap-2 mt-1.5 pt-1.5 border-t border-slate-900/40">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Calibrating neural shield vectors... ({bootProgress}%)</span>
                </div>
              )}
              <div ref={logsEndRef} />
            </div>
          </div>

        </div>

        {/* Dynamic Verification Progress HUD */}
        <div className="space-y-3 pt-2">
          <div className="flex justify-between items-center text-[10px] sm:text-xs">
            <span className="text-slate-500 uppercase tracking-widest font-extrabold flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              INTEGRITY VECTOR DESCRIPTOR SEGMENT
            </span>
            <span className="text-cyan-400 font-extrabold font-mono text-xs tracking-wider shadow-cyan-500/20">{bootProgress}% SECURE</span>
          </div>

          <div className="h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-900 p-[2px] relative">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600"
              initial={{ width: "0%" }}
              animate={{ width: `${bootProgress}%` }}
              transition={{ ease: "easeInOut" }}
            />
            {/* Segment markers for tactical grid feeling */}
            <div className="absolute inset-0 flex justify-between pointer-events-none px-4 opacity-40">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="w-[1px] h-full bg-black" />
              ))}
            </div>
          </div>

          {/* Interactive Staged Steps HUD Indicators */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1 text-center">
            {bootStages.slice(0, 6).map((stage, idx) => {
              const active = currentStage >= idx;
              const isChecking = currentStage === idx && bootProgress < 100;
              return (
                <div key={idx} className={`p-2 rounded-lg border text-[9px] font-mono tracking-wider uppercase transition-all duration-300 flex flex-col justify-between h-12 ${
                  isChecking ? "bg-cyan-950/20 border-cyan-400/50 text-cyan-400 animate-pulse shadow-md shadow-cyan-400/5" :
                  active ? "bg-indigo-950/30 border-indigo-500/20 text-indigo-400" : 
                  "bg-slate-950/40 border-slate-900/60 text-slate-700"
                }`}>
                  <span className="text-[7px] text-slate-600 block">STAGE_0{idx + 1}</span>
                  <span className="font-extrabold truncate">
                    {isChecking ? "SCN" : active ? "VLD" : "STB"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Holographic Interactive Unlock Button & Fingerprint Biometric Scanner */}
        <AnimatePresence>
          {isAuthorized && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ type: "spring", stiffness: 90 }}
              className="pt-6 border-t border-slate-900/80 flex flex-col lg:flex-row justify-between items-center gap-6"
            >
              {/* Authenticated Identity Badge */}
              <div className="flex items-center gap-4 w-full lg:w-auto p-4 rounded-xl bg-slate-950/45 border border-slate-900">
                <div className="w-12 h-12 rounded-full bg-indigo-950/50 border border-indigo-500/20 flex items-center justify-center text-cyan-400">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div className="text-left font-mono">
                  <span className="text-[8px] uppercase tracking-widest text-slate-500 block font-bold">Clearance Operator Approved</span>
                  <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider">{operatorName}</h3>
                  <p className="text-[10px] text-cyan-400/90 font-bold select-all">{operatorEmail}</p>
                </div>
              </div>

              {/* State-of-the-Art Biometric Touch / Hold authorization panel */}
              <div className="w-full lg:flex-1 flex flex-col sm:flex-row items-center gap-5 justify-end">
                
                {/* Fingerprint Scanning Status HUD */}
                <div className="text-center sm:text-right font-mono space-y-1">
                  <span className="text-[8px] uppercase tracking-widest text-slate-500 block font-bold">Biometric Authentication Security Gateway</span>
                  {scanProgress < 100 ? (
                    <span className="text-[11px] block font-bold">
                      {isScanning ? (
                        <span className="text-cyan-400 animate-pulse">SCANNING SECURE BIOMETRICS: {scanProgress}%</span>
                      ) : (
                        <span className="text-indigo-400 animate-pulse">TAP SENSOR ARRAY TO DECRYPT</span>
                      )}
                    </span>
                  ) : (
                    <span className="text-[11px] text-emerald-400 font-bold animate-pulse flex items-center gap-1 sm:justify-end">
                      <Unlock className="w-3.5 h-3.5" /> DECRYPTION COMPLETE
                    </span>
                  )}
                </div>

                {/* Cyber Biometric Sensor Array (Interactive Ring Target) */}
                {!isUnlocking ? (
                  <div 
                    onClick={handleScanStart}
                    className={`relative w-20 h-20 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all duration-300 ${
                      isScanning 
                        ? "bg-cyan-950/20 border-cyan-400 shadow-[0_0_25px_rgba(34,211,238,0.5)] scale-105" 
                        : "bg-slate-950/80 border-indigo-500/30 hover:border-cyan-400/50 hover:shadow-[0_0_15px_rgba(34,211,238,0.3)] hover:scale-105"
                    }`}
                  >
                    {/* Ring Scan Line */}
                    {isScanning && (
                      <motion.div 
                        className="absolute inset-0 w-full h-full rounded-full border border-cyan-400/40"
                        initial={{ scale: 0.8, opacity: 1 }}
                        animate={{ scale: 1.3, opacity: 0 }}
                        transition={{ repeat: Infinity, duration: 1.2, ease: "easeOut" }}
                      />
                    )}

                    {/* Laser Sweep Bar overlay */}
                    {isScanning && (
                      <div className="absolute top-0 w-full h-[2px] bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)] animate-pulse" style={{
                        animation: "laserScan 1s linear infinite"
                      }} />
                    )}

                    <Fingerprint className={`w-10 h-10 transition-colors duration-200 ${
                      isScanning ? "text-cyan-400 animate-pulse" : "text-indigo-400 hover:text-cyan-300"
                    }`} />

                    <style>{`
                      @keyframes laserScan {
                        0% { top: 10%; }
                        50% { top: 90%; }
                        100% { top: 10%; }
                      }
                    `}</style>
                  </div>
                ) : (
                  <div className="flex items-center gap-3.5 px-6 py-3.5 rounded-xl bg-slate-950 border border-cyan-400/20 shadow-xl shadow-cyan-500/5">
                    <div className="relative shrink-0">
                      <div className="w-6 h-6 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
                      <Lock className="absolute inset-0 m-auto w-2.5 h-2.5 text-cyan-400 animate-pulse" />
                    </div>
                    <span className="text-[10px] text-cyan-400 font-mono animate-pulse uppercase tracking-widest font-black">Streaming SIEM Aegis Console...</span>
                  </div>
                )}

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Embedded Ambient Telemetry Modules on screen edges (Cinematic HUD Detail) */}
      <div className="absolute top-8 left-8 hidden xl:flex flex-col gap-1.5 text-[9px] text-slate-600 font-mono text-left select-none opacity-40">
        <span>[SYS_SECURITY_VECTOR] SEED_HEX_LOCK: 0x9f1a23e</span>
        <span>[SIEM_STREAM] REMOTE_PEER: LIVE_INGEST_RECEIVER</span>
        <span>[HOST_SOCKETS] CHANNELS: ACTIVE_WINDOWS_EDR</span>
        <span>[DECRYPTOR_ALGORITHM] AES_256_GCM_HMAC</span>
      </div>

      <div className="absolute bottom-8 right-8 hidden xl:flex flex-col gap-1.5 text-[9px] text-slate-600 font-mono text-right select-none opacity-40">
        <span>SECURITY_LEVEL: SENIOR_SOC_LEAD_L3</span>
        <span>CONSOLE_INGEST: ACTIVE_HEARTBEAT_OK</span>
        <span>LOCATION: US-EAST-1 AWS SECURE GATEWAY</span>
        <span>TIMESTAMP_UTC: {new Date().toISOString()}</span>
      </div>
    </div>
  );
}
