import type {
  GrammarPoint,
  Language,
  Level,
  LevelContent,
  ReadingPassage,
  Verb,
  Vocab,
} from "@/lib/content/types";
import type { SrsCard } from "@/lib/srs/scheduler";
import type { PhraseScenario } from "@/lib/data/phrases";

export interface StudyUnit {
  /** Stable key, e.g. `es:N5:1` */
  id: string;
  index: number;
  level: Level;
  title: string;
  subtitle: string;
  scenario?: PhraseScenario;
  vocab: Vocab[];
  verbs: Verb[];
  grammar: GrammarPoint[];
  reading?: ReadingPassage;
  /** Card IDs for the core items in this unit (meaning + grammar + verb meaning). */
  coreCardIds: string[];
  startedCount: number;
  knownCount: number;
  completed: boolean;
}

const UNIT_TEMPLATES: Record<
  Level,
  { title: string; subtitle: string; scenario?: PhraseScenario }[]
> = {
  N5: [
    { title: "Greetings & Essentials", subtitle: "First words, politeness, and introductions", scenario: "essentials" },
    { title: "People & Everyday Things", subtitle: "Family, home, and daily objects" },
    { title: "Café, Food & Numbers", subtitle: "Ordering, bread, coffee, and meals", scenario: "dining" },
    { title: "Places & Getting Around", subtitle: "City, stations, directions, and travel", scenario: "transit" },
    { title: "Time & Daily Actions", subtitle: "Core verbs and present-tense habits", scenario: "shopping" },
    { title: "Foundations Capstone", subtitle: "Hotel basics, reading, and review", scenario: "hotel" },
  ],
  N4: [
    { title: "Work & Schedules", subtitle: "Office, routines, and time expressions" },
    { title: "Travel & Transit", subtitle: "Tickets, luggage, and directions", scenario: "transit" },
    { title: "Home, Health & Shopping", subtitle: "Everyday errands and well-being", scenario: "shopping" },
    { title: "Past & Experience", subtitle: "Talking about what happened", scenario: "hotel" },
    { title: "Connecting Ideas", subtitle: "Reasons, comparisons, and requests" },
    { title: "Elementary Capstone", subtitle: "Connected passages and listening" },
  ],
  N3: [
    { title: "Opinions & Culture", subtitle: "Expressing viewpoints and habits" },
    { title: "Society & Community", subtitle: "Education, media, and daily life" },
    { title: "Choices & Intentions", subtitle: "Wishes, decisions, and conditionals" },
    { title: "Cause, Contrast & Nuance", subtitle: "Linking clauses naturally" },
    { title: "Experiences & Storytelling", subtitle: "Describing events in detail" },
    { title: "Intermediate Capstone", subtitle: "Longer passages and synthesis" },
  ],
  N2: [
    { title: "Economy & Society", subtitle: "Policy, work, and public life" },
    { title: "Research & Analysis", subtitle: "Evidence, causes, and consequences" },
    { title: "Formal Perspectives", subtitle: "Concession, contrast, and stance" },
    { title: "Workplace Communication", subtitle: "Proposals, support, and clarity" },
    { title: "Media & Current Affairs", subtitle: "Reading news and commentary" },
    { title: "Upper-Int Capstone", subtitle: "Complex reading and mastery" },
  ],
  N1: [
    { title: "Abstract Frameworks", subtitle: "Nuance, paradigms, and precision" },
    { title: "Rhetoric & Persuasion", subtitle: "Formal discourse and coherence" },
    { title: "Critical Reasoning", subtitle: "Inference, paradox, and subtleties" },
    { title: "Literary & Historical Forms", subtitle: "Elevated prose and register" },
    { title: "Style & Distinction", subtitle: "Fine-grained lexical choices" },
    { title: "Mastery Capstone", subtitle: "Advanced comprehension" },
  ],
};

function sliceChunk<T>(arr: T[], idx: number, totalBuckets: number): T[] {
  if (arr.length === 0) return [];
  const start = Math.floor((idx * arr.length) / totalBuckets);
  const end = Math.floor(((idx + 1) * arr.length) / totalBuckets);
  return arr.slice(start, end);
}

/**
 * Partition one level's loaded corpus into 6 progressive StudyUnits so learners
 * always have bite-sized milestones rather than a flat 100–2,700 word wall.
 */
export function buildUnitsForLevel(
  content: LevelContent | undefined,
  language: Language,
  cards: Record<string, SrsCard>,
  completedUnits: Record<string, number>,
): StudyUnit[] {
  if (!content) return [];
  const level = content.level;
  const templates = UNIT_TEMPLATES[level];
  const count = templates.length;

  return templates
    .map((tpl, idx) => {
      const vocab = sliceChunk(content.vocab, idx, count);
      const verbs = sliceChunk(content.verbs, idx, count);
      const grammar = sliceChunk(content.grammar, idx, count);
      const reading =
        content.reading.length > 0 && idx === count - 1
          ? content.reading[0]
          : content.reading[idx];

      const coreCardIds = [
        ...vocab.map((v) => `${v.id}:meaning`),
        ...verbs.map((v) => `${v.id}:meaning`),
        ...grammar.map((g) => `${g.id}:meaning`),
      ];

      let startedCount = 0;
      let knownCount = 0;
      for (const cid of coreCardIds) {
        const c = cards[cid];
        if (!c || c.phase === "new") continue;
        startedCount++;
        if (c.phase === "review" || c.reps >= 2) knownCount++;
      }

      const id = `${language}:${level}:${idx + 1}`;
      const completed =
        Boolean(completedUnits[id]) ||
        (coreCardIds.length > 0 && knownCount >= Math.ceil(coreCardIds.length * 0.8));

      return {
        id,
        index: idx + 1,
        level,
        title: tpl.title,
        subtitle: tpl.subtitle,
        scenario: tpl.scenario,
        vocab,
        verbs,
        grammar,
        reading,
        coreCardIds,
        startedCount,
        knownCount,
        completed,
      };
    })
    .filter(
      (u) =>
        u.vocab.length > 0 || u.verbs.length > 0 || u.grammar.length > 0 || Boolean(u.reading),
    );
}

