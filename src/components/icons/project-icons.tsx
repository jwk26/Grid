"use client";

import type { ReactNode } from "react";
import { useProjectIconSet, type ProjectIconSet } from "@/hooks/use-theme-setting";
import { DEFAULT_ICON, isProjectIconName, type ProjectIconName } from "@/lib/constants/node-icons";
import { projectColorNumber } from "@/lib/utils/project-color";

// The default theme's own project icons (DESIGN_TOKENS "Project icons"): 37 drawings from the final board and
// the 2×2 default, taken in as assets (CLAUDE.md, References). Each is 32×32, a thin line in `currentColor`
// and faces of three kinds (`data-face`): the project's colour, paper and dark. `parts.css` paints them.
// The names are Lucide's and say what is meant; the shapes are Grid's.

type Drawings = Readonly<Record<ProjectIconName, ReactNode>>;

const DRAWN: Drawings = {
  Cells: (
    <>
      <rect data-face="paper" x="4.500" y="4.500" width="23" height="23" rx="2.200" />
      <path data-face="color" d="M6.700 4.500H16V16H4.500V6.700a2.200 2.200 0 0 1 2.200-2.200Z" />
      <path data-face="color" d="M16 16h11.500v9.300a2.200 2.200 0 0 1-2.200 2.200H16V16Z" />
      <path d="M16 4.500v23M4.500 16h23" />
      <rect data-face="dark" x="7.800" y="7.800" width="4.900" height="4.900" rx=".9" />
    </>
  ),
  Briefcase: (
    <>
      <path d="M12 10V7.300A1.300 1.300 0 0 1 13.300 6h5.400A1.300 1.300 0 0 1 20 7.300V10" />
      <rect data-face="color" x="4" y="10" width="24" height="16.500" rx="2" />
      <path data-face="paper" d="M4 12a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4.500l-12 2.800-12-2.800V12Z" />
      <rect data-face="dark" x="14" y="16.800" width="4" height="4.200" rx=".7" />
    </>
  ),
  Users: (
    <>
      <circle data-face="paper" cx="21.500" cy="10.800" r="3.600" />
      <path data-face="paper" d="M14.500 24.500a7 7 0 0 1 14 0v2h-14v-2Z" />
      <circle data-face="color" cx="12" cy="11.500" r="4.300" />
      <path data-face="color" d="M3.500 25a8.500 8.500 0 0 1 17 0v1.500h-17V25Z" />
    </>
  ),
  Code: (
    <>
      <rect data-face="color" x="3.500" y="6" width="25" height="20.500" rx="2" />
      <path data-face="dark" d="M3.500 8a2 2 0 0 1 2-2h21a2 2 0 0 1 2 2v3.500h-25V8Z" />
      <path d="M6.700 8.800h.01M9.300 8.800h.01" data-line="paper" strokeWidth="1.500" />
      <path d="M12.300 15.500l-3 3.300 3 3.300M19.700 15.500l3 3.300-3 3.300" strokeWidth="1.350" />
      <path d="M17.200 14.800l-2.400 8" />
    </>
  ),
  PenTool: (
    <>
      <path d="M6.500 6.500h19M16 8.200v2.300" />
      <rect data-face="dark" x="3.500" y="5" width="3" height="3" />
      <rect data-face="dark" x="25.500" y="5" width="3" height="3" />
      <rect data-face="paper" x="14.300" y="4.800" width="3.400" height="3.400" />
      <path data-face="color" d="M12.500 10.500h7V14h-7z" />
      <path data-face="paper" d="M12.500 14h7l2.500 6-6 8.500-6-8.500 2.500-6Z" />
      <path d="M16 28.500v-7" />
      <circle data-face="dark" cx="16" cy="20" r="1.500" />
    </>
  ),
  Rocket: (
    <>
      <path data-face="dark" d="M10.500 16.500 6 21v5l4.500-2.500v-7Z" />
      <path data-face="dark" d="M21.500 16.500 26 21v5l-4.500-2.500v-7Z" />
      <path data-face="paper" d="M16 3.500c3.600 2.800 5.500 7.200 5.500 12.300V23h-11v-7.200c0-5.100 1.900-9.500 5.500-12.300Z" />
      <path data-face="color" d="M16 3.500c2.200 1.700 3.800 4 4.700 6.700h-9.400c.9-2.700 2.500-5 4.700-6.700Z" />
      <circle data-face="color" cx="16" cy="15" r="2.300" />
      <path data-face="color" d="M13 23h6l-1 3.200h-4L13 23Z" />
      <path d="M16 27.800v1.200M13.400 27.500l-.5 1.200M18.600 27.500l.5 1.200" />
    </>
  ),
  Target: (
    <>
      <circle data-face="color" cx="14.500" cy="17.500" r="11" />
      <circle data-face="paper" cx="14.500" cy="17.500" r="7" />
      <circle data-face="dark" cx="14.500" cy="17.500" r="3" />
      <path d="M14.500 17.500 27.500 4.500M24.500 4.500v3h3" strokeWidth="1.300" />
      <path d="M22 7v3h3" />
    </>
  ),
  Home: (
    <>
      <path data-face="paper" d="M6.500 14.500v12h19v-12" />
      <path data-face="color" d="M3.500 15.500 16 5l12.500 10.500-2 2.200L16 9 5.500 17.700l-2-2.200Z" />
      <rect data-face="dark" x="13.500" y="19" width="5" height="7.500" />
      <rect data-face="color" x="20.500" y="18.500" width="3.200" height="3.200" />
      <rect data-face="color" x="8.300" y="18.500" width="3.200" height="3.200" />
    </>
  ),
  Heart: (
    <>
      <path data-face="color"
        d="M16 27C8.500 21.600 4 17.300 4 12c0-3.600 2.700-6.500 6.100-6.500 2.400 0 4.500 1.300 5.900 3.400 1.400-2.100 3.500-3.400 5.900-3.400 3.400 0 6.100 2.900 6.100 6.500 0 5.300-4.500 9.600-12 15Z"
      />
    </>
  ),
  Dumbbell: (
    <>
      <rect data-face="paper" x="11.500" y="14.500" width="9" height="3" />
      <rect data-face="color" x="7" y="6.500" width="4.500" height="19" rx="1.300" />
      <rect data-face="color" x="20.500" y="6.500" width="4.500" height="19" rx="1.300" />
      <rect data-face="dark" x="3.500" y="10" width="3.500" height="12" rx="1.200" />
      <rect data-face="dark" x="25" y="10" width="3.500" height="12" rx="1.200" />
    </>
  ),
  Wallet: (
    <>
      <path data-face="paper" d="M8 10V6.500h14V10H8Z" />
      <path d="M10.500 8.300h5" />
      <rect data-face="color" x="4" y="10" width="23" height="16.500" rx="2" />
      <path d="M4 13.500h23" />
      <rect data-face="paper" x="20.500" y="16" width="8" height="5.500" rx="1.300" />
      <circle data-face="dark" cx="23.500" cy="18.750" r="1.200" />
    </>
  ),
  ShoppingCart: (
    <>
      <rect data-face="paper" x="12.500" y="5" width="6.500" height="5" />
      <rect data-face="dark" x="19.500" y="6.500" width="4.500" height="3.500" />
      <path d="M3.500 6.500h3.200L8 10" />
      <path data-face="color" d="M8 10h20l-2.300 10H10.500L8 10Z" />
      <path d="M14.200 10l.6 10M20.200 10l-.5 10" />
      <path d="M10.500 20l-1 3.500H25" />
      <circle data-face="dark" cx="12" cy="26" r="1.900" />
      <circle data-face="dark" cx="23" cy="26" r="1.900" />
    </>
  ),
  Coffee: (
    <>
      <path d="M11 9c0-1.700 1.600-1.900 1.600-3.600M16 9c0-1.700 1.600-1.900 1.600-3.600" />
      <path d="M21.500 14.800h2.300a3.100 3.100 0 0 1 0 6.200h-2.300" />
      <path data-face="color" d="M6 11.500h15.500V21a5.500 5.500 0 0 1-5.500 5.500h-4.500A5.500 5.500 0 0 1 6 21v-9.500Z" />
      <path data-face="dark" d="M6 11.500h15.500v2.800H6z" />
      <path d="M4.500 28.500h18.500" />
    </>
  ),
  Car: (
    <>
      <path data-face="paper" d="M8.500 15.500 11 8.500h9.500l4.500 7H8.500Z" />
      <path d="M15.700 8.500v7" />
      <path data-face="color" d="M5 15.500h22.500A1.500 1.500 0 0 1 29 17v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4.500a2 2 0 0 1 2-2Z" />
      <circle data-face="dark" cx="9.500" cy="23.500" r="3.200" />
      <circle data-face="dark" cx="22.800" cy="23.500" r="3.200" />
      <circle data-face="paper" cx="9.500" cy="23.500" r="1.100" />
      <circle data-face="paper" cx="22.800" cy="23.500" r="1.100" />
    </>
  ),
  Plane: (
    <g transform="rotate(-12 16 17)">
      <path data-face="dark" d="M4.500 15 3.500 8H7l4.500 7h-7Z" />
      <path data-face="paper" d="M14.500 15l-2.800-6.500H15l6 6.500h-6.500Z" />
      <path data-face="color" d="M4.500 15h17c3.900 0 7 1.500 7 3.500S25.400 22 21.500 22H9a4.500 4.500 0 0 1-4.500-4.500V15Z" />
      <path data-face="paper" d="M13.500 19.500 9 28h3.800l8.700-8.500h-8Z" />
      <path d="M23.500 17.500h2.800" />
    </g>
  ),
  Gift: (
    <>
      <rect data-face="color" x="5.500" y="13.500" width="21" height="13.500" rx="1" />
      <path data-face="color" d="M16 8.500c-1.600-4.200-6.800-4.600-6.800-1.700 0 2 3.600 1.700 6.800 1.700Zm0 0c1.600-4.200 6.800-4.600 6.800-1.700 0 2-3.600 1.700-6.800 1.700Z" />
      <rect data-face="paper" x="3.500" y="8.500" width="25" height="5" rx="1" />
      <rect data-face="dark" x="14" y="8.500" width="4" height="18.500" />
    </>
  ),
  BookOpen: (
    <>
      <path data-face="color" d="M3.500 9.500h25V27h-25z" />
      <path data-face="paper" d="M16 10c-2.800-2-6-2.500-10.500-2.500V24c4.500 0 7.700.5 10.500 2.500V10Z" />
      <path data-face="paper" d="M16 10c2.800-2 6-2.500 10.500-2.500V24c-4.500 0-7.700.5-10.500 2.500V10Z" />
      <path d="M8.500 12h4.500M8.500 15.500h4.500M8.500 19h4.500M19 17h4.500M19 20.500h4.500" />
      <path data-face="dark" d="M19.800 7.900v6.600l1.900-1.600 1.900 1.600V7.500l-3.800.4Z" />
    </>
  ),
  Lightbulb: (
    <>
      <path data-face="color" d="M16 4a8.200 8.200 0 0 0-5.200 14.500c1 .9 1.700 1.900 1.700 3.200v.3h7v-.3c0-1.300.7-2.300 1.700-3.200A8.200 8.200 0 0 0 16 4Z" />
      <path d="M13.500 13.500 16 16l2.500-2.500M16 16v6" />
      <rect data-face="dark" x="12.500" y="22" width="7" height="3.400" rx=".7" />
      <path d="M13.800 27.800h4.400" />
    </>
  ),
  Music: (
    <>
      <path data-face="color" d="M11.500 8.500 25 5v5l-13.500 3.500v-5Z" />
      <path d="M11.500 13.500V23M25 10v10" />
      <ellipse data-face="dark" cx="8.300" cy="23.200" rx="3.600" ry="2.800" transform="rotate(-18 8.300 23.200)" />
      <ellipse data-face="dark" cx="21.800" cy="20.200" rx="3.600" ry="2.800" transform="rotate(-18 21.800 20.200)" />
    </>
  ),
  Headphones: (
    <>
      <path data-face="color" d="M5 18v-2a11 11 0 0 1 22 0v2h-2.800v-2a8.200 8.200 0 0 0-16.400 0v2H5Z" />
      <rect data-face="paper" x="6.500" y="17.500" width="5" height="10" rx="1.800" />
      <rect data-face="paper" x="20.500" y="17.500" width="5" height="10" rx="1.800" />
      <rect data-face="dark" x="3.500" y="19.500" width="3" height="6" rx="1.200" />
      <rect data-face="dark" x="25.500" y="19.500" width="3" height="6" rx="1.200" />
    </>
  ),
  Camera: (
    <>
      <path data-face="paper" d="M11 9.500 12.800 6h6.400L21 9.500H11Z" />
      <rect data-face="dark" x="5.500" y="7.800" width="3.500" height="1.700" />
      <rect data-face="color" x="3.500" y="9.500" width="25" height="17" rx="2" />
      <circle data-face="paper" cx="16" cy="18" r="5.800" />
      <circle data-face="dark" cx="16" cy="18" r="2.800" />
      <rect data-face="paper" x="23" y="12" width="3" height="2" rx=".4" />
    </>
  ),
  Video: (
    <>
      <circle data-face="paper" cx="7.800" cy="8.500" r="3" />
      <circle data-face="paper" cx="15.500" cy="7.500" r="4" />
      <rect data-face="color" x="3.500" y="11.500" width="17.500" height="11" rx="1.800" />
      <path data-face="dark" d="M21 15l7.500-3.500v11L21 19v-4Z" />
      <path d="M6.500 14.500h4" />
      <path d="M12.200 22.500 9 28.500M12.200 22.500l3.200 6" />
    </>
  ),
  Clapperboard: (
    <>
      <rect data-face="color" x="4" y="13" width="24" height="14" rx="1.500" />
      <path d="M8 18h7M8 22h12" />
      <rect data-face="paper" x="4" y="9.500" width="24" height="3.500" />
      <path data-face="dark" d="M8 9.500h3.500l-2 3.500H6l2-3.500ZM15 9.500h3.500l-2 3.500H13l2-3.500ZM22 9.500h3.500l-2 3.500H20l2-3.500Z" />
      <g transform="rotate(-10 4 9.500)">
        <rect data-face="paper" x="4" y="6" width="24" height="3.500" />
        <path data-face="dark" d="M6 6h3.500l2 3.500H8L6 6ZM13 6h3.500l2 3.500H15L13 6ZM20 6h3.500l2 3.500H22L20 6Z" />
      </g>
    </>
  ),
  Image: (
    <>
      <rect data-face="paper" x="4" y="5.500" width="24" height="21.500" rx="1.500" />
      <rect data-face="color" x="6.800" y="8.300" width="18.400" height="13" />
      <circle data-face="paper" cx="11.500" cy="12.500" r="2" />
      <path data-face="dark" d="M6.800 21.300l5.700-6.300 3.800 3.900 3.200-3.300 5.700 5.700H6.800Z" />
    </>
  ),
  Gamepad2: (
    <>
      <path d="M16 9.500v-2c0-1.400 1-2.500 2.500-2.500H21" />
      <path data-face="color"
        d="M9.800 9.500h12.400a6.300 6.300 0 0 1 6.300 6.300V22a4 4 0 0 1-7.600 1.700l-1-2h-7.800l-1 2A4 4 0 0 1 3.500 22v-6.200a6.300 6.300 0 0 1 6.300-6.300Z"
      />
      <path d="M9.500 13v5M7 15.500h5" strokeWidth="1.400" />
      <circle data-face="dark" cx="20.800" cy="14" r="1.500" />
      <circle data-face="dark" cx="23.800" cy="17" r="1.500" />
      <rect data-face="paper" x="14.500" y="13.200" width="3" height="1.800" rx=".5" />
    </>
  ),
  Globe: (
    <>
      <circle data-face="color" cx="16" cy="14" r="9.500" />
      <ellipse data-face="paper" cx="16" cy="14" rx="4.200" ry="9.500" />
      <path d="M6.500 14h19" />
      <path d="M8.300 9h15.400M8.300 19h15.400" />
      <path d="M16 23.500V26" />
      <rect data-face="dark" x="10.500" y="26" width="11" height="2.300" rx=".8" />
    </>
  ),
  Folder: (
    <>
      <path data-face="color" d="M3.500 8.500h8.300l2.400 2.800h14.300v14.200a1.500 1.500 0 0 1-1.500 1.500H5a1.500 1.500 0 0 1-1.500-1.500v-17Z" />
      <path data-face="paper" d="M8.500 6h13v9h-13z" />
      <path d="M11 9h8M11 11.500h8" />
      <path data-face="color" d="M3.500 14.500h25v11a1.500 1.500 0 0 1-1.500 1.500H5a1.500 1.500 0 0 1-1.500-1.500v-11Z" />
      <path d="M13 19.500h6" />
    </>
  ),
  Star: (
    <>
      <path data-face="color" d="M16 4.500 19.060 12.290 27.410 12.790 20.950 18.110 23.050 26.210 16 21.700 8.950 26.210 11.050 18.110 4.590 12.790 12.940 12.290 16 4.500Z" />
      <path d="M26 3.500v3.400M24.300 5.200h3.400M5.500 21.500v3M4 23h3" />
    </>
  ),
  Key: (
    <g transform="rotate(-40 16 16)">
      <rect data-face="paper" x="15" y="14.600" width="13.500" height="2.800" />
      <path data-face="dark" d="M21 17.400h2.800V21H21zM25.200 17.400H28V20h-2.800z" />
      <circle data-face="color" cx="10" cy="16" r="6.500" />
      <circle data-face="paper" cx="8.300" cy="16" r="1.900" />
    </g>
  ),
  Sprout: (
    <>
      <path d="M16 17.500V9" />
      <path data-face="color" d="M16 12.500c0-4.200 3.100-6.800 7.800-6.800 0 4.700-3.100 6.800-7.800 6.800Z" />
      <path data-face="color" d="M16 15c0-3.200-2.600-5.200-6.800-5.200 0 3.700 2.600 5.200 6.800 5.200Z" />
      <path data-face="dark" d="M10 20.500h12L20.500 28h-9L10 20.500Z" />
      <rect data-face="paper" x="8.500" y="17.500" width="15" height="3.200" rx=".7" />
    </>
  ),
  PenLine: (
    <>
      <path data-face="paper" d="M5.500 4.500h14l4 4v19h-18v-23Z" />
      <path d="M9 10h8M9 13.500h11M9 17h11M9 20.500h6" />
      <path data-face="dark" d="m27.500 12.500 2 2-8.500 9-3 1 1-3 8.500-9Z" />
    </>
  ),
  PawPrint: (
    <>
      <path data-face="color"
        d="M16 15.500c3.800 0 7.500 3.800 7.500 7.300 0 2.400-1.800 3.700-4 3.700-1.300 0-2.300-.6-3.500-.6s-2.200.6-3.500.6c-2.200 0-4-1.300-4-3.700 0-3.500 3.700-7.300 7.500-7.300Z"
      />
      <ellipse data-face="dark" cx="6.800" cy="14.500" rx="2.400" ry="3.100" transform="rotate(-18 6.800 14.500)" />
      <ellipse data-face="dark" cx="12.200" cy="8.500" rx="2.500" ry="3.300" transform="rotate(-6 12.200 8.500)" />
      <ellipse data-face="dark" cx="19.800" cy="8.500" rx="2.500" ry="3.300" transform="rotate(6 19.800 8.500)" />
      <ellipse data-face="dark" cx="25.200" cy="14.500" rx="2.400" ry="3.100" transform="rotate(18 25.200 14.500)" />
    </>
  ),
  Utensils: (
    <>
      <circle data-face="paper" cx="16" cy="16" r="7.300" />
      <circle data-face="color" cx="16" cy="16" r="4.400" />
      <path d="M3.600 5v5.200c0 1.200.9 2.100 2.100 2.100s2.100-.9 2.100-2.100V5M5.700 5v22.500" strokeWidth="1.300" />
      <path data-face="dark" d="M26.500 5c-2 1.700-3 4.500-3 8v2.500h3V5Z" />
      <path d="M26.500 15.500v12" strokeWidth="1.300" />
    </>
  ),
  Languages: (
    <>
      <path data-face="color" d="M5 5.500h14a1.500 1.500 0 0 1 1.500 1.500v8.500A1.500 1.500 0 0 1 19 17h-8.500l-4 3.500V17H5a1.500 1.500 0 0 1-1.500-1.500V7A1.500 1.500 0 0 1 5 5.500Z" />
      <path d="M7.800 13.500 10.300 8l2.500 5.500M8.700 11.700h3.200" />
      <path data-face="paper" d="M14 13.500h13a1.500 1.500 0 0 1 1.500 1.500v7.500A1.500 1.500 0 0 1 27 24h-1.500v3.500l-4-3.500H14a1.500 1.500 0 0 1-1.500-1.500V15a1.500 1.500 0 0 1 1.500-1.500Z" />
      <path d="M16 17.300h9M16 20.500h6" />
    </>
  ),
  Bike: (
    <>
      <circle data-face="color" cx="9.300" cy="20.700" r="5.800" />
      <circle data-face="color" cx="22.700" cy="20.700" r="5.800" />
      <circle data-face="paper" cx="9.300" cy="20.700" r="3.400" />
      <circle data-face="paper" cx="22.700" cy="20.700" r="3.400" />
      <path d="M9.300 20.700 13.500 11h7.500l1.700 9.700M13.500 11l3 9.700M9.300 20.700h7.200M16.500 20.700 21 11" strokeWidth="1.300" />
      <path d="M11.500 8.500h4M13.500 8.500V11M21 11l-.6-3.500h3.100" strokeWidth="1.300" />
      <circle data-face="dark" cx="16.500" cy="20.700" r="1.400" />
    </>
  ),
  Baby: (
    <>
      <circle data-face="color" cx="6.700" cy="17" r="2" />
      <circle data-face="color" cx="25.300" cy="17" r="2" />
      <circle data-face="color" cx="16" cy="16.500" r="9.500" />
      <path d="M15.800 7c-.4-2.200 1-3.600 2.700-3.300 1.400.3 1.700 2 .4 2.500" />
      <path d="M11.800 14.800h.01M20.200 14.800h.01" strokeWidth="2.200" />
      <ellipse data-face="paper" cx="16" cy="20.500" rx="3.800" ry="2.600" />
      <circle data-face="dark" cx="16" cy="20.500" r="1.300" />
    </>
  ),
  Shirt: (
    <>
      <path data-face="color" d="M11.500 5.500 4 9.500l2.200 5.500 3.300-1.300V27h13V13.700l3.300 1.300L28 9.500l-7.500-4a4.500 4.500 0 0 1-9 0Z" />
      <path data-face="paper" d="M11.500 5.500a4.500 4.500 0 0 0 9 0l1.700.9a6.300 6.300 0 0 1-12.400 0l1.700-.9Z" />
      <rect data-face="dark" x="17.300" y="14.500" width="3.700" height="3.700" rx=".5" />
      <path d="M9.500 24h13" />
    </>
  ),
  Trees: (
    <>
      <path data-face="dark" d="M22 5.500l4.500 7h-2.300l4.300 7.500h-13l4.300-7.500h-2.300l4.500-7Z" />
      <path d="M22 20v7.500" />
      <circle data-face="color" cx="11" cy="13" r="7.500" />
      <path d="M11 27.500V16.500M11 21.500l3-3" />
      <path d="M11 20l-2.500-2.500" />
      <path d="M3.500 27.500h25" />
    </>
  ),
};

const SETS: Readonly<Record<ProjectIconSet, Drawings>> = { drawn: DRAWN };

type ProjectIconProps = {
  /** The stored name. One without a drawing draws Folder, and what is stored stays. */
  name: string;
  /** The stored colour. Without it the faces take that of the tile around the icon, or stay neutral. */
  color?: string;
};

/** A project's icon. A screen reader hears nothing of it: the name beside it says what it is. */
export function ProjectIcon({ name, color }: ProjectIconProps) {
  const set = useProjectIconSet();
  return (
    <svg
      aria-hidden="true"
      data-c={color === undefined ? undefined : projectColorNumber(color)}
      data-slot="project-icon"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.15}
      viewBox="0 0 32 32"
    >
      {SETS[set][isProjectIconName(name) ? name : DEFAULT_ICON]}
    </svg>
  );
}
