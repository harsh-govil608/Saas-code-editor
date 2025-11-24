"use client";

import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { CheckIcon, PaletteIcon } from "lucide-react";

interface Theme {
  name: string;
  value: string;
  colors: {
    bg: string;
    text: string;
    keyword: string;
    string: string;
    comment: string;
    function: string;
  };
  preview: string;
}

const themes: Theme[] = [
  {
    name: "Midnight Purple",
    value: "midnight-purple",
    colors: {
      bg: "bg-gradient-to-br from-purple-950 to-indigo-950",
      text: "text-purple-200",
      keyword: "text-purple-400",
      string: "text-emerald-400",
      comment: "text-purple-400/60",
      function: "text-blue-400",
    },
    preview: "const magic = () => 'purple';",
  },
  {
    name: "Ocean Blue",
    value: "ocean-blue",
    colors: {
      bg: "bg-gradient-to-br from-blue-950 to-cyan-950",
      text: "text-blue-200",
      keyword: "text-blue-400",
      string: "text-cyan-400",
      comment: "text-blue-400/60",
      function: "text-teal-400",
    },
    preview: "const waves = () => 'ocean';",
  },
  {
    name: "Forest Green",
    value: "forest-green",
    colors: {
      bg: "bg-gradient-to-br from-emerald-950 to-green-950",
      text: "text-emerald-200",
      keyword: "text-emerald-400",
      string: "text-lime-400",
      comment: "text-emerald-400/60",
      function: "text-green-400",
    },
    preview: "const nature = () => 'forest';",
  },
  {
    name: "Sunset Orange",
    value: "sunset-orange",
    colors: {
      bg: "bg-gradient-to-br from-orange-950 to-red-950",
      text: "text-orange-200",
      keyword: "text-orange-400",
      string: "text-yellow-400",
      comment: "text-orange-400/60",
      function: "text-red-400",
    },
    preview: "const sunset = () => 'glow';",
  },
];

interface ThemeShowcaseProps {
  onThemeSelect?: (theme: string) => void;
  currentTheme?: string;
}

export default function ThemeShowcase({ onThemeSelect, currentTheme = "midnight-purple" }: ThemeShowcaseProps) {
  const [selectedTheme, setSelectedTheme] = useState(currentTheme);
  const [hoveredTheme, setHoveredTheme] = useState<string | null>(null);

  const handleThemeSelect = (theme: Theme) => {
    setSelectedTheme(theme.value);
    onThemeSelect?.(theme.value);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <PaletteIcon className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Choose Your Theme</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {themes.map((theme) => (
          <Card
            key={theme.value}
            className={`relative overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105 ${
              selectedTheme === theme.value ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => handleThemeSelect(theme)}
            onMouseEnter={() => setHoveredTheme(theme.value)}
            onMouseLeave={() => setHoveredTheme(null)}
          >
            <div className={`${theme.colors.bg} p-4 h-32`}>
              {/* Code Preview */}
              <div className="font-mono text-sm space-y-1">
                <div>
                  <span className={theme.colors.keyword}>const</span>{" "}
                  <span className={theme.colors.function}>magic</span>{" "}
                  <span className={theme.colors.text}>=</span>{" "}
                  <span className={theme.colors.text}>()</span>{" "}
                  <span className={theme.colors.keyword}>=&gt;</span>{" "}
                  <span className={theme.colors.text}>{`{`}</span>
                </div>
                <div className="pl-4">
                  <span className={theme.colors.comment}>{"// Amazing code here"}</span>
                </div>
                <div className="pl-4">
                  <span className={theme.colors.keyword}>return</span>{" "}
                  <span className={theme.colors.string}>&apos;{theme.name}&apos;</span>
                  <span className={theme.colors.text}>;</span>
                </div>
                <div>
                  <span className={theme.colors.text}>{`}`}</span>
                  <span className={theme.colors.text}>;</span>
                </div>
              </div>

              {/* Theme Name */}
              <div className="absolute bottom-2 left-4 right-4 flex items-center justify-between">
                <span className="text-white/90 font-medium">{theme.name}</span>
                {selectedTheme === theme.value && (
                  <div className="bg-primary rounded-full p-1">
                    <CheckIcon className="h-3 w-3 text-primary-foreground" />
                  </div>
                )}
              </div>

              {/* Hover Effect */}
              {hoveredTheme === theme.value && (
                <div className="absolute inset-0 bg-white/10 backdrop-blur-sm flex items-center justify-center">
                  <Button variant="secondary" size="sm" className="animate-bounce-in">
                    Apply Theme
                  </Button>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Live Preview Text */}
      <div className="mt-6 p-4 bg-muted/50 rounded-lg">
        <p className="text-sm text-muted-foreground text-center">
          Themes affect the entire editor experience with beautiful syntax highlighting
        </p>
      </div>
    </div>
  );
}