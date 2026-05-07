import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import SyntaxSection from "./components/SyntaxSection";
import AssemblerStructure from "./components/AssemblerStructure";
import AssemblerDemo from "./components/AssemblerDemo";
import ErrorHandling from "./components/ErrorHandling";
import CppCode from "./components/CppCode";
import { SAMPLE_PROGRAMS } from "./assembler/miniasm";

const HeroSection = () => (
  <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
    {/* Background Grid */}
    <div
      className="absolute inset-0 opacity-10"
      style={{
        backgroundImage:
          "linear-gradient(rgba(59,130,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.3) 1px, transparent 1px)",
        backgroundSize: "50px 50px",
      }}
    />

    {/* Glow Effects */}
    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />

    <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
      {/* Badge */}
      <div className="inline-flex items-center gap-2 bg-blue-600/10 border border-blue-500/20 rounded-full px-4 py-2 mb-8">
        <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
        <span className="text-blue-400 text-sm code-font">
          System Software Design — Assembler Lab
        </span>
      </div>

      {/* Title */}
      <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
        Mini
        <span className="gradient-text">ASM</span>
        <br />
        <span className="text-3xl md:text-5xl font-bold text-gray-300">
          Two-Pass Assembler
        </span>
      </h1>

      <p className="text-gray-400 text-xl max-w-3xl mx-auto mb-10 leading-relaxed">
        A complete assembler design for a user-defined language with{" "}
        <span className="text-blue-400 font-medium">5 instructions</span>,{" "}
        <span className="text-purple-400 font-medium">2 statement types</span>, symbol
        resolution, and comprehensive error detection.
      </p>

      {/* Feature Pills */}
      <div className="flex flex-wrap justify-center gap-3 mb-10">
        {[
          { label: "LOAD", color: "blue" },
          { label: "STORE", color: "purple" },
          { label: "ADD", color: "green" },
          { label: "JUMP", color: "yellow" },
          { label: "HALT", color: "red" },
          { label: "DATA", color: "pink" },
        ].map((item) => (
          <span
            key={item.label}
            className={`px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-${item.color}-400 code-font font-bold text-sm`}
          >
            {item.label}
          </span>
        ))}
      </div>

      {/* CTA Buttons */}
      <div className="flex flex-wrap justify-center gap-4">
        <button
          onClick={() =>
            document
              .getElementById("demo")
              ?.scrollIntoView({ behavior: "smooth" })
          }
          className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl text-lg hover:from-blue-500 hover:to-purple-500 transition-all glow-blue"
        >
          ⚡ Try Live Demo
        </button>
        <button
          onClick={() =>
            document
              .getElementById("syntax")
              ?.scrollIntoView({ behavior: "smooth" })
          }
          className="px-8 py-4 bg-gray-800 text-white font-bold rounded-xl text-lg hover:bg-gray-700 transition-all border border-gray-700"
        >
          📖 View Syntax
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-2xl mx-auto">
        {[
          { num: "5", label: "Instructions" },
          { num: "2", label: "Statement Types" },
          { num: "2", label: "Pass Assembly" },
          { num: "7+", label: "Error Types" },
        ].map((stat) => (
          <div key={stat.label} className="text-center">
            <div className="text-3xl font-bold text-blue-400 code-font">{stat.num}</div>
            <div className="text-gray-500 text-sm mt-1">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>

    {/* Scroll Indicator */}
    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
      <div className="w-6 h-10 border-2 border-gray-600 rounded-full flex justify-center">
        <div className="w-1 h-3 bg-gray-400 rounded-full mt-2 animate-pulse" />
      </div>
    </div>
  </section>
);

const Footer = () => (
  <footer className="bg-gray-900 border-t border-gray-800 py-12 px-4">
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs code-font">MA</span>
            </div>
            <span className="text-white font-bold">MiniASM Assembler</span>
          </div>
          <p className="text-gray-500 text-sm">
            A complete two-pass assembler design for system software education.
          </p>
        </div>
        <div>
          <h4 className="text-gray-300 font-semibold mb-3">Quick Links</h4>
          <ul className="space-y-2">
            {["Syntax Definition", "Assembler Structure", "Live Demo", "Error Handling", "C++ Code"].map(
              (link) => (
                <li key={link}>
                  <a href="#" className="text-gray-500 hover:text-gray-300 text-sm transition-colors">
                    {link}
                  </a>
                </li>
              )
            )}
          </ul>
        </div>
        <div>
          <h4 className="text-gray-300 font-semibold mb-3">MiniASM Instructions</h4>
          <div className="grid grid-cols-2 gap-2">
            {[
              { name: "LOAD", op: "01" },
              { name: "STORE", op: "02" },
              { name: "ADD", op: "03" },
              { name: "JUMP", op: "04" },
              { name: "HALT", op: "05" },
              { name: "DATA", op: "00" },
            ].map((i) => (
              <div key={i.name} className="flex items-center gap-2">
                <span className="text-blue-400 code-font text-sm font-bold">{i.name}</span>
                <span className="text-gray-600 text-xs">({i.op})</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-gray-800 pt-6 text-center">
        <p className="text-gray-600 text-sm">
          MiniASM Assembler Design — System Software Lab |{" "}
          <span className="text-blue-400">Two-Pass Assembly with Error Detection</span>
        </p>
      </div>
    </div>
  </footer>
);

function App() {
  const [activeSection, setActiveSection] = useState("hero");
  const [sourceCode, setSourceCode] = useState(SAMPLE_PROGRAMS.basic);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { threshold: 0.3 }
    );

    const sections = document.querySelectorAll("section[id]");
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-gray-950">
      <Header activeSection={activeSection} setActiveSection={setActiveSection} />
      <HeroSection />
      <SyntaxSection />
      <AssemblerStructure />
      <AssemblerDemo sourceCode={sourceCode} setSourceCode={setSourceCode} />
      <ErrorHandling />
      <CppCode sourceCode={sourceCode} />
      <Footer />
    </div>
  );
}

export default App;
