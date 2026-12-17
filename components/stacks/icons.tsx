import { createElement } from 'react'
import AiBrain from '@hugeicons/core-free-icons/AiBrain01Icon'
import Blockchain from '@hugeicons/core-free-icons/Blockchain06Icon'
import Book from '@hugeicons/core-free-icons/Book02Icon'
import BookOpen from '@hugeicons/core-free-icons/BookOpen01Icon'
import Building from '@hugeicons/core-free-icons/Building03Icon'
import Calendar from '@hugeicons/core-free-icons/Calendar03Icon'
import Chair from '@hugeicons/core-free-icons/Chair05Icon'
import Coins from '@hugeicons/core-free-icons/CoinsSwapIcon'
import Cube from '@hugeicons/core-free-icons/Blockchain01Icon'
import Earth from '@hugeicons/core-free-icons/EarthIcon'
import Feather from '@hugeicons/core-free-icons/FeatherIcon'
import Figma from '@hugeicons/core-free-icons/FigmaIcon'
import Files from '@hugeicons/core-free-icons/Files01Icon'
import GitBranch from '@hugeicons/core-free-icons/GitBranchIcon'
import GitCommit from '@hugeicons/core-free-icons/GitCommitIcon'
import Graduation from '@hugeicons/core-free-icons/GraduationCapIcon'
import Hierarchy from '@hugeicons/core-free-icons/HierarchyIcon'
import Home from '@hugeicons/core-free-icons/Home09Icon'
import Megaphone from '@hugeicons/core-free-icons/Megaphone01Icon'
import Mic from '@hugeicons/core-free-icons/Mic02Icon'
import News from '@hugeicons/core-free-icons/News01Icon'
import Pen from '@hugeicons/core-free-icons/PenTool03Icon'
import People from '@hugeicons/core-free-icons/UserMultipleIcon'
import Play from '@hugeicons/core-free-icons/PlayCircleIcon'
import Plus from '@hugeicons/core-free-icons/PlusSignIcon'
import Question from '@hugeicons/core-free-icons/BubbleChatQuestionIcon'
import Quill from '@hugeicons/core-free-icons/QuillWrite01Icon'
import Robot from '@hugeicons/core-free-icons/Robot01Icon'
import Source from '@hugeicons/core-free-icons/SourceCodeIcon'
import Target from '@hugeicons/core-free-icons/Target02Icon'
import Trophy from '@hugeicons/core-free-icons/TrophyIcon'
import UserGroup from '@hugeicons/core-free-icons/UserGroupIcon'
import Volleyball from '@hugeicons/core-free-icons/VolleyballIcon'
import type { IconSvgObject } from '@hugeicons/core-free-icons/types'
import type { Kind } from '@/lib/stacks'

// One icon per stack, theme and type. A new stack without one falls back to its type.
const piles: Record<string, IconSvgObject> = {
  superfocus: Target,
  capacity: Building,
  furniture: Chair,
  blank: Plus,
  mercado: Coins,
  plume: Feather,
  voicepal: Mic,
  pachanga: Volleyball,
  coleap: Graduation,
  tribe: UserGroup,
  teaching: Figma,
  adobe: Trophy,
  aragon: Hierarchy,
  eden: Cube,
  mainbot: Robot,
  pangea: Earth,
  'theme/ai': AiBrain,
  'theme/homes-and-objects': Home,
  'theme/not-decided': Plus,
  'theme/onchain': Blockchain,
  'theme/community': People,
  'theme/learning': BookOpen,
  'theme/design-tools': Pen,
  'type/open-questions': Question,
  'type/notes': Quill,
  'type/code': Source,
  'type/press': News,
  'type/videos': Play,
  'type/free-files': Files,
  'type/events': Calendar,
  'type/thesis': Book,
}

const kinds: Record<Kind, IconSvgObject> = {
  question: Question,
  note: Quill,
  code: Source,
  commit: GitCommit,
  changelog: GitBranch,
  press: News,
  video: Play,
  file: Files,
  event: Calendar,
  document: Book,
}

export const marks = { Megaphone, Quill, News, Robot, Mic }

export function Icon({ icon, size, className }: { icon: IconSvgObject; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={className} aria-hidden="true">
      {icon.map(([tag, { key, ...attrs }]) => createElement(tag, { key: String(key), ...attrs }))}
    </svg>
  )
}

export const PileIcon = ({ id, kind, className }: { id: string; kind: Kind; className?: string }) => (
  <Icon icon={piles[id] ?? kinds[kind]} className={className} />
)

export const KindIcon = ({ kind }: { kind: Kind }) => <Icon icon={kinds[kind]} size={17} />
