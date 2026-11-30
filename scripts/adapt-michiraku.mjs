import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const dir = "D:/project/MichiRaku-Integrated/michiraku/components";
const iconMap = {
  "arrow-left": "ArrowLeft",
  "arrow-right": "ArrowRight",
  "audio-lines": "AudioLines",
  check: "Check",
  info: "Info",
  languages: "Languages",
  mic: "Mic",
  "repeat-2": "Repeat2",
  send: "Send",
  square: "Square",
  sparkles: "Sparkles",
  type: "Type",
  "volume-2": "Volume2",
  "map-pin": "MapPin",
  "building-2": "Building2",
  "graduation-cap": "GraduationCap",
  "train-front": "TrainFront",
  plane: "Plane",
  landmark: "Landmark",
  "shopping-bag": "ShoppingBag",
  bookmark: "Bookmark",
  search: "Search",
  stethoscope: "Stethoscope",
  "calendar-days": "CalendarDays",
};

for (const file of readdirSync(dir)) {
  let source = readFileSync(path.join(dir, file), "utf8");
  const icons = [];
  source = source.replace(
    /import\s+(\w+)\s+from\s+'lucide-react\/icons\/([\w-]+)';\s*/g,
    (_, _name, id) => {
      icons.push(iconMap[id] || _name);
      return "";
    }
  );
  source = source.replace(
    /import\s+\{\s*Link\s*,\s*useNavigate\s*\}\s+from\s+'react-router-dom';\s*/g,
    "import Link from 'next/link';\nimport { useRouter } from 'next/navigation';\n"
  );
  source = source.replace(
    /import\s+\{\s*Link\s*\}\s+from\s+'react-router-dom';\s*/g,
    "import Link from 'next/link';\n"
  );
  source = source.replace(/\bto=/g, "href=");
  source = source.replace(
    /const navigate = useNavigate\(\);/,
    "const router = useRouter();"
  );
  source = source.replace(/navigate\('/g, "router.push('");
  if (icons.length) {
    source =
      `import { ${[...new Set(icons)].join(", ")} } from 'lucide-react';\n` +
      source;
  }
  if (!source.startsWith('"use client"')) {
    source = '"use client";\n' + source;
  }
  writeFileSync(path.join(dir, file), source);
  console.log(file);
}
