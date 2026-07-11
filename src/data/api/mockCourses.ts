/**
 * Mock course/reading data — mirrors the knowledge-compiler /api/courses shapes.
 *
 * TEMPORARY: the real API + Supabase mapping is on hold (see coursesApi.ts flag
 * `USE_MOCK_COURSES`). All transport code stays in the codebase; this module just
 * lets the UI render chapters/topics/subtopics instantly from static content.
 *
 * When re-enabling the backend, flip the flag in coursesApi.ts — nothing else
 * (sagas, slices, pages) needs to change because these builders return the exact
 * same response objects the endpoints do.
 */

import { ApiError } from "./client";
import type {
  CourseChapter,
  CourseDetailResponse,
  CoursesListResponse,
  CourseTopic,
  ExamIntelligence,
  HighlightKind,
  NextTopicResponse,
  ReadingFigure,
  ReadingStep,
  ReadingStepsResponse,
  TextHighlight,
  TopicIntroResponse,
  TopicWorkspaceResponse,
} from "./coursesTypes";

export const MOCK_BOOK_ID = "3e0531a5-e7c1-4995-bdb3-979ad5ef4983";
const SUBJECT = "History";
const BOOK_TITLE = "NCERT Class 10 History";
const CLASS_LEVEL = "10";

/* ------------------------------------------------------------------ */
/* Figure images (Wikimedia Commons, public domain / CC).             */
/* ------------------------------------------------------------------ */

const IMG = {
  bastille:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Anonymous_-_Prise_de_la_Bastille.jpg/960px-Anonymous_-_Prise_de_la_Bastille.jpg",
  liberty:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/La_Libert%C3%A9_guidant_le_peuple_-_Eug%C3%A8ne_Delacroix_-_Mus%C3%A9e_du_Louvre_Peintures_RF_129_-_apr%C3%A8s_restauration_2024.jpg/960px-La_Libert%C3%A9_guidant_le_peuple_-_Eug%C3%A8ne_Delacroix_-_Mus%C3%A9e_du_Louvre_Peintures_RF_129_-_apr%C3%A8s_restauration_2024.jpg",
  vienna1815:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/Europe_1815_map_en.png/960px-Europe_1815_map_en.png",
  mazzini:
    "https://upload.wikimedia.org/wikipedia/commons/9/98/233344387659986_Mazzini.Joseph.jpg",
  bismarck:
    "https://upload.wikimedia.org/wikipedia/commons/5/59/Otto_von_Bismarck_1885_%28cropped%29.jpg",
  garibaldi:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Garibaldi_%281866%29.jpg/960px-Garibaldi_%281866%29.jpg",
  germanConfederation:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Map-GermanConfederation.svg/960px-Map-GermanConfederation.svg.png",
  germanEmpire:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Deutsches_Reich_%281871-1918%29-en.png/960px-Deutsches_Reich_%281871-1918%29-en.png",
  jallianwala:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Jallianwala_Bagh_in_Day_light.JPG/960px-Jallianwala_Bagh_in_Day_light.JPG",
  gandhi:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Mahatma-Gandhi%2C_studio%2C_1931.jpg/960px-Mahatma-Gandhi%2C_studio%2C_1931.jpg",
  saltMarch:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Marche_sel.jpg/960px-Marche_sel.jpg",
  bharatMata:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Bharat_Mata_by_Abanindranath_Tagore.jpg/960px-Bharat_Mata_by_Abanindranath_Tagore.jpg",
  silkRoad:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Silk_road_Kazakhstan.svg/960px-Silk_road_Kazakhstan.svg.png",
  vegCorn:
    "https://upload.wikimedia.org/wikipedia/commons/3/34/VegCorn_%28cropped%29.jpg",
  spinningWool:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Spinning_and_carding_wool_-_The_costume_of_Yorkshire_%281814%29%2C_plate_XXIX%2C_opposite_69_-_BL.jpg/960px-Spinning_and_carding_wool_-_The_costume_of_Yorkshire_%281814%29%2C_plate_XXIX%2C_opposite_69_-_BL.jpg",
  powerLoom:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Strickmaschine_im_Museum.JPG/960px-Strickmaschine_im_Museum.JPG",
  woodblock:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Jingangjing.jpg/960px-Jingangjing.jpg",
  gutenbergBible:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Gutenberg_Bible%2C_Lenox_Copy%2C_New_York_Public_Library%2C_2009._Pic_01.jpg/960px-Gutenberg_Bible%2C_Lenox_Copy%2C_New_York_Public_Library%2C_2009._Pic_01.jpg",
} as const;

/* ------------------------------------------------------------------ */
/* Internal authoring model (richer than the API shape).              */
/* ------------------------------------------------------------------ */

interface FigureSeed {
  caption: string;
  image_url: string;
  credit?: string;
}

interface ReadingSectionSeed {
  title: string;
  paragraphs: string[];
  takeaway: string;
  figures?: FigureSeed[];
}

/** A leaf reading unit — a subtopic, or a topic with no subtopics. */
interface UnitSeed {
  id: string;
  number: string;
  title: string;
  pageStart: number;
  pageEnd: number;
  summary: string;
  coverTags?: string[];
  sections: ReadingSectionSeed[];
  /** Authored exam intelligence; derived automatically when omitted. */
  intel?: ExamIntelligence;
}

/** A section-level topic. Has subtopics OR is itself a leaf unit. */
interface TopicSeed extends Omit<UnitSeed, "sections" | "summary"> {
  summary?: string;
  coverTags?: string[];
  sections?: ReadingSectionSeed[];
  subtopics?: UnitSeed[];
}

interface ChapterSeed {
  chapterId: string;
  number: number;
  roman: string;
  title: string;
  description: string;
  topics: TopicSeed[];
}

/* ------------------------------------------------------------------ */
/* Static content.                                                    */
/* ------------------------------------------------------------------ */

