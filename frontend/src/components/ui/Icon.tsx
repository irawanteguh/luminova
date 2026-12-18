import {
  House,
  Compass,
  UserRound,
  Smile,
  Shirt,
  Settings,
  Volume2,
  VolumeX,
  CircleHelp,
  Users,
  BookOpen,
  Star,
  Coins,
  Trophy,
  Medal,
  LockKeyhole,
  ChartNoAxesColumn,
  Earth,
  MapPin,
  Play,
  Pause,
  ArrowLeft,
  X,
  Castle,
  TreePalm,
  Trees,
  MountainSnow,
  Building2,
  Puzzle,
  Palette,
  SwatchBook,
  PanelsTopLeft,
  WandSparkles,
  Sparkles,
  ScanEye,
  ChevronRight,
  ChevronDown,
  Check,
  Copy,
  Search,
  RotateCcw,
  RotateCw,
  Maximize,
  Minimize,
  LoaderCircle,
  Info,
  CloudOff,
  AlertCircle,
  Lightbulb,
  Plus,
  Boxes,
  Gamepad2,
  Accessibility,
  MousePointer2,
  Layers,
  Heart,
  Gem,
  Sun,
  Flag,
  ArrowRight,
  Monitor,
  LayoutGrid,
  Map,
  SlidersHorizontal,
  Orbit,
  Music,
  Navigation,
  Wind,
  Footprints,
  Eye,
  ScanFace,
  PersonStanding,
  Glasses,
  Dices,
  ZoomIn,
  ZoomOut,
  Undo2,
  Clapperboard,
  Hand,
  Braces,
} from 'lucide-react'
import { useId } from 'react'
export const characterIcons = {
  wind: Wind,
  feet: Footprints,
  iris: Eye,
  face: ScanFace,
  body: PersonStanding,
  glasses: Glasses,
  dice: Dices,
  zoomIn: ZoomIn,
  zoomOut: ZoomOut,
  undo: Undo2,
  film: Clapperboard,
  wave: Hand,
  json: Braces,
}
export const icons = {
  home: House,
  adventure: Compass,
  profile: UserRound,
  avatar: Smile,
  wardrobe: Shirt,
  settings: Settings,
  audio: Volume2,
  mute: VolumeX,
  help: CircleHelp,
  parents: Users,
  learning: BookOpen,
  star: Star,
  coin: Coins,
  trophy: Trophy,
  achievement: Medal,
  lock: LockKeyhole,
  progress: ChartNoAxesColumn,
  world: Earth,
  stage: MapPin,
  play: Play,
  pause: Pause,
  back: ArrowLeft,
  close: X,
  castle: Castle,
  island: TreePalm,
  forest: Trees,
  mountain: MountainSnow,
  city: Building2,
  puzzle: Puzzle,
  palette: Palette,
  swatch: SwatchBook,
  preview: PanelsTopLeft,
  wand: WandSparkles,
  spark: Sparkles,
  eye: ScanEye,
  next: ChevronRight,
  down: ChevronDown,
  check: Check,
  copy: Copy,
  search: Search,
  replay: RotateCcw,
  rotate: RotateCw,
  expand: Maximize,
  shrink: Minimize,
  loading: LoaderCircle,
  info: Info,
  offline: CloudOff,
  error: AlertCircle,
  hint: Lightbulb,
  plus: Plus,
  blocks: Boxes,
  game: Gamepad2,
  access: Accessibility,
  pointer: MousePointer2,
  layers: Layers,
  heart: Heart,
  gem: Gem,
  sun: Sun,
  flag: Flag,
  forward: ArrowRight,
  monitor: Monitor,
  grid: LayoutGrid,
  map: Map,
  sliders: SlidersHorizontal,
  orbit: Orbit,
  music: Music,
  navigation: Navigation,
  ...characterIcons,
}
export type Glyph = keyof typeof icons
export function Icon({ name, label, size = 24 }: { name: Glyph; label?: string; size?: number }) {
  const Shape = icons[name]
  return (
    <Shape
      size={size}
      className="lv-icon"
      strokeWidth={2.35}
      aria-label={label}
      role={label ? 'img' : undefined}
      aria-hidden={!label}
      fill={name === 'play' ? 'currentColor' : 'none'}
    />
  )
}
export function Jewel({
  kind = 'star',
  size = 52,
  label,
}: {
  kind?: 'star' | 'coin' | 'trophy' | 'gem'
  size?: number
  label?: string
}) {
  const id = useId()
  const star =
    'M27 9Q32 -1 37 9L43 20L56 22Q66 24 59 32L50 41L52 54Q53 64 43 59L32 53L20 59Q11 64 12 54L14 41L5 32Q-2 24 8 22L21 20Z'
  const path =
    kind === 'star'
      ? star
      : kind === 'coin'
        ? 'M32 3a29 29 0 1 0 .01 0Z'
        : kind === 'gem'
          ? 'M3 24L16 7H48L61 24L32 59Z'
          : 'M13 7H51C51 28 48 36 36 41V49H43Q49 49 49 57H15Q15 49 21 49H28V41C16 36 13 26 13 7Z'
  return (
    <svg
      className="lv-icon lv-jewel"
      viewBox="0 0 64 68"
      width={size}
      height={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label}
    >
      <defs>
        <linearGradient id={id} x2=".23" y2="1">
          <stop stopColor="var(--highlight)" />
          <stop offset=".18" stopColor="var(--color-solar)" />
          <stop offset=".62" stopColor="var(--reward-color)" />
          <stop offset="1" stopColor="var(--color-peach)" />
        </linearGradient>
      </defs>
      {kind === 'trophy' && (
        <path
          d="M15 14H4Q5 31 20 31M49 14H60Q59 31 44 31"
          stroke="var(--button-edge)"
          fill="none"
          strokeWidth="5"
        />
      )}
      <path
        d={path}
        transform="translate(0 4)"
        stroke="var(--button-edge)"
        fill="var(--button-edge)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d={path}
        fill={'url(#' + id + ')'}
        stroke="var(--reward-color)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {kind === 'coin' && (
        <circle cx="32" cy="32" r="22" stroke="var(--button-edge)" fill="none" strokeWidth="3" />
      )}
      {['coin', 'trophy'].includes(kind) && (
        <path
          transform={'translate(21 ' + (kind === 'coin' ? 21 : 11) + ')scale(.34)'}
          d={star}
          fill="var(--button-edge)"
        />
      )}
      {kind === 'star' && (
        <path
          d="M32 6V32L7 26L23 23Z M32 32L48 56L46 40L58 27Z"
          fill="var(--highlight)"
          opacity=".3"
        />
      )}
      {kind === 'gem' && (
        <path
          d="M5 24H59M16 7L32 58L48 7"
          stroke="var(--button-edge)"
          fill="none"
          strokeWidth="2"
        />
      )}
      <path
        d={
          kind === 'star' ? 'M27 18L31 10' : kind === 'coin' ? 'M12 21Q15 14 22 11' : 'M19 12H27'
        }
        stroke="var(--highlight)"
        strokeLinecap="round"
        strokeWidth="4"
      />
    </svg>
  )
}