export interface LessonCandidate {
  kind: "vocab" | "verb" | "grammar";
  cardId: string;
  primary: string;
  reading?: string;
  meaning: string;
  detail?: string;
  example?: { text: string; reading?: string; meaning: string };
  choices: string[];
  accepts: string[];
  speak?: string;
  vocabRef?: Vocab;
  verbRef?: Verb;
  grammarRef?: GrammarPoint;
}

function pickDistractors(pool: string[], answer: string, seed: string, n = 3): string[] {
  const unique = [...new Set(pool.filter((x) => x && x !== answer))];
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const out: string[] = [];
  for (let i = 0; out.length < n && i < unique.length * 3; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    const item = unique[h % unique.length];
    if (item && !out.includes(item)) out.push(item);
  }
  return out;
}

function shuffleWithSeed<T>(arr: T[], seed: string): T[] {
  const out = [...arr];
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Pick the next bite-sized lesson batch (5–7 unstarted or newly started items)
 * from a unit, combining vocabulary, a verb, and a grammar point where present.
 */
export function buildLessonBatch(
  unit: StudyUnit,
  allInLevel: LevelContent,
  cards: Record<string, SrsCard>,
  language: Language,
  batchSize = 6,
): LessonCandidate[] {
  const isUnseen = (cardId: string) => {
    const c = cards[cardId];
    return !c || c.phase === "new";
  };

  const vocabPool = unit.vocab.filter((v) => isUnseen(`${v.id}:meaning`));
  const verbPool = unit.verbs.filter((v) => isUnseen(`${v.id}:meaning`));
  const grammarPool = unit.grammar.filter((g) => isUnseen(`${g.id}:meaning`));

  // Fall back to the unit's front items if the user is re-practicing a finished unit.
  const pickedVocab = (vocabPool.length ? vocabPool : unit.vocab).slice(0, 4);
  const pickedVerbs = (verbPool.length ? verbPool : unit.verbs).slice(0, 1);
  const pickedGrammar = (grammarPool.length ? grammarPool : unit.grammar).slice(0, 1);

  const vocabMeanings = allInLevel.vocab.map((v) => v.meaning);
  const verbMeanings = allInLevel.verbs.map((v) => v.meaning);
  const grammarMeanings = allInLevel.grammar.map((g) => g.meaning);

  const out: LessonCandidate[] = [];

  for (const v of pickedVocab) {
    const cardId = `${v.id}:meaning`;
    const distractors = pickDistractors(vocabMeanings, v.meaning, cardId, 3);
    out.push({
      kind: "vocab",
      cardId,
      primary: v.word,
      reading: v.reading,
      meaning: v.meaning,
      detail: [v.partOfSpeech, v.altMeanings?.length ? `also: ${v.altMeanings.slice(0, 2).join(", ")}` : ""]
        .filter(Boolean)
        .join(" · "),
      choices: shuffleWithSeed([v.meaning, ...distractors], cardId),
      accepts: language === "ja" ? [v.reading, v.word].filter(Boolean) : [v.word],
      speak: v.word,
      vocabRef: v,
    });
  }

  for (const v of pickedVerbs) {
    const cardId = `${v.id}:meaning`;
    const distractors = pickDistractors(verbMeanings, v.meaning, cardId, 3);
    const firstConj = Object.entries(v.conjugations)[0];
    out.push({
      kind: "verb",
      cardId,
      primary: v.dictionary,
      reading: v.reading,
      meaning: v.meaning,
      detail: firstConj ? `${v.group} · e.g. ${firstConj[1]}` : v.group,
      choices: shuffleWithSeed([v.meaning, ...distractors], cardId),
      accepts: language === "ja" ? [v.reading, v.dictionary].filter(Boolean) : [v.dictionary],
      speak: v.dictionary,
      verbRef: v,
    });
  }

  for (const g of pickedGrammar) {
    const cardId = `${g.id}:meaning`;
    const distractors = pickDistractors(grammarMeanings, g.meaning, cardId, 3);
    const ex = g.examples[0];
    out.push({
      kind: "grammar",
      cardId,
      primary: g.pattern,
      meaning: g.meaning,
      detail: g.formation,
      example: ex
        ? { text: ex.japanese, reading: ex.romaji, meaning: ex.english }
        : undefined,
      choices: shuffleWithSeed([g.meaning, ...distractors], cardId),
      accepts: [g.meaning],
      speak: ex?.japanese,
      grammarRef: g,
    });
  }

  // If short of batchSize and unit still has vocab, top up
  if (out.length < batchSize) {
    const already = new Set(pickedVocab.map((v) => v.id));
    const extra = (vocabPool.length ? vocabPool : unit.vocab)
      .filter((v) => !already.has(v.id))
      .slice(0, batchSize - out.length);
    for (const v of extra) {
      const cardId = `${v.id}:meaning`;
      const distractors = pickDistractors(vocabMeanings, v.meaning, cardId, 3);
      out.push({
        kind: "vocab",
        cardId,
        primary: v.word,
        reading: v.reading,
        meaning: v.meaning,
        detail: v.partOfSpeech,
        choices: shuffleWithSeed([v.meaning, ...distractors], cardId),
        accepts: language === "ja" ? [v.reading, v.word].filter(Boolean) : [v.word],
        speak: v.word,
        vocabRef: v,
      });
    }
  }

  return out.slice(0, batchSize);
}