const CHAPTERS: ChapterSeed[] = [
  {
    chapterId: "CH_I",
    number: 1,
    roman: "I",
    title: "The Rise of Nationalism in Europe",
    description:
      "How the idea of the nation-state emerged in nineteenth-century Europe.",
    topics: [
      {
        id: "CH_I_T1",
        number: "1",
        title: "The French Revolution and the Idea of the Nation",
        pageStart: 5,
        pageEnd: 7,
        summary:
          "The first clear expression of nationalism came with the French Revolution in 1789. Political and constitutional changes transferred sovereignty from the monarchy to a body of French citizens.",
        coverTags: ["Sovereignty", "La Patrie", "Citizen"],
        sections: [
          {
            title: "A nation of citizens",
            paragraphs: [
              "The French Revolution in 1789 was the first clear expression of nationalism. Before this, France was a full-fledged territorial state under an absolute monarch. The political and constitutional changes led to the transfer of sovereignty from the monarchy to a body of French citizens.",
              "The revolution proclaimed that it was the people who would henceforth constitute the nation and shape its destiny. From the very beginning, the French revolutionaries introduced measures and practices that could create a sense of collective identity amongst the French people.",
              "The storming of the Bastille prison on 14 July 1789 became the great symbol of this awakening — ordinary people asserting that the state belonged to them, not to the king alone.",
            ],
            takeaway:
              "1789 shifted sovereignty from the king to the citizens — the birth of the modern nation.",
            figures: [
              {
                caption:
                  "The Storming of the Bastille, 14 July 1789 — the opening act of the French Revolution.",
                image_url: IMG.bastille,
                credit: "Anonymous painting, Wikimedia Commons",
              },
            ],
          },
          {
            title: "Symbols and measures of the new nation",
            paragraphs: [
              "The ideas of la patrie (the fatherland) and le citoyen (the citizen) emphasised the notion of a united community enjoying equal rights under a constitution. A new French flag, the tricolour, replaced the former royal standard.",
              "The Estates General was elected by the body of active citizens and renamed the National Assembly. A centralised administrative system was put in place, and a uniform system of weights and measures was adopted.",
              "Internal customs duties and dues were abolished and a uniform system of weights and measures was adopted. Regional dialects were discouraged and French, as it was spoken and written in Paris, became the common language of the nation.",
            ],
            takeaway:
              "Tricolour, National Assembly, common laws and uniform measures built a shared French identity.",
          },
          {
            title: "The idea travels beyond France",
            paragraphs: [
              "When the news of the events in France reached the different cities of Europe, students and other members of educated middle classes began setting up Jacobin clubs. Their activities and campaigns prepared the way for the French armies which moved into Holland, Belgium, Switzerland and much of Italy in the 1790s.",
              "With the outbreak of the revolutionary wars, the French armies began to carry the idea of nationalism abroad. Napoleon, though he destroyed democracy in France, incorporated revolutionary principles in the administration through the Civil Code of 1804 — the Napoleonic Code.",
            ],
            takeaway:
              "French armies and the Napoleonic Code exported the idea of the nation across Europe.",
          },
        ],
      },
      {
        id: "CH_I_T2",
        number: "2",
        title: "The Making of Nationalism in Europe",
        pageStart: 8,
        pageEnd: 13,
        subtopics: [
          {
            id: "CH_I_T2_S1",
            number: "2.1",
            title: "Aristocracy and the New Middle Class",
            pageStart: 8,
            pageEnd: 9,
            summary:
              "Socially and politically, a landed aristocracy was the dominant class on the continent, but a new middle class emerged with industrialisation.",
            sections: [
              {
                title: "The dominant aristocracy",
                paragraphs: [
                  "Socially and politically, a landed aristocracy was the dominant class on the continent. The members of this class were united by a common way of life that cut across regional divisions. They owned estates in the countryside and town-houses.",
                  "They spoke French for purposes of diplomacy and in high society. Their families were often connected by ties of marriage. This powerful aristocracy was, however, numerically a small group.",
                ],
                takeaway:
                  "A small landed aristocracy dominated Europe socially and politically before industrialisation.",
              },
              {
                title: "Rise of the middle class",
                paragraphs: [
                  "The majority of the population was made up of the peasantry. In Western Europe the growth of industrial production and trade meant the growth of towns and the emergence of commercial classes whose existence was based on production for the market.",
                  "Industrialisation began in England in the second half of the eighteenth century, but in France and parts of the German states it occurred only during the nineteenth century. In its wake, new social groups came into being: a working-class population, and middle classes made up of industrialists, businessmen and professionals.",
                ],
                takeaway:
                  "Industrialisation created a new educated middle class where ideas of national unity took root.",
              },
            ],
          },
          {
            id: "CH_I_T2_S2",
            number: "2.2",
            title: "What did Liberal Nationalism Stand for?",
            pageStart: 9,
            pageEnd: 11,
            summary:
              "Ideas of national unity in early-nineteenth-century Europe were closely allied to the ideology of liberalism.",
            sections: [
              {
                title: "Liberty and equality",
                paragraphs: [
                  "The term 'liberalism' derives from the Latin root liber, meaning free. For the new middle classes, liberalism stood for freedom for the individual and equality of all before the law. Politically, it emphasised the concept of government by consent.",
                  "Since the French Revolution, liberalism had stood for the end of autocracy and clerical privileges, a constitution and representative government through parliament. Nineteenth-century liberals also stressed the inviolability of private property.",
                ],
                takeaway:
                  "Liberalism = freedom of the individual, equality before law, and government by consent.",
              },
              {
                title: "A unified economic zone",
                paragraphs: [
                  "In the economic sphere, liberalism stood for the freedom of markets and the abolition of state-imposed restrictions on the movement of goods and capital. In 1834, a customs union or zollverein was formed at the initiative of Prussia and joined by most of the German states.",
                  "The union abolished tariff barriers and reduced the number of currencies from over thirty to two. The creation of a network of railways further stimulated mobility, harnessing economic interests to national unification.",
                  "A wave of economic nationalism strengthened the wider nationalist sentiments growing at the time. The list of demands drawn up by nationalists thus came to include a unified economic territory allowing the unhindered movement of goods, people and capital.",
                ],
                takeaway:
                  "The zollverein and railways bound German states into one economic nation.",
                figures: [
                  {
                    caption:
                      "The German Confederation, 1815 — dozens of states later knit together by the zollverein customs union.",
                    image_url: IMG.germanConfederation,
                    credit: "Map, Wikimedia Commons",
                  },
                ],
              },
            ],
          },
          {
            id: "CH_I_T2_S3",
            number: "2.3",
            title: "A New Conservatism after 1815",
            pageStart: 11,
            pageEnd: 12,
            summary:
              "Following the defeat of Napoleon in 1815, European governments were driven by a spirit of conservatism.",
            sections: [
              {
                title: "The Congress of Vienna",
                paragraphs: [
                  "In 1815, representatives of the European powers — Britain, Russia, Prussia and Austria — who had collectively defeated Napoleon, met at Vienna to draw up a settlement for Europe. The Congress was hosted by the Austrian Chancellor Duke Metternich.",
                  "The delegates drew up the Treaty of Vienna of 1815 with the object of undoing most of the changes that had come about in Europe during the Napoleonic wars. The Bourbon dynasty, which had been deposed during the Revolution, was restored to power.",
                  "Conservatives believed that established, traditional institutions of state and society — like the monarchy, the Church, social hierarchies, property and the family — should be preserved. They did not want to return to the society of pre-revolutionary days, but realised that modernisation could strengthen traditional institutions like the monarchy.",
                ],
                takeaway:
                  "The 1815 Congress of Vienna tried to restore old monarchies and undo revolutionary change.",
                figures: [
                  {
                    caption:
                      "Europe after the Congress of Vienna, 1815 — borders redrawn to restore conservative order.",
                    image_url: IMG.vienna1815,
                    credit: "Map, Wikimedia Commons",
                  },
                ],
              },
            ],
          },
          {
            id: "CH_I_T2_S4",
            number: "2.4",
            title: "The Revolutionaries",
            pageStart: 12,
            pageEnd: 13,
            summary:
              "During the years following 1815, the fear of repression drove many liberal-nationalists underground into secret societies.",
            sections: [
              {
                title: "Secret societies and Mazzini",
                paragraphs: [
                  "To be revolutionary at this time meant a commitment to oppose monarchical forms that had been established after the Vienna Congress, and to fight for liberty and freedom. Most of these revolutionaries also saw the creation of nation-states as a necessary part of this struggle for freedom.",
                  "One such individual was the Italian revolutionary Giuseppe Mazzini. Born in Genoa in 1807, he became a member of the secret society of the Carbonari. He founded two more underground societies, Young Italy in Marseilles, and Young Europe in Berne.",
                  "Mazzini believed that God had intended nations to be the natural units of mankind. Italy could not continue to be a patchwork of small states and kingdoms; it had to be forged into a single unified republic. Following his model, secret societies were set up in Germany, France, Switzerland and Poland.",
                ],
                takeaway:
                  "Mazzini's secret societies spread the idea that nations were the natural unit of humanity.",
                figures: [
                  {
                    caption:
                      "Giuseppe Mazzini (1807–1872), founder of Young Italy and Young Europe.",
                    image_url: IMG.mazzini,
                    credit: "Portrait, Wikimedia Commons",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "CH_I_T3",
        number: "3",
        title: "The Age of Revolutions: 1830–1848",
        pageStart: 14,
        pageEnd: 17,
        summary:
          "As conservative regimes tried to consolidate their power, liberalism and nationalism came to be increasingly associated with revolution in many regions of Europe.",
        coverTags: ["July Revolution", "Greek War of Independence"],
        sections: [
          {
            title: "The July Revolution",
            paragraphs: [
              "The first upheaval took place in France in July 1830. The Bourbon kings who had been restored to power during the conservative reaction after 1815, were now overthrown by liberal revolutionaries who installed a constitutional monarchy with Louis Philippe at its head.",
              "Metternich once remarked, 'when France sneezes, the rest of Europe catches cold'. The July Revolution sparked an uprising in Brussels which led to Belgium breaking away from the United Kingdom of the Netherlands.",
              "The famous painting by Eugène Delacroix, Liberty Leading the People, captures the spirit of 1830 — Liberty personified as a woman holding aloft the tricolour, leading citizens over the barricades.",
            ],
            takeaway:
              "The 1830 July Revolution in France triggered nationalist uprisings across Europe.",
            figures: [
              {
                caption:
                  "'Liberty Leading the People' by Eugène Delacroix, commemorating the July Revolution of 1830.",
                image_url: IMG.liberty,
                credit: "Musée du Louvre, Wikimedia Commons",
              },
            ],
          },
          {
            title: "The Greek War of Independence",
            paragraphs: [
              "An event that mobilised nationalist feelings among the educated elite across Europe was the Greek war of independence. Greece had been part of the Ottoman Empire since the fifteenth century. The struggle for independence amongst the Greeks began in 1821.",
              "Nationalists in Greece got support from other Greeks living in exile and also from many West Europeans who had sympathies for ancient Greek culture. The Treaty of Constantinople of 1832 recognised Greece as an independent nation.",
            ],
            takeaway:
              "Greek independence (1832) won wide European sympathy and inspired nationalism.",
          },
        ],
      },
      {
        id: "CH_I_T4",
        number: "4",
        title: "The Making of Germany and Italy",
        pageStart: 18,
        pageEnd: 22,
        subtopics: [
          {
            id: "CH_I_T4_S1",
            number: "4.1",
            title: "Germany – Can the Army be the Architect of a Nation?",
            pageStart: 18,
            pageEnd: 19,
            summary:
              "After 1848, nationalism in Europe moved away from its association with democracy and revolution. Prussia took on the leadership of German unification.",
            sections: [
              {
                title: "Bismarck and Prussian leadership",
                paragraphs: [
                  "Nationalist feelings were widespread among middle-class Germans, who in 1848 tried to unite the different regions of the German confederation into a nation-state governed by an elected parliament. This liberal initiative to nation-building was, however, repressed by the combined forces of the monarchy and the military.",
                  "From then on, Prussia took on the leadership of the movement for national unification. Its chief minister, Otto von Bismarck, was the architect of this process carried out with the help of the Prussian army and bureaucracy.",
                  "Three wars over seven years — with Austria, Denmark and France — ended in Prussian victory and completed the process of unification. In January 1871, the Prussian king, William I, was proclaimed German Emperor in a ceremony held at Versailles.",
                ],
                takeaway:
                  "Bismarck united Germany through 'blood and iron' — the army, not liberals, forged the nation.",
                figures: [
                  {
                    caption:
                      "Otto von Bismarck, the Prussian chief minister who engineered German unification.",
                    image_url: IMG.bismarck,
                    credit: "Photograph, 1885, Wikimedia Commons",
                  },
                  {
                    caption: "The German Empire proclaimed in 1871.",
                    image_url: IMG.germanEmpire,
                    credit: "Map, Wikimedia Commons",
                  },
                ],
              },
            ],
          },
          {
            id: "CH_I_T4_S2",
            number: "4.2",
            title: "Italy Unified",
            pageStart: 20,
            pageEnd: 22,
            summary:
              "Like Germany, Italy too had a long history of political fragmentation. Italians were scattered over several dynastic states.",
            sections: [
              {
                title: "Cavour, Garibaldi and unification",
                paragraphs: [
                  "During the 1830s, Giuseppe Mazzini had sought to put together a coherent programme for a unitary Italian Republic. The failure of revolutionary uprisings both in 1831 and 1848 meant that the mantle now fell on Sardinia-Piedmont under its ruler King Victor Emmanuel II.",
                  "Chief Minister Cavour led the movement to unify the regions of Italy. In 1860, Giuseppe Garibaldi and his armed volunteers, the Red Shirts, marched into South Italy and succeeded in winning the support of the local peasants. In 1861 Victor Emmanuel II was proclaimed king of united Italy.",
                  "It is significant that much of the Italian population, among whom rates of illiteracy were very high, remained blissfully unaware of liberal-nationalist ideology. The peasant masses who had supported Garibaldi in southern Italy had never even heard of Italy.",
                ],
                takeaway:
                  "Cavour's diplomacy and Garibaldi's Red Shirts unified Italy under Victor Emmanuel II in 1861.",
                figures: [
                  {
                    caption:
                      "Giuseppe Garibaldi, whose Red Shirts won southern Italy for the unification cause.",
                    image_url: IMG.garibaldi,
                    credit: "Photograph, 1866, Wikimedia Commons",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    chapterId: "CH_II",
    number: 2,
    roman: "II",
    title: "Nationalism in India",
    description:
      "The growth of the national movement and Gandhi's mass mobilisation against colonial rule.",
    topics: [
      {
        id: "CH_II_T1",
        number: "1",
        title: "The First World War, Khilafat and Non-Cooperation",
        pageStart: 28,
        pageEnd: 31,
        summary:
          "The war created a new economic and political situation. Gandhiji brought the Khilafat and Non-Cooperation movements together into a united mass struggle.",
        coverTags: ["Rowlatt Act", "Jallianwala Bagh", "Khilafat"],
        sections: [
          {
            title: "A new political situation",
            paragraphs: [
              "The First World War created a new economic and political situation. It led to a huge increase in defence expenditure which was financed by war loans and increasing taxes. Prices increased — doubling between 1913 and 1918 — leading to extreme hardship for the common people.",
              "In 1919 Gandhiji decided to launch a nationwide satyagraha against the proposed Rowlatt Act (1919). This Act gave the government enormous powers to repress political activities and allowed detention of political prisoners without trial for two years.",
            ],
            takeaway:
              "War-time hardship and the repressive Rowlatt Act set the stage for mass protest.",
          },
          {
            title: "Jallianwala Bagh and Non-Cooperation",
            paragraphs: [
              "On 13 April 1919 the infamous Jallianwala Bagh incident took place. A crowd gathered in an enclosed ground; General Dyer blocked the exit and opened fire, killing hundreds. Seeing violence spread, Gandhiji called off the movement.",
              "As news of Jallianwala Bagh spread, crowds took to the streets in many north Indian towns. There were strikes, clashes with the police and attacks on government buildings. The government responded with brutal repression, seeking to humiliate and terrorise people.",
              "The Khilafat issue and the demand for swaraj were brought together in the Non-Cooperation Movement adopted at the Congress session at Nagpur in December 1920.",
            ],
            takeaway:
              "Jallianwala Bagh outrage merged with the Khilafat cause into the Non-Cooperation Movement.",
            figures: [
              {
                caption:
                  "Jallianwala Bagh, Amritsar — site of the massacre of 13 April 1919.",
                image_url: IMG.jallianwala,
                credit: "Photograph, Wikimedia Commons",
              },
            ],
          },
        ],
      },
      {
        id: "CH_II_T2",
        number: "2",
        title: "Differing Strands within the Movement",
        pageStart: 32,
        pageEnd: 35,
        summary:
          "The Non-Cooperation Movement spread to towns and then the countryside, drawing in different social groups each with their own understanding of swaraj.",
        sections: [
          {
            title: "The movement in the towns",
            paragraphs: [
              "The movement started with middle-class participation in the cities. Thousands of students left government-controlled schools and colleges, headmasters and teachers resigned, and lawyers gave up their legal practices.",
              "The effects of non-cooperation on the economic front were more dramatic. Foreign goods were boycotted, liquor shops picketed, and foreign cloth burnt in huge bonfires. The import of foreign cloth halved between 1921 and 1922.",
              "Gandhiji's call was for a non-violent, mass movement that would draw all Indians — peasants, workers, students and the middle class — into a single struggle for swaraj, each interpreting it in their own way.",
            ],
            takeaway:
              "In towns, boycott of foreign goods and institutions hit British trade hard.",
            figures: [
              {
                caption:
                  "Mahatma Gandhi, who transformed the freedom struggle into a mass movement.",
                image_url: IMG.gandhi,
                credit: "Studio photograph, 1931, Wikimedia Commons",
              },
            ],
          },
          {
            title: "Rebellion in the countryside",
            paragraphs: [
              "From the cities, the Non-Cooperation Movement spread to the countryside. In Awadh, peasants led by Baba Ramchandra revolted against talukdars and landlords who demanded high rents and a variety of other cesses.",
              "The peasant movement demanded reduction of revenue, abolition of begar, and social boycott of oppressive landlords. In many places nai-dhobi bandhs were organised to deprive landlords of services.",
            ],
            takeaway:
              "Peasants and tribals joined with their own meanings of swaraj, sometimes beyond Congress control.",
          },
        ],
      },
      {
        id: "CH_II_T3",
        number: "3",
        title: "Towards Civil Disobedience",
        pageStart: 36,
        pageEnd: 40,
        subtopics: [
          {
            id: "CH_II_T3_S1",
            number: "3.1",
            title: "The Salt March and the Civil Disobedience Movement",
            pageStart: 36,
            pageEnd: 38,
            summary:
              "Gandhiji found in salt a powerful symbol that could unite the nation against the colonial state.",
            sections: [
              {
                title: "Salt as a symbol",
                paragraphs: [
                  "Mahatma Gandhi found in salt a powerful symbol that could unite the nation. On 31 January 1930, he sent a letter to Viceroy Irwin stating eleven demands, the most stirring of which was the demand to abolish the salt tax.",
                  "Salt was something consumed by the rich and the poor alike, and it was one of the most essential items of food. The tax on salt and the government monopoly over its production, Mahatma Gandhi declared, revealed the most oppressive face of British rule.",
                  "Mahatma Gandhi started his famous Salt March accompanied by 78 of his trusted volunteers. The march was over 240 miles, from Gandhiji's ashram in Sabarmati to the Gujarati coastal town of Dandi. On 6 April 1930 he reached Dandi and ceremonially violated the law, manufacturing salt by boiling sea water.",
                ],
                takeaway:
                  "The Dandi Salt March (1930) launched the Civil Disobedience Movement by breaking the salt law.",
                figures: [
                  {
                    caption:
                      "Gandhiji on the Salt March to Dandi, 1930 — breaking the salt law.",
                    image_url: IMG.saltMarch,
                    credit: "Photograph, Wikimedia Commons",
                  },
                ],
              },
            ],
          },
          {
            id: "CH_II_T3_S2",
            number: "3.2",
            title: "The Sense of Collective Belonging",
            pageStart: 39,
            pageEnd: 40,
            summary:
              "Nationalism spreads when people begin to believe that they are all part of the same nation, through united struggles and cultural symbols.",
            sections: [
              {
                title: "Images, songs and history",
                paragraphs: [
                  "The identity of the nation is most often symbolised in a figure or image. The image of Bharat Mata, first created by Bankim Chandra Chattopadhyay, and the song Vande Mataram helped people imagine the nation.",
                  "The famous painting of Bharat Mata by Abanindranath Tagore portrayed her as calm, composed, divine and spiritual. Devotion to this mother figure came to be seen as evidence of one's nationalism.",
                  "Indian folklore, folk songs and legends were revived to give a sense of pride in the past. A tricolour flag became a symbol of defiance, and a reinterpretation of history instilled a sense of collective belonging.",
                ],
                takeaway:
                  "Bharat Mata, folk revival, the flag and reinterpreted history forged a shared national identity.",
                figures: [
                  {
                    caption:
                      "'Bharat Mata' by Abanindranath Tagore — the nation imagined as a mother figure.",
                    image_url: IMG.bharatMata,
                    credit: "Painting, Wikimedia Commons",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    chapterId: "CH_III",
    number: 3,
    roman: "III",
    title: "The Making of a Global World",
    description: "Trade, migration and the ties that made the modern global economy.",
    topics: [
      {
        id: "CH_III_T1",
        number: "1",
        title: "The Pre-modern World",
        pageStart: 45,
        pageEnd: 49,
        summary:
          "Human societies have been linked for centuries through trade, migration, and the movement of goods, people and ideas along routes like the Silk Roads.",
        coverTags: ["Silk Routes", "Columbian Exchange"],
        sections: [
          {
            title: "Silk routes link the world",
            paragraphs: [
              "The silk routes are a good example of vibrant pre-modern trade and cultural links between distant parts of the world. The name 'silk routes' points to the importance of West-bound Chinese silk cargoes along this route.",
              "Historians have identified several silk routes, over land and by sea, knitting together vast regions of Asia, and linking Asia with Europe and northern Africa. Buddhism, Christianity and Islam spread along these routes, as did food and goods.",
              "Chinese pottery travelled the same route, as did textiles and spices from India and Southeast Asia. In return, precious metals — gold and silver — flowed from Europe to Asia. Trade and cultural exchange always went hand in hand.",
            ],
            takeaway:
              "Silk routes carried goods, faiths and ideas, tying the pre-modern world together.",
            figures: [
              {
                caption:
                  "The Silk Routes linking Asia with Europe and North Africa.",
                image_url: IMG.silkRoad,
                credit: "Map, Wikimedia Commons",
              },
            ],
          },
          {
            title: "Food and the Columbian exchange",
            paragraphs: [
              "Traders and travellers introduced new crops to the lands they travelled. Ready foodstuffs such as noodles and spaghetti travelled west and east. Many common foods such as potatoes, soya, groundnuts, maize, tomatoes and chillies came from the Americas after Columbus.",
              "Sometimes the new crops could make the difference between life and death. Europe's poor began to eat better and live longer with the introduction of the humble potato. Ireland's poorest peasants became so dependent on potatoes that when disease destroyed the crop in the mid-1840s, hundreds of thousands died of starvation.",
              "It was not only crops that travelled. Germs of diseases such as smallpox crossed the ocean too, devastating the Americas whose people had no immunity against them.",
            ],
            takeaway:
              "After 1492, American crops transformed diets across Europe, Asia and Africa.",
            figures: [
              {
                caption:
                  "Maize — one of the American crops that transformed diets worldwide after 1492.",
                image_url: IMG.vegCorn,
                credit: "Photograph, Wikimedia Commons",
              },
            ],
          },
        ],
      },
      {
        id: "CH_III_T2",
        number: "2",
        title: "The Nineteenth Century (1815–1914)",
        pageStart: 50,
        pageEnd: 55,
        summary:
          "In the nineteenth century, economic, political, social and technological factors interacted to transform societies and reshape external relations.",
        sections: [
          {
            title: "Flows of trade, labour and capital",
            paragraphs: [
              "Economists identify three types of movement or flows within international economic exchanges: the flow of trade (in goods such as cloth or wheat), the flow of labour (the migration of people in search of employment), and the movement of capital for short-term or long-term investments.",
              "The three flows were closely interwoven and affected peoples' lives more deeply now than ever before. A good example is the British trade in food grains and the resulting changes in agriculture and labour.",
            ],
            takeaway:
              "Trade in goods, migration of labour and flows of capital knit a nineteenth-century global economy.",
          },
        ],
      },
    ],
  },
  {
    chapterId: "CH_IV",
    number: 4,
    roman: "IV",
    title: "The Age of Industrialisation",
    description: "Proto-industry, factories and the world of the industrial worker.",
    topics: [
      {
        id: "CH_IV_T1",
        number: "1",
        title: "Before the Industrial Revolution",
        pageStart: 60,
        pageEnd: 64,
        summary:
          "Even before factories, there was large-scale industrial production for an international market — a phase historians call proto-industrialisation.",
        coverTags: ["Proto-industrialisation", "Guilds"],
        sections: [
              {
                title: "Proto-industrialisation",
                paragraphs: [
                  "Before factories dotted the landscape in England and Europe, there was large-scale industrial production for an international market. This was not based on factories. Many historians refer to this phase of industrialisation as proto-industrialisation.",
                  "In this system, merchants from the towns moved to the countryside, supplying money to peasants and artisans, persuading them to produce for an international market. Within villages, poor peasants and artisans began working for merchants.",
                  "A close relationship developed between the town and the countryside. Merchants were based in towns but the work was mostly done in the countryside. This proto-industrial system was part of a network of commercial exchanges controlled by merchants.",
                ],
                takeaway:
                  "Proto-industrialisation was factory-less mass production run by town merchants in the countryside.",
                figures: [
                  {
                    caption:
                      "Spinning and carding wool at home — cottage production before the factory age.",
                    image_url: IMG.spinningWool,
                    credit: "The Costume of Yorkshire (1814), Wikimedia Commons",
                  },
                ],
              },
        ],
      },
      {
        id: "CH_IV_T2",
        number: "2",
        title: "Hand Labour and Steam Power",
        pageStart: 65,
        pageEnd: 68,
        summary:
          "In Victorian Britain there was no shortage of human labour, so many industries preferred hand labour over expensive machines.",
        sections: [
              {
                title: "Why hand labour survived",
                paragraphs: [
                  "In Victorian Britain there was no shortage of human labour. Poor peasants and vagrants moved to the cities in large numbers in search of jobs. Where labour was plentiful, wages were low, so industrialists had no problem of labour shortage or high wage costs.",
                  "In many industries the demand for labour was seasonal. Producers usually preferred hand labour, employing workers for the season. A range of products could be produced only with hand labour, since machines produced uniform, standardised goods for a mass market.",
                  "In Victorian Britain the upper classes — the aristocrats and the bourgeoisie — preferred things produced by hand. Handmade products came to symbolise refinement and class. They were better finished, individually produced, and carefully designed.",
                ],
                takeaway:
                  "Cheap, plentiful labour and demand for varied goods kept hand labour alive alongside machines.",
                figures: [
                  {
                    caption:
                      "A knitting/weaving machine — mechanisation slowly reshaped textile work.",
                    image_url: IMG.powerLoom,
                    credit: "Museum exhibit, Wikimedia Commons",
                  },
                ],
              },
        ],
      },
    ],
  },
  {
    chapterId: "CH_V",
    number: 5,
    roman: "V",
    title: "Print Culture and the Modern World",
    description: "From hand printing to the print revolution and its social impact.",
    topics: [
      {
        id: "CH_V_T1",
        number: "1",
        title: "The First Printed Books",
        pageStart: 74,
        pageEnd: 78,
        summary:
          "The earliest kind of print technology was developed in China, Japan and Korea through hand printing from wooden blocks.",
        coverTags: ["Woodblock print", "Gutenberg"],
        sections: [
          {
            title: "Print in East Asia",
            paragraphs: [
              "The earliest kind of print technology was developed in China, Japan and Korea. This was a system of hand printing. From AD 594 onwards, books in China were printed by rubbing paper against the inked surface of woodblocks.",
              "As both sides of the thin, porous sheet could not be printed, the traditional Chinese 'accordion book' was folded and stitched at the side. Superbly skilled craftsmen could duplicate, with remarkable accuracy, the beauty of calligraphy.",
              "The imperial state in China was, for a long time, the major producer of printed material. China possessed a huge bureaucracy which recruited its personnel through civil service examinations. Textbooks for these exams were printed in vast numbers.",
            ],
            takeaway:
              "Print began in East Asia with woodblock hand printing centuries before Europe.",
            figures: [
              {
                caption:
                  "The Diamond Sutra (868 AD) — one of the earliest dated woodblock-printed books.",
                image_url: IMG.woodblock,
                credit: "Wikimedia Commons",
              },
            ],
          },
          {
            title: "Gutenberg and the printing press",
            paragraphs: [
              "The first known printing press was developed by Johann Gutenberg in the 1430s. Gutenberg developed metal types for the letters of the alphabet and a system to move them around to compose the text. The first book he printed was the Bible.",
              "About 180 copies were printed, and it took three years to produce them. By this standard the production was fast. The new technology did not entirely displace the existing art of producing books by hand.",
              "In fact, printed books at first closely resembled the written manuscripts in appearance and layout. Borders were illuminated by hand and space was left blank for decoration, so that each purchaser could choose the design and decide on the painting school that would do the illustrations.",
            ],
            takeaway:
              "Gutenberg's movable-type press (1430s) launched the print revolution in Europe.",
            figures: [
              {
                caption:
                  "A page from the Gutenberg Bible — the first book printed with movable metal type.",
                image_url: IMG.gutenbergBible,
                credit: "New York Public Library, Wikimedia Commons",
              },
            ],
          },
        ],
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Helpers.                                                           */
/* ------------------------------------------------------------------ */

const WORDS_PER_MINUTE = 200;

function pageLabel(start: number | null, end: number | null): string {
  if (start == null) return "";
  if (end == null || end === start) return `pp. ${start}`;
  return `pp. ${start}–${end}`;
}

function readingMinutes(text: string): number {
  const words = (text.match(/\w+/g) ?? []).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** Leaf reading units of a topic: subtopics if present, else the topic itself. */
function unitsOfTopic(topic: TopicSeed): UnitSeed[] {
  if (topic.subtopics && topic.subtopics.length > 0) return topic.subtopics;
  return [
    {
      id: topic.id,
      number: topic.number,
      title: topic.title,
      pageStart: topic.pageStart,
      pageEnd: topic.pageEnd,
      summary: topic.summary ?? "",
      coverTags: topic.coverTags,
      sections: topic.sections ?? [],
    },
  ];
}

function chapterUnits(chapter: ChapterSeed): UnitSeed[] {
  return chapter.topics.flatMap(unitsOfTopic);
}

interface FlatUnit {
  unit: UnitSeed;
  chapter: ChapterSeed;
}

function flattenUnits(): FlatUnit[] {
  return CHAPTERS.flatMap((chapter) =>
    chapterUnits(chapter).map((unit) => ({ unit, chapter })),
  );
}

function findResolved(
  chapterId: string,
  topicId: string,
): { chapter: ChapterSeed; unit: UnitSeed } | null {
  const chapter = CHAPTERS.find((c) => c.chapterId === chapterId);
  if (!chapter) return null;

  for (const topic of chapter.topics) {
    if (topic.id === topicId) {
      // Section-level topic. If it has subtopics, read them all together.
      if (topic.subtopics && topic.subtopics.length > 0) {
        const merged: UnitSeed = {
          id: topic.id,
          number: topic.number,
          title: topic.title,
          pageStart: topic.pageStart,
          pageEnd: topic.pageEnd,
          summary:
            topic.summary ?? topic.subtopics[0]?.summary ?? "",
          coverTags: topic.coverTags,
          sections: topic.subtopics.flatMap((s) => s.sections),
        };
        return { chapter, unit: merged };
      }
      return { chapter, unit: unitsOfTopic(topic)[0] };
    }
    const sub = topic.subtopics?.find((s) => s.id === topicId);
    if (sub) return { chapter, unit: sub };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Response builders (match coursesTypes).                            */
/* ------------------------------------------------------------------ */

function buildTopics(chapter: ChapterSeed): CourseTopic[] {
  return chapter.topics.map((topic) => {
    const hasSubs = Boolean(topic.subtopics && topic.subtopics.length > 0);
    const subtopics: CourseTopic[] | undefined = hasSubs
      ? topic.subtopics!.map((sub) => ({
          topic_id: sub.id,
          topic_type: "subsection" as const,
          section_id: topic.id,
          subsection_id: sub.id,
          number: sub.number,
          title: sub.title,
          page_start: sub.pageStart,
          page_end: sub.pageEnd,
          page_label: pageLabel(sub.pageStart, sub.pageEnd),
          completed: false,
        }))
      : undefined;

    return {
      topic_id: topic.id,
      topic_type: "section",
      section_id: topic.id,
      subsection_id: null,
      number: topic.number,
      title: topic.title,
      label: `Topic ${topic.number}`,
      page_start: topic.pageStart,
      page_end: topic.pageEnd,
      page_label: pageLabel(topic.pageStart, topic.pageEnd),
      completed: false,
      subtopics_count: subtopics?.length ?? 0,
      subtopics,
    };
  });
}

function buildChapter(chapter: ChapterSeed): CourseChapter {
  const topics = buildTopics(chapter);
  const units = chapterUnits(chapter);
  const pages = chapterUnits(chapter).reduce(
    (acc, u) => ({
      start: Math.min(acc.start, u.pageStart),
      end: Math.max(acc.end, u.pageEnd),
    }),
    { start: Infinity, end: -Infinity },
  );
  return {
    chapter_id: chapter.chapterId,
    number: chapter.number,
    roman: chapter.roman,
    title: chapter.title,
    subtitle: `Ch. ${chapter.number} — ${chapter.title}`,
    description: chapter.description,
    printed_start: Number.isFinite(pages.start) ? pages.start : null,
    printed_end: Number.isFinite(pages.end) ? pages.end : null,
    page_label: pageLabel(
      Number.isFinite(pages.start) ? pages.start : null,
      Number.isFinite(pages.end) ? pages.end : null,
    ),
    topics_completed: 0,
    topics_total: chapter.topics.length,
    reading_units_completed: 0,
    reading_units_total: units.length,
    progress_percent: 0,
    topics,
  };
}

export function mockCoursesList(): CoursesListResponse {
  const chaptersTotal = CHAPTERS.length;
  const topicsTotal = CHAPTERS.reduce((n, c) => n + c.topics.length, 0);

  const firstChapter = CHAPTERS[0];
  const firstUnit = chapterUnits(firstChapter)[0];

  return {
    stats: {
      subjects_count: 1,
      chapters_read: 0,
      chapters_total: chaptersTotal,
      continue: {
        label: `${SUBJECT} Ch.${firstChapter.number}`,
        book_id: MOCK_BOOK_ID,
        chapter_id: firstChapter.chapterId,
        topic_id: firstUnit.id,
        title: firstUnit.title,
        page_label: pageLabel(firstUnit.pageStart, firstUnit.pageEnd),
        resume_url: `/learn?book=${MOCK_BOOK_ID}&chapter=${firstChapter.chapterId}&topic=${firstUnit.id}`,
      },
    },
    how_it_works: [
      { step: 1, title: "Pick a subject", description: "Choose Polity, History, or another track below." },
      { step: 2, title: "Read the chapter", description: "Step-by-step NCERT reading with key takeaways." },
      { step: 3, title: "Practice & mark done", description: "Attempt PYQs, then mark the chapter complete." },
    ],
    reading_tips: [
      "One chapter at a time — finish reading before jumping to PYQs.",
      "Use takeaway boxes at the end of each section for revision.",
      "Mark complete only after you can explain the topic in 5 lines.",
    ],
    subjects: [
      {
        book_id: MOCK_BOOK_ID,
        subject: SUBJECT,
        title: BOOK_TITLE,
        class_level: CLASS_LEVEL,
        subtitle: `${BOOK_TITLE} · Class ${CLASS_LEVEL}`,
        chapters_completed: 0,
        chapters_total: chaptersTotal,
        topics_total: topicsTotal,
        loaded: true,
        validation_passed: true,
      },
    ],
  };
}

export function mockCourseDetail(bookId: string): CourseDetailResponse {
  if (bookId !== MOCK_BOOK_ID) {
    throw new ApiError(`Mock course not found: ${bookId}`, 404);
  }
  const chapters = CHAPTERS.map(buildChapter);
  const topicsTotal = CHAPTERS.reduce((n, c) => n + c.topics.length, 0);
  const unitsTotal = CHAPTERS.reduce((n, c) => n + chapterUnits(c).length, 0);

  return {
    book_id: MOCK_BOOK_ID,
    subject: SUBJECT,
    title: BOOK_TITLE,
    class_level: CLASS_LEVEL,
    breadcrumb: ["Courses", SUBJECT],
    progress: {
      topics_read: 0,
      topics_total: topicsTotal,
      reading_units_read: 0,
      reading_units_total: unitsTotal,
    },
    chapters,
  };
}

/* ------------------------------------------------------------------ */
/* Smart highlights — key terms the exam keeps testing.               */
/* ------------------------------------------------------------------ */

interface GlossaryEntry {
  note: string;
  kind: HighlightKind;
}

const GLOSSARY: Record<string, GlossaryEntry> = {
  "la patrie": { note: "'The fatherland' — the idea of a united homeland of equal citizens.", kind: "term" },
  "le citoyen": { note: "'The citizen' — a member of the nation holding equal rights.", kind: "term" },
  "napoleonic code": { note: "Civil Code of 1804: uniform laws, equality before law, end of feudal dues.", kind: "fact" },
  "civil code": { note: "Napoleon's 1804 code that spread revolutionary legal principles across Europe.", kind: "fact" },
  tricolour: { note: "The revolutionary French flag that replaced the royal standard.", kind: "term" },
  "estates general": { note: "Assembly of the three estates; renamed the National Assembly in 1789.", kind: "term" },
  "national assembly": { note: "Elected body of active citizens — sovereignty now rested with the nation.", kind: "term" },
  zollverein: { note: "1834 customs union led by Prussia; abolished tariffs and unified the German economy.", kind: "fact" },
  liberalism: { note: "From Latin 'liber' (free): individual freedom + equality before the law.", kind: "term" },
  "otto von bismarck": { note: "Prussian chief minister; architect of German unification by 'blood and iron'.", kind: "person" },
  bismarck: { note: "Architect of German unification (1871) using the Prussian army and diplomacy.", kind: "person" },
  "giuseppe garibaldi": { note: "Led the Red Shirts; won southern Italy for unification in 1860.", kind: "person" },
  garibaldi: { note: "His volunteer 'Red Shirts' delivered southern Italy to the unification cause.", kind: "person" },
  "giuseppe mazzini": { note: "Founded Young Italy and Young Europe; ideologue of nationalism.", kind: "person" },
  mazzini: { note: "Believed nations were the natural units of mankind; inspired secret societies.", kind: "person" },
  "red shirts": { note: "Garibaldi's volunteer fighters in the Italian unification.", kind: "term" },
  cavour: { note: "Chief minister of Sardinia-Piedmont; led Italian unification through diplomacy.", kind: "person" },
  "congress of vienna": { note: "1815 settlement (hosted by Metternich) that restored conservative monarchies.", kind: "fact" },
  metternich: { note: "Austrian Chancellor who hosted the 1815 Congress of Vienna.", kind: "person" },
  carbonari: { note: "Secret revolutionary society Mazzini joined in his early career.", kind: "term" },
  "rowlatt act": { note: "1919 law allowing detention without trial; triggered Gandhi's satyagraha.", kind: "fact" },
  "jallianwala bagh": { note: "13 April 1919 massacre in Amritsar under General Dyer.", kind: "fact" },
  satyagraha: { note: "Gandhian method of non-violent resistance to injustice.", kind: "term" },
  swaraj: { note: "Self-rule / independence — the goal of the national movement.", kind: "term" },
  "non-cooperation movement": { note: "1920–22 mass movement: boycott of British schools, courts, goods.", kind: "fact" },
  "non-cooperation": { note: "Gandhi's 1920–22 programme of withdrawing cooperation from British rule.", kind: "fact" },
  khilafat: { note: "Movement to defend the Ottoman Caliph; merged with Non-Cooperation.", kind: "term" },
  "salt march": { note: "1930 Dandi march; salt law broken on 6 April, launching Civil Disobedience.", kind: "fact" },
  "salt tax": { note: "British monopoly on salt — the symbolic target of the 1930 Dandi March.", kind: "fact" },
  dandi: { note: "Coastal town where Gandhi broke the salt law on 6 April 1930.", kind: "fact" },
  "civil disobedience": { note: "1930 movement launched by breaking the salt law; deliberate law-breaking.", kind: "fact" },
  sabarmati: { note: "Gandhi's ashram — the starting point of the 240-mile Salt March.", kind: "term" },
  "bharat mata": { note: "The nation imagined as a mother figure (painting by Abanindranath Tagore).", kind: "term" },
  "vande mataram": { note: "Song by Bankim Chandra Chattopadhyay; a rallying cry of nationalism.", kind: "term" },
  "silk routes": { note: "Pre-modern trade routes linking Asia, Europe and North Africa.", kind: "term" },
  "silk road": { note: "Network of trade routes that carried goods, faiths and ideas.", kind: "term" },
  "columbian exchange": { note: "Post-1492 transfer of crops, people and germs across the Atlantic.", kind: "fact" },
  "proto-industrialisation": { note: "Large-scale production for market before factories existed.", kind: "term" },
  gutenberg: { note: "Developed the movable-type printing press in the 1430s.", kind: "person" },
  "movable type": { note: "Reusable metal letters — the core of Gutenberg's printing press.", kind: "term" },
  "diamond sutra": { note: "868 AD — the earliest dated woodblock-printed book.", kind: "fact" },
  woodblock: { note: "Hand-printing by rubbing paper on inked carved blocks (East Asia).", kind: "term" },
};

const YEAR_RE = /\b(?:1[0-9]{3})\b/;

function buildHighlights(text: string): TextHighlight[] {
  const lower = text.toLowerCase();
  const found: TextHighlight[] = [];
  const seen = new Set<string>();

  for (const [term, entry] of Object.entries(GLOSSARY)) {
    if (lower.includes(term) && !seen.has(term)) {
      seen.add(term);
      found.push({ term, note: entry.note, kind: entry.kind });
    }
  }
  if (YEAR_RE.test(text)) {
    found.push({
      term: "__year__",
      note: "Key date — commit this to memory; dates are common prelims MCQ hooks.",
      kind: "date",
    });
  }
  return found;
}

function buildFigures(unitId: string, stepIndex: number, seeds?: FigureSeed[]): ReadingFigure[] {
  if (!seeds || seeds.length === 0) return [];
  return seeds.map((f, i) => ({
    figure_id: `${unitId}_s${stepIndex}_fig${i + 1}`,
    caption: f.caption,
    image_url: f.image_url,
    credit: f.credit,
  }));
}

function firstFigureUrl(unit: UnitSeed): string | null {
  for (const section of unit.sections) {
    if (section.figures && section.figures.length > 0) {
      return section.figures[0].image_url;
    }
  }
  return null;
}

function buildSteps(unit: UnitSeed): ReadingStep[] {
  if (unit.sections.length === 0) {
    return [
      {
        step_index: 1,
        title: unit.title,
        section_id: unit.id,
        subsection_id: null,
        page_label: pageLabel(unit.pageStart, unit.pageEnd),
        estimated_minutes: 1,
        paragraphs: [],
        figures: [],
        takeaway: null,
      },
    ];
  }

  return unit.sections.map((section, i) => {
    const body = section.paragraphs.join("\n\n");
    return {
      step_index: i + 1,
      title: section.title,
      section_id: unit.id,
      subsection_id: unit.number.includes(".") ? unit.id : null,
      page_label: pageLabel(unit.pageStart, unit.pageEnd),
      estimated_minutes: readingMinutes(body),
      paragraphs: section.paragraphs.map((text, pIdx) => ({
        paragraph_id: `${unit.id}_p${i + 1}_${pIdx + 1}`,
        text,
        page: unit.pageStart,
        order: i * 100 + pIdx,
      })),
      figures: buildFigures(unit.id, i + 1, section.figures),
      highlights: buildHighlights(body),
      takeaway: section.takeaway,
    };
  });
}

export function mockTopicIntro(
  bookId: string,
  chapterId: string,
  topicId: string,
): TopicIntroResponse {
  const resolved = bookId === MOCK_BOOK_ID ? findResolved(chapterId, topicId) : null;
  if (!resolved) throw new ApiError("Mock topic not found", 404);
  const { chapter, unit } = resolved;

  const steps = buildSteps(unit);
  const bodyText = unit.sections
    .flatMap((s) => s.paragraphs)
    .slice(0, 3)
    .join(" ");

  const coverTags =
    unit.coverTags ?? [SUBJECT, chapter.title, "Key definitions", "Exam relevance"];

  return {
    book_id: MOCK_BOOK_ID,
    chapter_id: chapter.chapterId,
    topic_id: topicId,
    breadcrumb: [SUBJECT, `Ch. ${String(chapter.number).padStart(2, "0")}`, unit.title],
    module: {
      type: "NCERT Reading",
      source: "NCERT",
      chapter_label: `Ch. ${chapter.number} — ${chapter.title}`,
      page_label: pageLabel(unit.pageStart, unit.pageEnd),
      estimated_minutes: readingMinutes(bodyText || unit.summary),
    },
    step: { current: 1, total: Math.max(steps.length, 1) },
    title: unit.title,
    topic_number: unit.number,
    summary: unit.summary,
    cover_tags: coverTags.slice(0, 5),
    cover_image_url: firstFigureUrl(unit),
    instruction:
      "Tap Next to read section by section. Takeaways appear at the end of each section.",
    steps_preview: steps.slice(0, 5),
  };
}

export function mockReadingSteps(
  bookId: string,
  chapterId: string,
  topicId: string,
): ReadingStepsResponse {
  const resolved = bookId === MOCK_BOOK_ID ? findResolved(chapterId, topicId) : null;
  if (!resolved) throw new ApiError("Mock topic not found", 404);
  const { chapter, unit } = resolved;
  const steps = buildSteps(unit);

  return {
    book_id: MOCK_BOOK_ID,
    chapter_id: chapter.chapterId,
    topic_id: topicId,
    chapter_title: chapter.title,
    topic_title: unit.title,
    breadcrumb: [SUBJECT, `Ch. ${String(chapter.number).padStart(2, "0")}`, unit.title],
    total_steps: steps.length,
    steps,
  };
}

/* ------------------------------------------------------------------ */
/* Exam intelligence — authored for flagship topics, derived for rest. */
/* ------------------------------------------------------------------ */

const AUTHORED_INTEL: Record<string, ExamIntelligence> = {
  CH_I_T1: {
    key_points: [
      "1789 French Revolution = first clear expression of nationalism.",
      "Sovereignty shifted from the monarch to the body of citizens.",
      "Symbols built identity: tricolour, National Assembly, la patrie & le citoyen.",
      "Napoleonic Code (1804) exported revolutionary administrative ideas across Europe.",
    ],
    why_it_matters:
      "The French Revolution is the anchor topic of 'Rise of Nationalism in Europe' — BPSC repeatedly uses it for date/term-based prelims MCQs and as the conceptual base for mains answers on how nation-states emerged.",
    exam_focus: [
      "Cause–effect of 1789 on European nationalism",
      "Meaning of la patrie / le citoyen",
      "Napoleonic Code and its reforms",
    ],
    pyqs: [
      {
        question:
          "The concept of 'la patrie' and 'le citoyen' is associated with which revolution?",
        exam: "BPSC Prelims",
        type: "Fact-based MCQ",
        tip: "Link the French terms to the idea of a united community of equal citizens.",
      },
      {
        question:
          "Discuss how the French Revolution created the first sense of a modern nation.",
        exam: "BPSC Mains (GS-I)",
        type: "Analytical",
        tip: "Structure: sovereignty shift → symbols/measures → spread via Napoleon.",
      },
    ],
    remember: [
      { label: "1789 — French Revolution begins", hook: "'Seventeen-eighty-nine, nation for the first time.'" },
      { label: "1804 — Napoleonic Code (Civil Code)", hook: "Code = uniform laws, end of feudal dues." },
      { label: "Tricolour replaced the royal standard" },
    ],
    avoid: [
      "Don't confuse the Napoleonic Code (1804) with the Congress of Vienna (1815).",
      "Napoleon destroyed democracy in France even while spreading revolutionary administration — state both facts.",
    ],
  },
  CH_I_T4_S1: {
    key_points: [
      "After 1848, nationalism moved away from democracy toward state-led unification.",
      "Prussia led German unification; Otto von Bismarck was the architect.",
      "Policy of 'blood and iron' — army + bureaucracy, not liberals.",
      "Three wars (Denmark, Austria, France) → German Empire proclaimed Jan 1871 at Versailles.",
    ],
    why_it_matters:
      "German unification is a favourite BPSC prelims area for the 'who/when' facts (Bismarck, 1871, Versailles) and a common mains contrast with Italian unification.",
    exam_focus: ["Role of Bismarck", "'Blood and iron' policy", "1871 proclamation at Versailles"],
    pyqs: [
      {
        question: "Who is regarded as the architect of German unification?",
        exam: "BPSC Prelims",
        type: "Fact-based MCQ",
      },
      {
        question: "Compare the unification of Germany and Italy.",
        exam: "BPSC Mains (GS-I)",
        type: "Comparative",
        tip: "Axis: leadership, method, role of monarchy, and popular participation.",
      },
    ],
    remember: [
      { label: "1871 — German Empire proclaimed at Versailles", hook: "'71 — unity done." },
      { label: "Bismarck = 'blood and iron'", hook: "Iron Chancellor forged iron nation." },
    ],
    avoid: [
      "Don't credit liberals with unification — the 1848 liberal attempt failed; Prussia's monarchy+army succeeded.",
      "Versailles here = 1871 proclamation, not the 1919 Treaty of Versailles.",
    ],
  },
  CH_I_T4_S2: {
    key_points: [
      "Italy was fragmented into seven dynastic states before 1861.",
      "Mazzini (idea) → Cavour (diplomacy) → Garibaldi (military) → Victor Emmanuel II (crown).",
      "Sardinia-Piedmont led unification after 1848 failures.",
      "Victor Emmanuel II proclaimed king of united Italy in 1861.",
    ],
    why_it_matters:
      "The 'three men + a king' sequence is high-yield for prelims and structures the standard mains comparison with Germany.",
    exam_focus: ["Roles of Mazzini/Cavour/Garibaldi", "Sardinia-Piedmont", "1861 unification"],
    pyqs: [
      {
        question: "Arrange the roles of Mazzini, Cavour and Garibaldi in Italian unification.",
        exam: "BPSC Prelims",
        type: "Matching / sequence",
      },
    ],
    remember: [
      { label: "1861 — Victor Emmanuel II, King of Italy" },
      { label: "Garibaldi's volunteers = Red Shirts", hook: "Red Shirts took the South." },
    ],
    avoid: [
      "Don't swap the roles — Mazzini=ideology, Cavour=diplomacy, Garibaldi=armed campaign.",
    ],
  },
  CH_II_T1: {
    key_points: [
      "WWI created economic hardship (prices doubled 1913–18) and political discontent.",
      "Rowlatt Act (1919): detention without trial → nationwide satyagraha.",
      "Jallianwala Bagh massacre, 13 April 1919 (General Dyer).",
      "Khilafat + swaraj merged into Non-Cooperation Movement (Nagpur, Dec 1920).",
    ],
    why_it_matters:
      "The 1919–1922 sequence is one of the most heavily tested chains in BPSC — expect exact-date MCQs and mains questions on Gandhi's method of mass mobilisation.",
    exam_focus: ["Rowlatt Act", "Jallianwala Bagh date", "Khilafat–Non-Cooperation link"],
    pyqs: [
      {
        question: "The Jallianwala Bagh massacre took place in which year?",
        exam: "68th BPSC Prelims",
        type: "Fact-based MCQ",
      },
      {
        question:
          "Why did Gandhiji launch the Non-Cooperation Movement? Examine its programme.",
        exam: "BPSC Mains (GS-I)",
        type: "Analytical",
      },
    ],
    remember: [
      { label: "13 April 1919 — Jallianwala Bagh", hook: "Baisakhi day, 1919." },
      { label: "1919 — Rowlatt Act ('no dalil, no vakil, no appeal')" },
      { label: "Dec 1920 — Nagpur session adopts Non-Cooperation" },
    ],
    avoid: [
      "Rowlatt Act = 1919, not 1920.",
      "Gandhiji called OFF Non-Cooperation after Chauri Chaura (1922) — don't say it succeeded fully.",
    ],
  },
  CH_II_T3_S1: {
    key_points: [
      "Salt chosen as a unifying symbol cutting across class.",
      "11 demands to Viceroy Irwin (31 Jan 1930); salt tax the most stirring.",
      "Salt/Dandi March: 240 miles, Sabarmati → Dandi, with 78 volunteers.",
      "Law broken on 6 April 1930 → Civil Disobedience Movement.",
    ],
    why_it_matters:
      "Dandi is a guaranteed high-frequency topic — distances, dates and the symbolic logic of salt all recur in prelims, and it anchors mains answers on Gandhian technique.",
    exam_focus: ["Dandi dates & distance", "Why salt", "Civil Disobedience vs Non-Cooperation"],
    pyqs: [
      {
        question: "The Dandi March was associated with the violation of which law?",
        exam: "BPSC Prelims",
        type: "Fact-based MCQ",
      },
      {
        question: "How did the Salt March mobilise different sections of Indian society?",
        exam: "BPSC Mains (GS-I)",
        type: "Analytical",
      },
    ],
    remember: [
      { label: "6 April 1930 — salt law broken at Dandi" },
      { label: "240 miles, 78 volunteers, from Sabarmati" },
      { label: "Salt = consumed by rich & poor alike", hook: "One symbol, whole nation." },
    ],
    avoid: [
      "Civil Disobedience (1930) ≠ Non-Cooperation (1920–22) — different movements.",
      "The march started at Sabarmati, ended at Dandi — don't reverse.",
    ],
  },
  CH_III_T1: {
    key_points: [
      "Societies were linked long before modern times via trade & migration.",
      "Silk Routes carried goods, faiths (Buddhism, Christianity, Islam) and ideas.",
      "Columbian exchange (post-1492): potato, maize, chillies, tomato spread worldwide.",
      "Germs (e.g. smallpox) also travelled — devastating the Americas.",
    ],
    why_it_matters:
      "'Making of a Global World' rewards conceptual clarity — BPSC asks about the silk routes and the Columbian exchange as examples of pre-modern globalisation.",
    exam_focus: ["Silk routes as cultural highways", "Columbian exchange of crops", "Disease transfer"],
    pyqs: [
      {
        question: "Which crops reached the Old World after Columbus's voyages?",
        exam: "BPSC Prelims",
        type: "Fact-based MCQ",
      },
    ],
    remember: [
      { label: "Potato, maize, tomato, chilli = American origin", hook: "'PoMaToC' from the Americas." },
      { label: "Silk routes spread religion + goods together" },
    ],
    avoid: [
      "Chillies and potatoes are NOT native to India — they came via the Columbian exchange.",
    ],
  },
  CH_IV_T1: {
    key_points: [
      "Industrial production existed before factories — 'proto-industrialisation'.",
      "Town merchants supplied money; peasants/artisans produced in the countryside.",
      "Close town–country network controlled by merchants.",
      "Production was for an international market.",
    ],
    why_it_matters:
      "Proto-industrialisation is a favourite concept question — BPSC tests whether you understand factory-less mass production and the merchant–peasant link.",
    exam_focus: ["Definition of proto-industrialisation", "Role of merchants", "Town–country link"],
    pyqs: [
      {
        question: "'Proto-industrialisation' refers to which phase of production?",
        exam: "BPSC Prelims",
        type: "Concept MCQ",
      },
    ],
    remember: [
      { label: "Proto-industry = production without factories" },
      { label: "Merchants in towns, work in villages" },
    ],
    avoid: [
      "Proto-industrialisation is NOT factory production — that's the whole point.",
    ],
  },
  CH_V_T1: {
    key_points: [
      "Earliest print = hand printing from woodblocks in China/Japan/Korea (from AD 594).",
      "China's imperial bureaucracy drove early demand (exam textbooks).",
      "Gutenberg's movable-type press developed in the 1430s.",
      "First major book: the Gutenberg Bible (~180 copies, 3 years).",
    ],
    why_it_matters:
      "Print Culture is tested for the China-first fact and the Gutenberg milestone — both classic prelims traps if you assume Europe printed first.",
    exam_focus: ["East Asia origin of print", "Gutenberg & movable type", "Early book production"],
    pyqs: [
      {
        question: "The earliest known print technology developed in which region?",
        exam: "BPSC Prelims",
        type: "Fact-based MCQ",
        tip: "Answer: East Asia (China), not Europe.",
      },
    ],
    remember: [
      { label: "China printed first (woodblock, AD 594)", hook: "China before Gutenberg." },
      { label: "1430s — Gutenberg's press; first book = Bible" },
    ],
    avoid: [
      "Gutenberg did NOT invent printing — he invented the movable-type printing PRESS in Europe.",
    ],
  },
};

function deriveIntelligence(unit: UnitSeed, chapter: ChapterSeed): ExamIntelligence {
  const takeaways = unit.sections.map((s) => s.takeaway).filter(Boolean);
  return {
    key_points: takeaways.slice(0, 5),
    why_it_matters: `'${unit.title}' sits within ${chapter.title}, a recurring area in BPSC General Studies. Expect fact-based prelims MCQs from it, and use it as supporting material in mains answers on ${chapter.title.toLowerCase()}.`,
    exam_focus: takeaways.slice(0, 3).map((t) => t.replace(/\.$/, "")),
    pyqs: [
      {
        question: `Which of the following statements about ${unit.title} is correct?`,
        exam: "BPSC Prelims",
        type: "Fact-based MCQ",
        tip: "Focus on the key takeaways of each section.",
      },
      {
        question: `Explain the significance of ${unit.title}.`,
        exam: "BPSC Mains (GS-I)",
        type: "Analytical",
      },
    ],
    remember: takeaways.slice(0, 3).map((t) => ({ label: t })),
    avoid: [
      "Read the takeaway boxes carefully — most traps come from mixing up dates and names.",
    ],
  };
}

function getIntelligence(unit: UnitSeed, chapter: ChapterSeed): ExamIntelligence {
  return unit.intel ?? AUTHORED_INTEL[unit.id] ?? deriveIntelligence(unit, chapter);
}

export function mockTopicWorkspace(
  bookId: string,
  chapterId: string,
  topicId: string,
): TopicWorkspaceResponse {
  const resolved = bookId === MOCK_BOOK_ID ? findResolved(chapterId, topicId) : null;
  if (!resolved) throw new ApiError("Mock topic not found", 404);
  const { chapter, unit } = resolved;

  const sections = buildSteps(unit);
  const bodyText = unit.sections
    .flatMap((s) => s.paragraphs)
    .slice(0, 3)
    .join(" ");

  const flat = flattenUnits();
  const idx = flat.findIndex(
    (f) => f.chapter.chapterId === chapterId && f.unit.id === topicId,
  );
  const nextItem = idx >= 0 && idx + 1 < flat.length ? flat[idx + 1] : null;
  const completedCount = idx >= 0 ? idx + 1 : 0;

  return {
    book_id: MOCK_BOOK_ID,
    chapter_id: chapter.chapterId,
    topic_id: topicId,
    subject: SUBJECT,
    breadcrumb: [SUBJECT, `Ch. ${String(chapter.number).padStart(2, "0")}`, unit.title],
    title: unit.title,
    topic_number: unit.number,
    chapter_label: `Ch. ${chapter.number} — ${chapter.title}`,
    page_label: pageLabel(unit.pageStart, unit.pageEnd),
    estimated_minutes: readingMinutes(bodyText || unit.summary),
    cover_image_url: firstFigureUrl(unit),
    summary: unit.summary,
    cover_tags: (unit.coverTags ?? [SUBJECT, chapter.title]).slice(0, 5),
    sections,
    intelligence: getIntelligence(unit, chapter),
    has_next: nextItem !== null,
    next: nextItem
      ? {
          chapter_id: nextItem.chapter.chapterId,
          chapter_number: nextItem.chapter.number,
          chapter_title: nextItem.chapter.title,
          topic_id: nextItem.unit.id,
          title: nextItem.unit.title,
          page_label: pageLabel(nextItem.unit.pageStart, nextItem.unit.pageEnd),
          resume_url: `/learn?book=${MOCK_BOOK_ID}&chapter=${nextItem.chapter.chapterId}&topic=${nextItem.unit.id}`,
        }
      : null,
    progress: {
      topics_completed: completedCount,
      topics_total: flat.length,
      percent_complete: flat.length
        ? Math.round((completedCount / flat.length) * 100)
        : 0,
    },
  };
}

export function mockNextTopic(
  bookId: string,
  chapterId: string,
  topicId: string,
): NextTopicResponse {
  if (bookId !== MOCK_BOOK_ID) throw new ApiError("Mock topic not found", 404);
  const flat = flattenUnits();
  const idx = flat.findIndex(
    (f) => f.chapter.chapterId === chapterId && f.unit.id === topicId,
  );
  if (idx === -1) throw new ApiError("Mock topic not found", 404);

  const current = flat[idx];
  const nextItem = idx + 1 < flat.length ? flat[idx + 1] : null;
  const completedCount = idx + 1;

  return {
    book_id: MOCK_BOOK_ID,
    subject: SUBJECT,
    current: {
      chapter_id: current.chapter.chapterId,
      chapter_number: current.chapter.number,
      chapter_title: current.chapter.title,
      topic_id: topicId,
      title: current.unit.title,
      index: idx,
    },
    has_next: nextItem !== null,
    next: nextItem
      ? {
          chapter_id: nextItem.chapter.chapterId,
          chapter_number: nextItem.chapter.number,
          chapter_title: nextItem.chapter.title,
          topic_id: nextItem.unit.id,
          title: nextItem.unit.title,
          page_label: pageLabel(nextItem.unit.pageStart, nextItem.unit.pageEnd),
          resume_url: `/learn?book=${MOCK_BOOK_ID}&chapter=${nextItem.chapter.chapterId}&topic=${nextItem.unit.id}`,
        }
      : null,
    progress: {
      topics_completed: completedCount,
      topics_total: flat.length,
      topics_remaining: flat.length - completedCount,
      percent_complete: flat.length
        ? Math.round((completedCount / flat.length) * 100)
        : 0,
    },
  };
}
