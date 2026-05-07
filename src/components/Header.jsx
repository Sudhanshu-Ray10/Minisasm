import React, { useState, useEffect } from "react";

const Header = ({ activeSection, setActiveSection }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { id: "syntax", label: "Syntax" },
    { id: "structure", label: "Structure" },
    { id: "demo", label: "Live Demo" },
    { id: "errors", label: "Error Handling" },
    { id: "cpp", label: "C++ Code" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-gray-900/95 backdrop-blur-md shadow-lg shadow-black/50"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center glow-blue">
              <span className="text-white font-bold text-sm code-font">MA</span>
            </div>
            <div>
              <span className="text-white font-bold text-lg">Mini</span>
              <span className="text-blue-400 font-bold text-lg">ASM</span>
              <div className="text-xs text-gray-400 code-font -mt-1">
                Assembler Design
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  document
                    .getElementById(item.id)
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeSection === item.id
                    ? "bg-blue-600 text-white"
                    : "text-gray-400 hover:text-white hover:bg-gray-800"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Badge */}
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-xs text-gray-400 code-font">
              System Design Lab
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
