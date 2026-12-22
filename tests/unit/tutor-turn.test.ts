import { describe, expect, it } from "vitest";
import {
  findFinishedLines,
  findUnspokenCardLine,
  isAlreadySpoken,
  pickTaskText,
  mergeSameSpeedLines,
  settleTurn,
  takeCompleteLines,
  toAnswerCorrections,
  tutorTurnOutputSchema,
  type TutorTurnOutput,
} from "@/lib/tutor/tutor-turn";

const PRAISE = {
  text: "Wah, hampir pas!",
  language: "indonesian",
  isSlow: false,
} as const;
const EXAMPLE = {
  text: "Kula sampun sarapan sekul pecel.",
  language: "regional",
  isSlow: true,
} as const;
const MISTAKE = {
  word: "sega",
  correction: "sekul",
  explanation: "Krama dari sega adalah sekul.",
  type: "politeness",
} as const;

const OUTPUT: TutorTurnOutput = {
  review: "Sega adalah ngoko, simbah butuh krama.",
  verdict: "needs-fix",
  lines: [PRAISE, EXAMPLE],
  mistakes: [MISTAKE],
  correctSentence: EXAMPLE.text,
  focusWords: ["sekul"],
  task: null,
  flourish: "none",
};

describe("tutorTurnOutputSchema", () => {
  it("accepts a complete turn", () => {
    expect(tutorTurnOutputSchema.safeParse(OUTPUT).success).toBe(true);
  });

  it("rejects a turn without anything to say", () => {
    expect(
      tutorTurnOutputSchema.safeParse({ ...OUTPUT, lines: [] }).success,
    ).toBe(false);
  });

  it("rejects an unknown verdict", () => {
    expect(
      tutorTurnOutputSchema.safeParse({ ...OUTPUT, verdict: "great" }).success,
    ).toBe(false);
  });
});

describe("findFinishedLines", () => {
  it("holds back the last line while the model may still be writing it", () => {
    expect(findFinishedLines({ lines: [PRAISE, { text: "Kula" }] }, 0)).toEqual(
      [PRAISE],
    );
  });

  it("returns only lines that were not sent before", () => {
    expect(
      findFinishedLines({ lines: [PRAISE, EXAMPLE, { text: "Ma" }] }, 1),
    ).toEqual([EXAMPLE]);
  });

  it("skips a finished line that is not valid yet", () => {
    expect(
      findFinishedLines({ lines: [{ text: "Wah" }, { text: "Kula" }] }, 0),
    ).toEqual([]);
  });

  it("returns nothing before any line arrives", () => {
    expect(findFinishedLines({}, 0)).toEqual([]);
  });
});

describe("toAnswerCorrections", () => {
  it("turns the mistakes into one Catatan Koreksi for the learner's answer", () => {
    expect(
      toAnswerCorrections(OUTPUT, "Kula sampun sarapan sega pecel."),
    ).toEqual([
      {
        learnerSentence: "Kula sampun sarapan sega pecel.",
        mistakes: [MISTAKE],
        correctedSentence: EXAMPLE.text,
      },
    ]);
  });

  it("returns no Catatan Koreksi when there were no mistakes", () => {
    expect(
      toAnswerCorrections(
        { ...OUTPUT, mistakes: [], correctSentence: null },
        "Kula sampun sarapan.",
      ),
    ).toEqual([]);
  });
});

describe("settleTurn", () => {
  it("keeps a turn that follows the rules", () => {
    expect(settleTurn(OUTPUT, "Kula sampun sarapan sega pecel.")).toEqual(
      OUTPUT,
    );
  });

  it("treats an answer of three or more words as not too short", () => {
    expect(
      settleTurn(
        { ...OUTPUT, verdict: "too-short", mistakes: [] },
        "Kula sampun sarapan",
      ).verdict,
    ).toBe("correct");
  });

  it("keeps too-short for a one-word answer", () => {
    expect(
      settleTurn({ ...OUTPUT, verdict: "too-short", mistakes: [] }, "Inggih")
        .verdict,
    ).toBe("too-short");
  });

  it("takes the slow regional line as the Contoh Benar when the model forgot it", () => {
    expect(
      settleTurn({ ...OUTPUT, correctSentence: null }, "Aku wis sarapan.")
        .correctSentence,
    ).toBe(EXAMPLE.text);
  });

  it("leaves the Contoh Benar empty when no line can stand in for it", () => {
    expect(
      settleTurn(
        { ...OUTPUT, correctSentence: null, lines: [PRAISE] },
        "Aku wis sarapan.",
      ).correctSentence,
    ).toBeNull();
  });
});

