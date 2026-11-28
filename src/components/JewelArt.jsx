// Line-art placeholders drawn in SVG. Used whenever a product has no photo yet.
// The colour comes from the "metal-*" class (see index.css), so it follows the product's metal.
export default function JewelArt({ category = "rings", metal = "gold", className = "" }) {
  const common = {
    viewBox: "0 0 200 200",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.4,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    role: "img",
    "aria-hidden": "true",
    className: `jewel-art metal-${metal} ${className}`,
  };

  if (category === "necklaces") {
    return (
      <svg {...common}>
        <path d="M28 36 C 42 140, 158 140, 172 36" />
        <path d="M40 36 C 52 124, 148 124, 160 36" opacity=".45" />
        <path d="M100 118 L114 136 L100 162 L86 136 Z" />
        <path d="M86 136 H114 M100 118 L94 136 L100 162 L106 136 Z" />
      </svg>
    );
  }

  if (category === "earrings") {
    return (
      <svg {...common}>
        {[68, 132].map((x) => (
          <g key={x}>
            <circle cx={x} cy="44" r="6" />
            <path d={`M${x} 50 V70`} />
            <path
              d={`M${x} 70 C ${x - 18} 94, ${x - 14} 126, ${x} 140 C ${x + 14} 126, ${x + 18} 94, ${x} 70 Z`}
            />
            <path d={`M${x} 82 V122`} opacity=".4" />
          </g>
        ))}
      </svg>
    );
  }

  if (category === "bracelets") {
    return (
      <svg {...common}>
        <ellipse cx="100" cy="104" rx="66" ry="34" />
        <ellipse cx="100" cy="104" rx="54" ry="24" opacity=".5" />
        {[46, 70, 100, 130, 154].map((x, i) => (
          <circle key={x} cx={x} cy={i % 2 ? 132 : 136} r="3.4" />
        ))}
        <path d="M100 138 L108 150 L100 164 L92 150 Z" />
      </svg>
    );
  }

  // rings (default)
  return (
    <svg {...common}>
      <ellipse cx="100" cy="128" rx="46" ry="48" />
      <ellipse cx="100" cy="128" rx="38" ry="40" opacity=".45" />
      <path d="M100 36 L124 58 L100 88 L76 58 Z" />
      <path d="M76 58 H124 M100 36 L90 58 L100 88 L110 58 L100 36" />
    </svg>
  );
}
