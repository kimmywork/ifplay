// Curated interactive-fiction rankings and recommendation lists.
// Every list cites its public source. No backend voting or play-count tracking is involved.
// Game titles and external link names stay in English; editorial notes are bilingual.

export interface ListItem {
  rank?: number
  year?: number
  title?: string
  author?: string
  votes?: number
  meta?: string
  gameId?: string
  url?: string
  group?: string
  groupEn?: string
  note?: string
  noteEn?: string
}

export interface CuratedList {
  id: string
  code: string
  title: string
  titleEn: string
  subtitle: string
  subtitleEn: string
  methodology: string
  methodologyEn: string
  sourceName: string
  sourceUrl: string
  sourceName2?: string
  sourceUrl2?: string
  kind: 'rank' | 'year' | 'group'
  filterable: boolean
  items: ListItem[]
}

export const CURATED_LISTS: CuratedList[] = [
  {
    "id": "top-50",
    "code": "POLL 2023",
    "title": "历史百佳 · IF Top 50（2023 社区票选）",
    "titleEn": "IF Top 50 of All Time (2023 Community Poll)",
    "subtitle": "Victor Gijsbers 发起、59 位社区成员投票选出的历史最佳互动小说。第 49 名出现 21 部同票并列，因此完整名单共 70 部。",
    "subtitleEn": "Community poll organized by Victor Gijsbers with 59 voters. Rank #49 had 21 games tied with 4 votes each, so the full table lists 70 entries.",
    "methodology": "名次严格保留原票选的并列关系（rank = 1 + 严格票数更高者数量），票数与年份照录公开结果表。标注绿色「Play」的作品已托管在本站，点开即可在浏览器直接游玩；其余作品跳转 IFDB 页面或检索页。商业作品与 Twine/TADS 作品因格式或版权原因不本地托管。",
    "methodologyEn": "Ranks preserve exact ties from the original poll (rank = 1 + number of strictly higher vote totals). Green “Play” entries are hosted locally and run in your browser right away; other titles link out to IFDB game pages or IFDB searches. Commercial titles and Twine/TADS works are not hosted locally.",
    "sourceName": "The Rosebush · Full Top 50 Results",
    "sourceUrl": "https://the-rosebush.com/2023/09/the-2023-interactive-fiction-top-50/",
    "sourceName2": "IFDB Poll Page",
    "sourceUrl2": "https://ifdb.org/viewcomp?id=moqx12hlzkitvb73",
    "kind": "rank",
    "filterable": true,
    "items": [
      {
        "rank": 1,
        "title": "Counterfeit Monkey",
        "author": "Emily Short",
        "year": "2012",
        "votes": 26,
        "gameId": "monkey"
      },
      {
        "rank": 2,
        "title": "Anchorhead",
        "author": "Michael Gentry",
        "year": "1998",
        "votes": 21,
        "gameId": "anchorhead"
      },
      {
        "rank": 3,
        "title": "Spider and Web",
        "author": "Andrew Plotkin",
        "year": "1998",
        "votes": 17,
        "gameId": "spiderweb"
      },
      {
        "rank": 4,
        "title": "Hadean Lands",
        "author": "Andrew Plotkin",
        "year": "2014",
        "votes": 15,
        "url": "https://ifdb.org/viewgame?id=u58d0mlbfwcorfi"
      },
      {
        "rank": 5,
        "title": "The Impossible Bottle",
        "author": "Linus Åkesson",
        "year": "2020",
        "votes": 13,
        "gameId": "impossiblebottle"
      },
      {
        "rank": 6,
        "title": "The Gostak",
        "author": "Carl Muckenhoupt",
        "year": "2001",
        "votes": 12,
        "gameId": "gostak"
      },
      {
        "rank": 6,
        "title": "Photopia",
        "author": "Adam Cadre",
        "year": "1998",
        "votes": 12,
        "gameId": "photopia"
      },
      {
        "rank": 8,
        "title": "Eat Me",
        "author": "Chandler Groover",
        "year": "2017",
        "votes": 11,
        "gameId": "eatme"
      },
      {
        "rank": 8,
        "title": "Lost Pig",
        "author": "Admiral Jota",
        "year": "2007",
        "votes": 11,
        "gameId": "lostpig"
      },
      {
        "rank": 10,
        "title": "80 Days",
        "author": "inkle & Meg Jayanth",
        "year": "2014",
        "votes": 10,
        "url": "https://ifdb.org/viewgame?id=du51t0qrhjqlnbij"
      },
      {
        "rank": 10,
        "title": "Adventure",
        "author": "William Crowther & Donald Woods",
        "year": "1976",
        "votes": 10,
        "gameId": "advent"
      },
      {
        "rank": 10,
        "title": "Blue Lacuna",
        "author": "Aaron Reed",
        "year": "2008",
        "votes": 10,
        "gameId": "bluelacuna"
      },
      {
        "rank": 10,
        "title": "Curses",
        "author": "Graham Nelson",
        "year": "1993",
        "votes": 10,
        "gameId": "curses"
      },
      {
        "rank": 10,
        "title": "The Wizard Sniffer",
        "author": "Buster Hudson",
        "year": "2017",
        "votes": 10,
        "gameId": "wizardsniffer"
      },
      {
        "rank": 15,
        "title": "A Mind Forever Voyaging",
        "author": "Steve Meretzky",
        "year": "1985",
        "votes": 9,
        "url": "https://ifdb.org/viewgame?id=4h62dvooeg9ajtfa"
      },
      {
        "rank": 15,
        "title": "Superluminal Vagrant Twin",
        "author": "C.E.J. Pacian",
        "year": "2016",
        "votes": 9,
        "gameId": "superluminal"
      },
      {
        "rank": 15,
        "title": "Suveh Nux",
        "author": "David Fisher",
        "year": "2007",
        "votes": 9,
        "gameId": "suvehnux"
      },
      {
        "rank": 18,
        "title": "Birdland",
        "author": "Brendan Patrick Hennessy",
        "year": "2015",
        "votes": 8,
        "url": "https://ifdb.org/viewgame?id=ap1651hvjldbuugj"
      },
      {
        "rank": 18,
        "title": "Cragne Manor",
        "author": "Ryan Veeder, Jenni Polodna, et al",
        "year": "2018",
        "votes": 8,
        "gameId": "cragnemanor"
      },
      {
        "rank": 18,
        "title": "Plundered Hearts",
        "author": "Amy Briggs",
        "year": "1987",
        "votes": 8,
        "url": "https://ifdb.org/viewgame?id=ddagftras22bnz8h"
      },
      {
        "rank": 21,
        "title": "According to Cain",
        "author": "Jim Nelson",
        "year": "2022",
        "votes": 7,
        "url": "https://ifdb.org/viewgame?id=6qp3g7te26h3rb5u"
      },
      {
        "rank": 21,
        "title": "Coloratura",
        "author": "Lynnea Glasser",
        "year": "2013",
        "votes": 7,
        "gameId": "coloratura"
      },
      {
        "rank": 21,
        "title": "Open Sorcery",
        "author": "Abigail Corfman",
        "year": "2016",
        "votes": 7,
        "url": "https://ifdb.org/search?searchbar=Open%20Sorcery"
      },
      {
        "rank": 21,
        "title": "Spellbreaker",
        "author": "Dave Lebling",
        "year": "1985",
        "votes": 7,
        "gameId": "spellbreaker"
      },
      {
        "rank": 21,
        "title": "Suspended",
        "author": "Michael Berlyn",
        "year": "1983",
        "votes": 7,
        "url": "https://ifdb.org/search?searchbar=Suspended"
      },
      {
        "rank": 21,
        "title": "The Hitchhiker's Guide to the Galaxy",
        "author": "Douglas Adams & Steve Meretzky",
        "year": "1984",
        "votes": 7,
        "url": "https://ifdb.org/viewgame?id=ouv80gvsl32xlion"
      },
      {
        "rank": 21,
        "title": "Trinity",
        "author": "Brian Moriarty",
        "year": "1986",
        "votes": 7,
        "url": "https://ifdb.org/search?searchbar=Trinity"
      },
      {
        "rank": 28,
        "title": "Aisle",
        "author": "Sam Barlow",
        "year": "1999",
        "votes": 6,
        "gameId": "aisle"
      },
      {
        "rank": 28,
        "title": "howling dogs",
        "author": "Porpentine",
        "year": "2012",
        "votes": 6,
        "url": "https://ifdb.org/search?searchbar=howling%20dogs"
      },
      {
        "rank": 28,
        "title": "The Archivist and the Revolution",
        "author": "Autumn Chen",
        "year": "2022",
        "votes": 6,
        "url": "https://ifdb.org/search?searchbar=The%20Archivist%20and%20the%20Revolution"
      },
      {
        "rank": 28,
        "title": "The Fire Tower",
        "author": "Jacqueline A. Lott",
        "year": "2004",
        "votes": 6,
        "url": "https://ifdb.org/search?searchbar=The%20Fire%20Tower"
      },
      {
        "rank": 28,
        "title": "The King of Shreds and Patches",
        "author": "Jimmy Maher",
        "year": "2009",
        "votes": 6,
        "url": "https://ifdb.org/search?searchbar=The%20King%20of%20Shreds%20and%20Patches"
      },
      {
        "rank": 28,
        "title": "The Wand",
        "author": "Arthur DiBianca",
        "year": "2017",
        "votes": 6,
        "url": "https://ifdb.org/search?searchbar=The%20Wand"
      },
      {
        "rank": 28,
        "title": "Violet",
        "author": "Jeremy Freese",
        "year": "2008",
        "votes": 6,
        "gameId": "violet"
      },
      {
        "rank": 28,
        "title": "Will Not Let Me Go",
        "author": "Stephen Granade",
        "year": "2017",
        "votes": 6,
        "url": "https://ifdb.org/search?searchbar=Will%20Not%20Let%20Me%20Go"
      },
      {
        "rank": 28,
        "title": "Worlds Apart",
        "author": "Suzanne Britton",
        "year": "1999",
        "votes": 6,
        "url": "https://ifdb.org/search?searchbar=Worlds%20Apart"
      },
      {
        "rank": 28,
        "title": "Zork I",
        "author": "Marc Blank & Dave Lebling",
        "year": "1980",
        "votes": 6,
        "gameId": "zork1"
      },
      {
        "rank": 38,
        "title": "A Dark Room",
        "author": "Michael Townsend",
        "year": "2013",
        "votes": 5,
        "url": "https://ifdb.org/search?searchbar=A%20Dark%20Room"
      },
      {
        "rank": 38,
        "title": "A Paradox Between Worlds",
        "author": "Autumn Chen",
        "year": "2021",
        "votes": 5,
        "url": "https://ifdb.org/search?searchbar=A%20Paradox%20Between%20Worlds"
      },
      {
        "rank": 38,
        "title": "Choice of Robots",
        "author": "Kevin Gold",
        "year": "2014",
        "votes": 5,
        "url": "https://ifdb.org/search?searchbar=Choice%20of%20Robots"
      },
      {
        "rank": 38,
        "title": "Computerfriend",
        "author": "Kit Riemer",
        "year": "2022",
        "votes": 5,
        "url": "https://ifdb.org/search?searchbar=Computerfriend"
      },
      {
        "rank": 38,
        "title": "Grooverland",
        "author": "Brian Rushton",
        "year": "2021",
        "votes": 5,
        "url": "https://ifdb.org/search?searchbar=Grooverland"
      },
      {
        "rank": 38,
        "title": "Horse Master",
        "author": "Tom McHenry",
        "year": "2013",
        "votes": 5,
        "url": "https://ifdb.org/search?searchbar=Horse%20Master"
      },
      {
        "rank": 38,
        "title": "Make It Good",
        "author": "Jon Ingold",
        "year": "2009",
        "votes": 5,
        "gameId": "makeitgood"
      },
      {
        "rank": 38,
        "title": "Savoir-Faire",
        "author": "Emily Short",
        "year": "2002",
        "votes": 5,
        "gameId": "savoirfaire"
      },
      {
        "rank": 38,
        "title": "Shade",
        "author": "Andrew Plotkin",
        "year": "2000",
        "votes": 5,
        "gameId": "shade"
      },
      {
        "rank": 38,
        "title": "SPY INTRIGUE",
        "author": "furkle",
        "year": "2015",
        "votes": 5,
        "url": "https://ifdb.org/search?searchbar=SPY%20INTRIGUE"
      },
      {
        "rank": 38,
        "title": "Wishbringer",
        "author": "Brian Moriarty",
        "year": "1985",
        "votes": 5,
        "url": "https://ifdb.org/search?searchbar=Wishbringer"
      },
      {
        "rank": 49,
        "title": "1893: A World's Fair Mystery",
        "author": "Peter Nepstad",
        "year": "2002",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=1893%3A%20A%20World's%20Fair%20Mystery"
      },
      {
        "rank": 49,
        "title": "And Then You Come to a House Not Unlike the Previous One",
        "author": "B. J. Best",
        "year": "2021",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=And%20Then%20You%20Come%20to%20a%20House%20Not%20Unlike%20the%20Previous%20One"
      },
      {
        "rank": 49,
        "title": "A Rope of Chalk",
        "author": "Ryan Veeder",
        "year": "2020",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=A%20Rope%20of%20Chalk"
      },
      {
        "rank": 49,
        "title": "Babel",
        "author": "Ian Finley",
        "year": "1997",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=Babel"
      },
      {
        "rank": 49,
        "title": "Bee",
        "author": "Emily Short",
        "year": "2012",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=Bee"
      },
      {
        "rank": 49,
        "title": "Enchanter",
        "author": "Marc Blank & Dave Lebling",
        "year": "1983",
        "votes": 4,
        "gameId": "enchanter"
      },
      {
        "rank": 49,
        "title": "Even Some More Tales from Castle Balderstone",
        "author": "Ryan Veeder",
        "year": "2021",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=Even%20Some%20More%20Tales%20from%20Castle%20Balderstone"
      },
      {
        "rank": 49,
        "title": "Fallen London",
        "author": "Failbetter Games",
        "year": "2009",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=Fallen%20London"
      },
      {
        "rank": 49,
        "title": "Galatea",
        "author": "Emily Short",
        "year": "2000",
        "votes": 4,
        "gameId": "galatea"
      },
      {
        "rank": 49,
        "title": "Inside the Facility",
        "author": "Arthur DiBianca",
        "year": "2016",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=Inside%20the%20Facility"
      },
      {
        "rank": 49,
        "title": "Kerkerkruip",
        "author": "Victor Gijsbers et al",
        "year": "2011",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=Kerkerkruip"
      },
      {
        "rank": 49,
        "title": "Lime Ergot",
        "author": "Caleb Wilson",
        "year": "2014",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=Lime%20Ergot"
      },
      {
        "rank": 49,
        "title": "Overboard!",
        "author": "inkle",
        "year": "2021",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=Overboard!"
      },
      {
        "rank": 49,
        "title": "Plasmorphosis",
        "author": "Agnieszka Trzaska",
        "year": "2022",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=Plasmorphosis"
      },
      {
        "rank": 49,
        "title": "Queers in Love at the End of the World",
        "author": "Anna Anthropy",
        "year": "2013",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=Queers%20in%20Love%20at%20the%20End%20of%20the%20World"
      },
      {
        "rank": 49,
        "title": "Repeat the Ending",
        "author": "Drew Cook",
        "year": "2023",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=Repeat%20the%20Ending"
      },
      {
        "rank": 49,
        "title": "Ryan Veeder's Authentic Fly Fishing",
        "author": "Ryan Veeder",
        "year": "2019",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=Ryan%20Veeder's%20Authentic%20Fly%20Fishing"
      },
      {
        "rank": 49,
        "title": "Slouching Towards Bedlam",
        "author": "Star Foster & Daniel Ravipinto",
        "year": "2003",
        "votes": 4,
        "gameId": "slouching"
      },
      {
        "rank": 49,
        "title": "Treasures of a Slaver's Kingdom",
        "author": "S. John Ross",
        "year": "2007",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=Treasures%20of%20a%20Slaver's%20Kingdom"
      },
      {
        "rank": 49,
        "title": "Turandot",
        "author": "Victor Gijsbers",
        "year": "2019",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=Turandot"
      },
      {
        "rank": 49,
        "title": "Vespers",
        "author": "Jason Devlin",
        "year": "2005",
        "votes": 4,
        "gameId": "vespers"
      },
      {
        "rank": 49,
        "title": "With Those We Love Alive",
        "author": "Porpentine & Brenda Neotenomie",
        "year": "2014",
        "votes": 4,
        "url": "https://ifdb.org/search?searchbar=With%20Those%20We%20Love%20Alive"
      }
    ]
  },
  {
    "id": "ifcomp",
    "code": "1995 — 2026",
    "title": "IFComp 历届冠军",
    "titleEn": "IFComp Winners (1995–2026)",
    "subtitle": "始于 1995 年的年度互动小说竞赛冠军全记录。三十多年里，它从 Z-code 极客比赛演变成了涵盖 Twine、Dialog 与浏览器新作的主阵地。",
    "subtitleEn": "Every winning entry from the annual Interactive Fiction Competition since 1995 — tracing the medium from Z-code roots to Twine and Dialog.",
    "methodology": "历届冠军名单核对自 IFWiki 的 IFComp 词条与官方竞赛档案。注意 1995 年为早期分组赛制（此处为 IFWiki 记录的 Inform 组冠军 A Change in the Weather），2020 年出现并列冠军（The Impossible Bottle 与 Tavern Crawler）。2020 年的 The Impossible Bottle 使用 Dialog 引擎编译出的 Z-machine 8 文件，可直接在站内尝试运行。",
    "methodologyEn": "Winners cross-checked against the IFWiki IFComp entry and official competition archives. IFComp 1995 had divisions (listed here per IFWiki: Inform division winner A Change in the Weather); 2020 ended in a tie between The Impossible Bottle and Tavern Crawler. The Impossible Bottle (Dialog-compiled Z8) is hosted locally.",
    "sourceName": "IFWiki · IFComp",
    "sourceUrl": "https://www.ifwiki.org/IFComp",
    "sourceName2": "ifcomp.org",
    "sourceUrl2": "https://ifcomp.org/",
    "kind": "year",
    "filterable": true,
    "items": [
      {
        "year": 1995,
        "title": "A Change in the Weather",
        "author": "Andrew Plotkin",
        "meta": "Z-code",
        "gameId": "weather"
      },
      {
        "year": 1996,
        "title": "The Meteor, the Stone and a Long Glass of Sherbet",
        "author": "Graham Nelson",
        "meta": "Z-code",
        "url": "https://ifdb.org/search?searchbar=The%20Meteor%2C%20the%20Stone%20and%20a%20Long%20Glass%20of%20Sherbet"
      },
      {
        "year": 1997,
        "title": "The Edifice",
        "author": "Lucian P. Smith",
        "meta": "Z-code",
        "gameId": "edifice"
      },
      {
        "year": 1998,
        "title": "Photopia",
        "author": "Adam Cadre",
        "meta": "Z-code",
        "gameId": "photopia"
      },
      {
        "year": 1999,
        "title": "Winter Wonderland",
        "author": "Laura A. Knauth",
        "meta": "Z-code",
        "url": "https://ifdb.org/search?searchbar=Winter%20Wonderland"
      },
      {
        "year": 2000,
        "title": "Kaged",
        "author": "Ian Finley",
        "meta": "TADS 2",
        "url": "https://ifdb.org/search?searchbar=Kaged"
      },
      {
        "year": 2001,
        "title": "All Roads",
        "author": "Jon Ingold",
        "meta": "Z-code",
        "gameId": "allroads"
      },
      {
        "year": 2002,
        "title": "Another Earth, Another Sky",
        "author": "Paul O'Brian",
        "meta": "Glulx",
        "url": "https://ifdb.org/search?searchbar=Another%20Earth%2C%20Another%20Sky"
      },
      {
        "year": 2003,
        "title": "Slouching Towards Bedlam",
        "author": "Star Foster and Daniel Ravipinto",
        "meta": "Z-code",
        "gameId": "slouching"
      },
      {
        "year": 2004,
        "title": "Luminous Horizon",
        "author": "Paul O'Brian",
        "meta": "Glulx",
        "url": "https://ifdb.org/search?searchbar=Luminous%20Horizon"
      },
      {
        "year": 2005,
        "title": "Vespers",
        "author": "Jason Devlin",
        "meta": "Z-code",
        "gameId": "vespers"
      },
      {
        "year": 2006,
        "title": "Floatpoint",
        "author": "Emily Short",
        "meta": "Glulx",
        "gameId": "floatpoint"
      },
      {
        "year": 2007,
        "title": "Lost Pig",
        "author": "Admiral Jota",
        "meta": "Z-code",
        "gameId": "lostpig"
      },
      {
        "year": 2008,
        "title": "Violet",
        "author": "Jeremy Freese",
        "meta": "Z-code",
        "gameId": "violet"
      },
      {
        "year": 2009,
        "title": "Rover's Day Out",
        "author": "Jack Welch and Ben Collins-Sussman",
        "meta": "Glulx",
        "gameId": "roversdayout"
      },
      {
        "year": 2010,
        "title": "Aotearoa",
        "author": "Matt Wigdahl",
        "meta": "Glulx",
        "url": "https://ifdb.org/search?searchbar=Aotearoa"
      },
      {
        "year": 2011,
        "title": "Taco Fiction",
        "author": "Ryan Veeder",
        "meta": "Glulx",
        "url": "https://ifdb.org/search?searchbar=Taco%20Fiction"
      },
      {
        "year": 2012,
        "title": "Andromeda Apocalypse",
        "author": "Marco Innocenti",
        "meta": "Glulx",
        "url": "https://ifdb.org/search?searchbar=Andromeda%20Apocalypse"
      },
      {
        "year": 2013,
        "title": "Coloratura",
        "author": "Lynnea Glasser",
        "meta": "Glulx",
        "gameId": "coloratura"
      },
      {
        "year": 2014,
        "title": "Hunger Daemon",
        "author": "Sean M. Shore",
        "meta": "Glulx",
        "url": "https://ifdb.org/search?searchbar=Hunger%20Daemon"
      },
      {
        "year": 2015,
        "title": "Brain Guzzlers from Beyond!",
        "author": "Steph Cherrywell",
        "meta": "Glulx",
        "url": "https://ifdb.org/search?searchbar=Brain%20Guzzlers%20from%20Beyond!"
      },
      {
        "year": 2016,
        "title": "Detectiveland",
        "author": "Robin Johnson",
        "meta": "Browser",
        "url": "https://ifdb.org/search?searchbar=Detectiveland"
      },
      {
        "year": 2017,
        "title": "The Wizard Sniffer",
        "author": "Buster Hudson",
        "meta": "Glulx",
        "gameId": "wizardsniffer"
      },
      {
        "year": 2018,
        "title": "Alias 'The Magpie'",
        "author": "J. J. Guest",
        "meta": "Glulx",
        "gameId": "magpie"
      },
      {
        "year": 2019,
        "title": "Zozzled",
        "author": "Steph Cherrywell",
        "meta": "Glulx",
        "gameId": "zozzled"
      },
      {
        "year": 2020,
        "title": "The Impossible Bottle",
        "author": "Linus Åkesson",
        "meta": "Dialog (tie)",
        "gameId": "impossiblebottle"
      },
      {
        "year": 2020,
        "title": "Tavern Crawler",
        "author": "Josh Labelle",
        "meta": "Twine (tie)",
        "url": "https://ifdb.org/search?searchbar=Tavern%20Crawler%20Josh%20Labelle"
      },
      {
        "year": 2021,
        "title": "And Then You Come to a House Not Unlike the Previous One",
        "author": "B.J. Best",
        "meta": "Inform 7",
        "url": "https://ifdb.org/search?searchbar=And%20Then%20You%20Come%20to%20a%20House%20Not%20Unlike%20the%20Previous%20One"
      },
      {
        "year": 2022,
        "title": "The Grown-Up Detective Agency",
        "author": "Brendan Patrick Hennessy",
        "meta": "Twine",
        "url": "https://ifdb.org/search?searchbar=The%20Grown-Up%20Detective%20Agency"
      },
      {
        "year": 2023,
        "title": "Dr Ludwig and the Devil",
        "author": "SV Linwood",
        "meta": "Inform 7",
        "url": "https://ifdb.org/search?searchbar=Dr%20Ludwig%20and%20the%20Devil"
      },
      {
        "year": 2024,
        "title": "THE BAT",
        "author": "Chandler Groover",
        "meta": "Inform 7",
        "url": "https://ifdb.org/search?searchbar=THE%20BAT"
      },
      {
        "year": 2025,
        "title": "Detritus",
        "author": "Ben Jackson",
        "meta": "Twine",
        "url": "https://ifdb.org/search?searchbar=Detritus"
      },
      {
        "year": 2026,
        "title": "SCAVS",
        "author": "Ben Jackson",
        "meta": "Twine",
        "url": "https://ifdb.org/search?searchbar=SCAVS"
      }
    ]
  },
  {
    "id": "xyzzy",
    "code": "1996 — 2022",
    "title": "XYZZY Awards 历届最佳游戏",
    "titleEn": "XYZZY Awards — Best Game",
    "subtitle": "以“XYZZY”这句经典咒语命名的社区年度大奖，最佳游戏（Best Game）奖项自 1996 年设立至 2022 年停办的全部得主。",
    "subtitleEn": "Winners of Best Game at the community-run XYZZY Awards, from its 1996 inception through the final 2022 ceremony.",
    "methodology": "名单核对自 Wikipedia “XYZZY Awards” 词条 Best game 一节与 XYZZY 官方档案。2019 年最佳游戏由 Crème de la Crème 与 Zozzled 并列获得。其中 14 部获奖作品可在本站直接游玩。",
    "methodologyEn": "Verified from the “Best game” section of Wikipedia’s XYZZY Awards article and official XYZZY archives. The 2019 award was a tie between Crème de la Crème and Zozzled. 14 of the winning games are playable right here.",
    "sourceName": "Wikipedia · XYZZY Awards",
    "sourceUrl": "https://en.wikipedia.org/wiki/XYZZY_Awards",
    "sourceName2": "xyzzyawards.org",
    "sourceUrl2": "https://xyzzyawards.org/",
    "kind": "year",
    "filterable": true,
    "items": [
      {
        "year": 1996,
        "title": "So Far",
        "author": "Andrew Plotkin",
        "gameId": "sofar"
      },
      {
        "year": 1997,
        "title": "I-0",
        "author": "Adam Cadre",
        "url": "https://ifdb.org/viewgame?id=a3ym4ipix7sjsfrf"
      },
      {
        "year": 1998,
        "title": "Spider and Web",
        "author": "Andrew Plotkin",
        "gameId": "spiderweb"
      },
      {
        "year": 1999,
        "title": "Varicella",
        "author": "Adam Cadre",
        "url": "https://ifdb.org/viewgame?id=ywwlr3tpxnktjasd"
      },
      {
        "year": 2000,
        "title": "Being Andrew Plotkin",
        "author": "J. Robinson Wheeler",
        "url": "https://ifdb.org/search?searchbar=Being%20Andrew%20Plotkin"
      },
      {
        "year": 2001,
        "title": "All Roads",
        "author": "Jon Ingold",
        "gameId": "allroads"
      },
      {
        "year": 2002,
        "title": "Savoir-Faire",
        "author": "Emily Short",
        "gameId": "savoirfaire"
      },
      {
        "year": 2003,
        "title": "Slouching Towards Bedlam",
        "author": "Daniel Ravipinto & Star Foster",
        "gameId": "slouching"
      },
      {
        "year": 2004,
        "title": "Blue Chairs",
        "author": "Chris Klimas",
        "url": "https://ifdb.org/search?searchbar=Blue%20Chairs%20Chris%20Klimas"
      },
      {
        "year": 2005,
        "title": "Vespers",
        "author": "Jason Devlin",
        "gameId": "vespers"
      },
      {
        "year": 2006,
        "title": "The Elysium Enigma",
        "author": "Eric Eve",
        "url": "https://ifdb.org/viewgame?id=qpecxgjpxnvw50xq"
      },
      {
        "year": 2007,
        "title": "Lost Pig",
        "author": "Admiral Jota",
        "gameId": "lostpig"
      },
      {
        "year": 2008,
        "title": "Violet",
        "author": "Jeremy Freese",
        "gameId": "violet"
      },
      {
        "year": 2009,
        "title": "Blue Lacuna",
        "author": "Aaron A. Reed",
        "gameId": "bluelacuna"
      },
      {
        "year": 2010,
        "title": "Aotearoa",
        "author": "Matt Wigdahl",
        "url": "https://ifdb.org/viewgame?id=lrbpmlpsknsgvgem"
      },
      {
        "year": 2011,
        "title": "Cryptozookeeper",
        "author": "Robb Sherwin",
        "url": "https://ifdb.org/search?searchbar=Cryptozookeeper"
      },
      {
        "year": 2012,
        "title": "Counterfeit Monkey",
        "author": "Emily Short",
        "gameId": "monkey"
      },
      {
        "year": 2013,
        "title": "Coloratura",
        "author": "Lynnea Glasser",
        "gameId": "coloratura"
      },
      {
        "year": 2014,
        "title": "80 Days",
        "author": "inkle & Meg Jayanth",
        "url": "https://ifdb.org/viewgame?id=du51t0qrhjqlnbij"
      },
      {
        "year": 2015,
        "title": "Birdland",
        "author": "Brendan Patrick Hennessy",
        "url": "https://ifdb.org/viewgame?id=ap1651hvjldbuugj"
      },
      {
        "year": 2016,
        "title": "Superluminal Vagrant Twin",
        "author": "C.E.J. Pacian",
        "gameId": "superluminal"
      },
      {
        "year": 2017,
        "title": "The Wizard Sniffer",
        "author": "Buster Hudson",
        "gameId": "wizardsniffer"
      },
      {
        "year": 2018,
        "title": "Bogeyman",
        "author": "Elizabeth Smyth",
        "url": "https://ifdb.org/viewgame?id=ltwvgb2lubkx82yi"
      },
      {
        "year": 2019,
        "title": "Crème de la Crème",
        "author": "Hannah Powell-Smith",
        "meta": "tie",
        "url": "https://ifdb.org/search?searchbar=Creme%20de%20la%20Creme%20Hannah%20Powell-Smith"
      },
      {
        "year": 2019,
        "title": "Zozzled",
        "author": "Steph Cherrywell",
        "meta": "tie",
        "gameId": "zozzled"
      },
      {
        "year": 2020,
        "title": "Vampire: The Masquerade — Night Road",
        "author": "Kyle Marquis",
        "url": "https://ifdb.org/search?searchbar=Night%20Road%20Kyle%20Marquis"
      },
      {
        "year": 2021,
        "title": "What Heart Heard Of, Ghost Guessed",
        "author": "Amanda Walker",
        "url": "https://ifdb.org/search?searchbar=What%20Heart%20Heard%20Of%2C%20Ghost%20Guessed"
      },
      {
        "year": 2022,
        "title": "According to Cain",
        "author": "Jim Nelson",
        "url": "https://ifdb.org/viewgame?id=6qp3g7te26h3rb5u"
      }
    ]
  },
  {
    "id": "after-infocom",
    "code": "EMILY SHORT",
    "title": "Emily Short：玩过 Infocom 之后玩什么",
    "titleEn": "Emily Short: After Infocom, What?",
    "subtitle": "Infocom 黄金时代的经典玩完了，下一部玩什么？Emily Short 按“你喜欢哪一部 Infocom 作品”给出的对应推荐清单。",
    "subtitleEn": "Finished the Infocom catalogue and wondering what next? Emily Short’s “if you liked X, try Y” recommendations.",
    "methodology": "整理自 Emily Short 个人博客 2019-08-13 的 Mailbag 答疑原文，严格按原文出现的「原作 → 推荐作品」配对分组，不把我们的主观评价混作她的原话。只收录原文明确写出的对应关系；作品简介为本站整理的中英导读。部分被推荐作品可在本站直接游玩。",
    "methodologyEn": "Compiled from Emily Short’s Aug 13, 2019 “Mailbag: Recommendation Requests” post, preserving the exact “after X → try Y” pairings stated in the original text. Short descriptions are our own bilingual notes, not quotations from Emily. Several recommended works are playable here.",
    "sourceName": "emshort.blog · Mailbag (Aug 13, 2019)",
    "sourceUrl": "https://emshort.blog/2019/08/13/mailbag-recommendation-requests/",
    "kind": "group",
    "filterable": false,
    "items": [
      {
        "group": "喜欢《Zork III》或《Spellbreaker》",
        "groupEn": "If you liked Zork III / Spellbreaker",
        "gameId": "scrollthief",
        "note": "经典的地下王国窃宝与空间解谜，气质贴近 Infocom 晚期地城作品。",
        "noteEn": "Classic underground thievery and spatial puzzles with a late-Infocom feel."
      },
      {
        "group": "喜欢《Zork III》或《Spellbreaker》",
        "groupEn": "If you liked Zork III / Spellbreaker",
        "url": "https://ifdb.org/viewgame?id=pw1rbjt1t4n4n87s",
        "title": "Junior Arithmancer",
        "author": "Mike Walsh",
        "note": "以数学运算与咒语构造为核心的奇幻解谜。",
        "noteEn": "Fantasy puzzles built around arithmetic and spell construction."
      },
      {
        "group": "喜欢《Deadline》",
        "groupEn": "If you liked Deadline",
        "gameId": "makeitgood",
        "note": "扮演落魄私家侦探洗清嫌疑，对话与行为选择能改变案情走向。",
        "noteEn": "Clear your name as a down-on-his-luck detective where choices reshape the case."
      },
      {
        "group": "喜欢《Deadline》",
        "groupEn": "If you liked Deadline",
        "url": "https://ifdb.org/viewgame?id=a746d3agtfizlx0x",
        "title": "Color the Truth",
        "note": "多位证人各自供述、交叉验证的侦探推理结构。",
        "noteEn": "Cross-examine multiple witnesses with conflicting testimonies."
      },
      {
        "group": "喜欢《Plundered Hearts》",
        "groupEn": "If you liked Plundered Hearts",
        "gameId": "magpie",
        "note": "1920 年代怪盗冒险，浪漫喜剧与机关解谜兼备（IFComp 2018 冠军）。",
        "noteEn": "A 1920s gentleman-thief caper with romance and gadgets (IFComp 2018 winner)."
      },
      {
        "group": "喜欢《Plundered Hearts》",
        "groupEn": "If you liked Plundered Hearts",
        "url": "https://ifdb.org/viewgame?id=f55km4uutt2cqwwz",
        "title": "Brain Guzzlers from Beyond!",
        "note": "复古 B 级科幻片风的幽默冒险（IFComp 2015 冠军）。",
        "noteEn": "1950s sci-fi B-movie comedy adventure (IFComp 2015 winner)."
      },
      {
        "group": "喜欢《Planetfall》",
        "groupEn": "If you liked Planetfall",
        "url": "https://ifdb.org/viewgame?id=hnv5kr6evzstmunl",
        "title": "Word of the Day",
        "note": "围绕词汇与语言机制展开的科幻短篇。",
        "noteEn": "A sci-fi short built around words and language."
      },
      {
        "group": "喜欢《Planetfall》",
        "groupEn": "If you liked Planetfall",
        "url": "https://ifdb.org/viewgame?id=fylzkxxyxjvoya6",
        "title": "Chlorophyll",
        "note": "同段落推荐的轻快解谜作品。",
        "noteEn": "A light puzzle piece mentioned in the same passage."
      },
      {
        "group": "喜欢《Trinity》",
        "groupEn": "If you liked Trinity",
        "gameId": "abeauty",
        "note": "把数学与物理概念化作梦境场景的硬核解谜长篇。",
        "noteEn": "A hard-puzzle dreamscape built out of mathematical and physical concepts."
      },
      {
        "group": "喜欢《So Far》",
        "groupEn": "If you liked So Far",
        "gameId": "subrosa",
        "note": "冷峻、内省、意象密集的实验短篇。",
        "noteEn": "A terse, introspective, imagery-heavy experimental short."
      },
      {
        "group": "喜欢《Tapestry》",
        "groupEn": "If you liked Tapestry",
        "url": "https://ifdb.org/search?searchbar=Map",
        "title": "Map",
        "note": "原文在 Tapestry 对应位置推荐的短篇作品（点开 IFDB 检索页查看条目）。",
        "noteEn": "The short work recommended at the Tapestry entry (opens IFDB search)."
      },
      {
        "group": "喜欢《Anchorhead》",
        "groupEn": "If you liked Anchorhead",
        "gameId": "cragnemanor",
        "note": "致敬 Anchorhead 的克苏鲁怪谈，由 84 位作者接力创作。",
        "noteEn": "A Lovecraftian tribute to Anchorhead co-written by 84 authors."
      },
      {
        "group": "喜欢魔法解谜（Enchanter 类）",
        "groupEn": "For Enchanter-style magic puzzles",
        "gameId": "wizardsniffer",
        "note": "Emily 在相关段落里点名提到的轻松解谜小品。",
        "noteEn": "A playful, light puzzle piece Emily mentions in this passage."
      },
      {
        "group": "喜欢魔法解谜（Enchanter 类）",
        "groupEn": "For Enchanter-style magic puzzles",
        "url": "https://ifdb.org/viewgame?id=z3scyumvgsr75blm",
        "title": "Oppositely Opal",
        "note": "同一段落里一并提及的作品。",
        "noteEn": "Another title mentioned in the same passage."
      },
      {
        "group": "同篇额外推荐",
        "groupEn": "Additional picks in the same post",
        "url": "https://ifdb.org/search?searchbar=Worldsmith",
        "title": "Worldsmith",
        "note": "同篇 Mailbag 中额外点名的作品。",
        "noteEn": "Also singled out elsewhere in the same Mailbag reply."
      },
      {
        "group": "同篇额外推荐",
        "groupEn": "Additional picks in the same post",
        "url": "https://ifdb.org/viewgame?id=6f1j5et0lguk2fol",
        "title": "Hunger Daemon",
        "note": "同篇额外推荐；后来还拿下了 IFComp 2014 冠军。",
        "noteEn": "Also recommended here — and later the IFComp 2014 winner."
      }
    ]
  },
  {
    "id": "zarf",
    "code": "ANDREW PLOTKIN",
    "title": "Zarf（Andrew Plotkin）作品与入门路线",
    "titleEn": "Zarf (Andrew Plotkin): Where to Start",
    "subtitle": "Z-machine 背后的“Zarf”本人怎么建议新人入门？从他官方 IF 页面的建议出发，加上本站能直接玩的经典代表作。",
    "subtitleEn": "How does “Zarf” himself suggest newcomers start? Based on his official IF page, with the essential freeware playable right here.",
    "methodology": "Zarf 在 eblong.com/zarf/if.html 中明确建议零基础新手先玩 The Dreamhold（内置教学与渐进提示），再按兴趣尝试其他作品。下列本地作品均已核对版本 Serial 并可在浏览器 Parchment 解释器中直接游玩；Hadean Lands 为商业作品，链接至 IFDB 条目页。",
    "methodologyEn": "On eblong.com/zarf/if.html, Zarf explicitly recommends starting with The Dreamhold — designed with built-in tutorials and progressive hints — before branching out. All local titles below run in-browser via Parchment; Hadean Lands is commercial and links to its IFDB entry.",
    "sourceName": "eblong.com · Zarf’s Interactive Fiction Page",
    "sourceUrl": "https://eblong.com/zarf/if.html",
    "kind": "group",
    "filterable": false,
    "items": [
      {
        "group": "新手第一站",
        "groupEn": "Start here",
        "gameId": "dreamhold",
        "note": "Zarf 官方首推的新手引导作，内置分层提示系统，卡关时随时求助。",
        "noteEn": "Zarf’s official recommendation for beginners, with built-in layered hints."
      },
      {
        "group": "经典免费代表作（站内可玩）",
        "groupEn": "Essential freeware (playable here)",
        "gameId": "spiderweb",
        "note": "间谍题材的叙事诡计杰作：在审讯中倒叙重构你的行动路线。",
        "noteEn": "A narrative masterwork of espionage: reconstruct your mission in reverse."
      },
      {
        "group": "经典免费代表作（站内可玩）",
        "groupEn": "Essential freeware (playable here)",
        "gameId": "sofar",
        "note": "1996 年 XYZZY 最佳游戏得主，超现实梦境意象代表作。",
        "noteEn": "XYZZY Best Game 1996 winner — surreal dream-logic at its finest."
      },
      {
        "group": "经典免费代表作（站内可玩）",
        "groupEn": "Essential freeware (playable here)",
        "gameId": "shade",
        "note": "极短篇心理惊悚，十几分钟就能体验完却回味无穷。",
        "noteEn": "A compact psychological thriller that stays with you long after it ends."
      },
      {
        "group": "经典免费代表作（站内可玩）",
        "groupEn": "Essential freeware (playable here)",
        "gameId": "weather",
        "note": "首届 IFComp（1995）冠军：极简文字写出暴风雨中的孤独与抉择。",
        "noteEn": "IFComp 1995 winner — spare prose capturing a storm-bound dilemma."
      },
      {
        "group": "经典免费代表作（站内可玩）",
        "groupEn": "Essential freeware (playable here)",
        "gameId": "hunter",
        "note": "深入黑暗地底洞穴的求生解谜，空间压迫感一流。",
        "noteEn": "Dark subterranean exploration and survival with claustrophobic tension."
      },
      {
        "group": "商业作品（未托管，走 IFDB）",
        "groupEn": "Commercial (via IFDB, not hosted here)",
        "url": "https://ifdb.org/viewgame?id=u58d0mlbfwcorfi",
        "title": "Hadean Lands",
        "author": "Andrew Plotkin",
        "note": "2014 年商业炼金术解谜大作，也是上方 2023 Top 50 的第 4 名。",
        "noteEn": "2014 commercial alchemy-puzzle epic, also #4 on the Top 50 list above."
      }
    ]
  }
]
