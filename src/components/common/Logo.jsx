import React from "react";
import { Link } from "react-router-dom";

const sizeConfig = {
  xs: {
    container: "w-6 h-6 rounded-lg p-0.5",
    tile: "w-2 h-2 rounded-[2px]",
    gap: "gap-0.5",
    text: "text-sm font-semibold tracking-tight",
  },
  sm: {
    container: "w-8 h-8 rounded-xl p-1",
    tile: "w-2.5 h-2.5 rounded-[3px]",
    gap: "gap-0.5",
    text: "text-lg font-extrabold tracking-tight",
  },
  md: {
    container: "w-10 h-10 rounded-xl p-1.5",
    tile: "w-3 h-3 rounded-[4px]",
    gap: "gap-0.5",
    text: "text-xl font-black tracking-tight",
  },
  lg: {
    container: "w-14 h-14 rounded-2xl p-2",
    tile: "w-[18px] h-[18px] rounded-[5px]",
    gap: "gap-1",
    text: "text-2xl font-black tracking-tight",
  },
  xl: {
    container: "w-20 h-20 rounded-2xl p-2",
    tile: "w-6 h-6 rounded-md",
    gap: "gap-1",
    text: "text-4xl font-black tracking-tight",
  },
};

const Logo = ({
  size = "md",
  showText = false,
  iconOnly = false,
  rotate = true,
  animated = true,
  className = "",
  textClassName = "",
  theme = "auto", // "auto" | "light" | "dark"
  to,
  onClick,
}) => {
  const cfg = sizeConfig[size] || sizeConfig.md;
  const shouldShowText = !iconOnly && showText;

  // Theme styling resolution
  let containerTheme =
    "bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-white/10 shadow-lg";
  let topTileTheme = "bg-gray-900 dark:bg-white";

  if (theme === "light") {
    containerTheme = "bg-white border border-gray-200 shadow-md";
    topTileTheme = "bg-gray-900";
  } else if (theme === "dark") {
    containerTheme = "bg-gray-800/50 border border-white/10 shadow-lg";
    topTileTheme = "bg-white";
  }

  const iconElement = (
    <div
      className={`${cfg.container} ${containerTheme} flex items-center justify-center shrink-0 ${rotate ? "rotate-[-2deg] group-hover:rotate-0" : ""
        } transition-all duration-300 backdrop-blur-sm`}
    >
      <div className={`grid grid-cols-2 ${cfg.gap}`}>
        <div
          className={`${cfg.tile} ${topTileTheme} ${animated ? "group-hover:scale-110" : ""
            } transition-transform duration-200`}
        />
        <div
          className={`${cfg.tile} ${topTileTheme} ${animated ? "group-hover:scale-110" : ""
            } transition-transform duration-200`}
          style={{ transitionDelay: animated ? "50ms" : "0ms" }}
        />
        <div
          className={`${cfg.tile} bg-blue-400 ${animated ? "group-hover:scale-110" : ""
            } transition-transform duration-200`}
          style={{ transitionDelay: animated ? "100ms" : "0ms" }}
        />
        <div
          className={`${cfg.tile} bg-blue-500 ${animated ? "group-hover:scale-110" : ""
            } transition-transform duration-200`}
          style={{ transitionDelay: animated ? "150ms" : "0ms" }}
        />
      </div>
    </div>
  );

  const content = (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-3 group transition-all cursor-pointer select-none ${className}`}
    >
      {iconElement}
      {shouldShowText && (
        <span
          className={`${cfg.text} text-gray-900 dark:text-white transition-colors duration-200 ${textClassName}`}
        >
          Servora
        </span>
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="inline-flex">
        {content}
      </Link>
    );
  }

  return content;
};

export default Logo;
