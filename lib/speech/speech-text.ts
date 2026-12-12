const SENTENCE_ENDING = /[.!?]$/;

// Tanpa tanda baca akhir, Flux mulai menyuarakan bunyi berikutnya lalu terpotong mendadak.
// Titik membuat suara Nusa turun dan berhenti dengan rapi.
export function endWithSentencePunctuation(text: string): string {
  const trimmedText = text.trimEnd();
  return SENTENCE_ENDING.test(trimmedText) ? trimmedText : `${trimmedText}.`;
}
