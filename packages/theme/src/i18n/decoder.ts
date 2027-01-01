export type DecoderReading = {
  title: string;
  href: string;
  author?: string;
  year?: string;
  /** Built-in cover name, or a public image path / HTTP(S) URL. Empty omits the image. */
  cover?: string;
};

export type DecoderPageMessages = {
  readingDefaults: { tribute: string; titles: string[] };
  readings?: {
    /** Empty hides the tribute. */
    tribute?: string;
    /** Replaces the whole list with no item-count limit; [] hides the cards. */
    links?: DecoderReading[];
  };
  description: string;
  fullTool: string;
  task: string;
  textTask: string;
  callTask: string;
  addressTask: string;
  addressHint: string;
  chain: string;
  decimals: string;
  precisionHint: string;
  network: string;
  history: string;
  back: string;
  export: string;
  limits: string;
  callNotice: string;
  addressNotice: string;
  unsupported: string;
  checksum: string;
  length: string;
  wrongNetwork: string;
  stepLimit: string;
  budget: string;
  addressParse: string;
  addressCheck: string;
  addressResult: string;
  callParse: string;
  rawOnly: string;
  amountResult: string;
  inputHint: string;
  loadFailed: string;
};