describe("takeCompleteLines", () => {
  it("keeps a half-received line for the next chunk", () => {
    expect(takeCompleteLines('{"a":1}\n{"b":')).toEqual({
      lines: ['{"a":1}'],
      rest: '{"b":',
    });
  });

  it("skips empty lines", () => {
    expect(takeCompleteLines('{"a":1}\n\n{"b":2}\n')).toEqual({
      lines: ['{"a":1}', '{"b":2}'],
      rest: "",
    });
  });
});

describe("mergeSameSpeedLines", () => {
  const RULE = {
    text: "Ke simbah kita pakai krama, ya.",
    language: "indonesian",
    isSlow: false,
  } as const;

  it("joins neighbouring lines of the same speed into one spoken line", () => {
    expect(mergeSameSpeedLines([PRAISE, RULE, EXAMPLE])).toEqual([
      {
        text: "Wah, hampir pas! Ke simbah kita pakai krama, ya.",
        language: "indonesian",
        isSlow: false,
      },
      EXAMPLE,
    ]);
  });

  it("keeps a slow line apart so it is still read slowly", () => {
    expect(mergeSameSpeedLines([PRAISE, EXAMPLE, RULE])).toEqual([
      PRAISE,
      EXAMPLE,
      RULE,
    ]);
  });
});

describe("isAlreadySpoken", () => {
  it("finds a card sentence that Nusa already said, ignoring case and punctuation", () => {
    expect(
      isAlreadySpoken([PRAISE, EXAMPLE], "kula sampun sarapan sekul pecel"),
    ).toBe(true);
  });

  it("finds a card sentence said inside a longer line", () => {
    const line = {
      ...PRAISE,
      text: "Coba jawab, ya: Sampeyan sarapan jam pinten?",
    };
    expect(isAlreadySpoken([line], "Sampeyan sarapan jam pinten?")).toBe(true);
  });

  it("reports a card sentence that Nusa only wrote on screen", () => {
    expect(isAlreadySpoken([PRAISE], EXAMPLE.text)).toBe(false);
  });
});

describe("pickTaskText", () => {
  const QUESTION = {
    text: "Sampeyan sarapan jam pinten?",
    language: "regional",
    isSlow: false,
  } as const;

  it("shows the regional question Nusa just asked, so the card matches what was heard", () => {
    expect(
      pickTaskText({
        ...OUTPUT,
        lines: [PRAISE, QUESTION],
        task: "Ceritakan jam sarapanmu.",
      }),
    ).toBe(QUESTION.text);
  });

  it("falls back to the task field when Nusa asked nothing in the regional language", () => {
    expect(
      pickTaskText({
        ...OUTPUT,
        lines: [PRAISE],
        task: "Ceritakan jam sarapanmu.",
      }),
    ).toBe("Ceritakan jam sarapanmu.");
  });

  it("falls back to the last spoken line when the task field is empty", () => {
    expect(pickTaskText({ ...OUTPUT, lines: [PRAISE], task: null })).toBe(
      PRAISE.text,
    );
  });
});

describe("findUnspokenCardLine", () => {
  it("reads the Correct Example slowly when Nusa only wrote it on the card", () => {
    expect(
      findUnspokenCardLine("answer", { ...OUTPUT, lines: [PRAISE] }),
    ).toEqual(EXAMPLE);
  });

  it("reads nothing extra when the Correct Example was already spoken", () => {
    expect(findUnspokenCardLine("answer", OUTPUT)).toBeNull();
  });

  it("reads a task that Nusa only wrote on the card", () => {
    const output = {
      ...OUTPUT,
      lines: [PRAISE],
      task: "Sampeyan sarapan jam pinten?",
    };
    expect(findUnspokenCardLine("next-task", output)).toEqual({
      text: "Sampeyan sarapan jam pinten?",
      language: "regional",
      isSlow: false,
    });
  });

  it("reads nothing extra at the closing", () => {
    expect(
      findUnspokenCardLine("closing", { ...OUTPUT, lines: [PRAISE] }),
    ).toBeNull();
  });
});
