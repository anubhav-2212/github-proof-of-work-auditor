import { Annotation } from '@langchain/langgraph';
import type { ParsedJd } from '../types/jd.js';

export const AuditorState = Annotation.Root({
  // Job Description inputs and parsed outputs
  jdRaw: Annotation<string>(),
  jdParsed: Annotation<ParsedJd | undefined>(),

  // GitHub audit target parameters (for subsequent nodes)
  targetOwner: Annotation<string | undefined>(),
  targetRepo: Annotation<string | undefined>(),
  targetAuthor: Annotation<string | undefined>(),
  targetPrNumber: Annotation<number | undefined>(),

  // Diagnostics and warnings
  errors: Annotation<string[]>({
    reducer: (curr, update) => curr.concat(update),
    default: () => [],
  }),
});

export type AuditorStateType = typeof AuditorState.State;
