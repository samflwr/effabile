export const FORMAT = Object.freeze({
  BREVE: "Breve",
  ANALISI: "Analisi",
  INTERVISTA: "Intervista",
  APPROFONDIMENTO: "Approfondimento",
  DIRETTA: "Diretta",
});

export function formatBadgeClass(format) {
  switch (format) {
    case FORMAT.ANALISI:
      return "badge badge--ink";
    case FORMAT.APPROFONDIMENTO:
      return "badge badge--paper";
    default:
      return "badge";
  }
}

// "Segnale" è una metrica editoriale (euristica): formati più curati salgono.
export function formatSignalWeight(format) {
  switch (format) {
    case FORMAT.APPROFONDIMENTO:
      return 5;
    case FORMAT.ANALISI:
      return 4;
    case FORMAT.INTERVISTA:
      return 3;
    case FORMAT.DIRETTA:
      return 2;
    case FORMAT.BREVE:
    default:
      return 1;
  }
}

export function allFormats() {
  return [
    FORMAT.BREVE,
    FORMAT.ANALISI,
    FORMAT.INTERVISTA,
    FORMAT.APPROFONDIMENTO,
    FORMAT.DIRETTA,
  ];
}
