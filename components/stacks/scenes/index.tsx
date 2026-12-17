import type { ComponentType } from 'react'
import { Commits, History, Review, Scorer, Suite, TradeLoop } from './code'
import { Book, Crowd, Medals, Vinyl } from './events'
import { DatePicker, Fan, Flow } from './files'
import type { SceneProps } from './kit'
import { Bricks, Court, Dominoes, Email, Everything, Hires, InPublic, Legible, Protected, RobotFace, SmallWorld, Talk, Together, Tokens } from './notes'
import { Millions, Preorder, Seed } from './press'
import { ChairUp, Choose, City, Sketch } from './questions'
import { Compose, Feed, Groups, Pins, Table } from './videos'

// One scene per sheet, by "stack/sheet". A sheet without one is just its words.
export const scenes: Record<string, ComponentType<SceneProps> | undefined> = {
  'superfocus/how-do-you-help-someone-choose-what-matters-before-asking-them-to-organise-it': Choose,
  'superfocus/what-it-is': Protected,
  'capacity/what-can-a-small-team-change-about-housing-in-madrid': City,
  'furniture/getting-a-chair-off-the-paper': ChairUp,
  'blank/what-should-go-here': Sketch,
  'mercado/trades-no-two-agents-could-close-alone': TradeLoop,
  'plume/making-money-on-a-blockchain-legible': Legible,
  'plume/nest-passes-64m-before-launch': Millions,
  'voicepal/writing-by-talking': Talk,
  'pachanga/volleyball-without-the-whatsapp-thread': Court,
  'pachanga/how-it-changed': History,
  'pachanga/277-commits-in-three-months': Commits,
  'pachanga/volleyref': Scorer,
  'pachanga/building-it-in-public': InPublic,
  'coleap/courses-you-take-together': Together,
  'tribe/first-designer-in': Hires,
  'tribe/designing-a-social-feed': Feed,
  'tribe/designing-how-people-post': Compose,
  'tribe/tribe-raises-7-5m': Seed,
  'teaching/user-flow-kit': Flow,
  'teaching/responsive-tables-with-auto-layout': Table,
  'teaching/responsive-design-with-constraints': Pins,
  'teaching/why-i-never-use-groups': Groups,
  'teaching/date-picker-with-variants': DatePicker,
  'teaching/more-free-files': Fan,
  'teaching/spotify-zero-to-hero': Vinyl,
  'adobe/judges-award-and-audience-award': Medals,
  'aragon/notes-from-javi': Review,
  'aragon/open-enterprise': Suite,
  'aragon/a-small-world': SmallWorld,
  'eden/a-thesis-on-public-resources-and-decentralised-ai': Book,
  'eden/the-post-that-became-a-job': Dominoes,
  'eden/mind-if-i-do-the-user-experience-part': Tokens,
  'mainbot/watching-children-build': Bricks,
  'mainbot/prototypes-in-schools': RobotFace,
  'mainbot/winky-goes-on-pre-order': Preorder,
  'pangea/the-2015-starting-point': Crowd,
  'pangea/a-social-network-sent-by-email': Email,
  'pangea/a-bit-of-everything': Everything,
}
