export enum Templates {
  Monthly = "monthly",
  WeeklyHorizontal = "weekly-horizontal",
  WeeklyVertical = "weekly-vertical",
  WeeklyVertical2Pages = "weekly-vertical-2-pages",
}

export enum Sizes {
  A4 = "a4",
  A3 = "a3",
}

export enum ImagePrinting {
  PrintWithImages = "print-with-images",
  PlaceholderFor10x15 = "placeholder-for-10x15",
  PlaceholderFor11x17 = "placeholder-for-11x17",
}

export interface Holiday {
  /**
   * ISO-8601 date string in the form yyyy-MM-dd (no time component).
   * All holiday matching is done against this normalized form.
   */
  date: string;
  /**
   * Optional emoji or short label to render next to the day number.
   * Users can enter multiple emoji characters if they wish.
   */
  emoji?: string;

  /**
   * Optional name of the holiday.
   */
  name?: string;

  /**
   * Whether the day is a bridge day.
   */
  isBridgeDay?: boolean;

  /**
   * Whether the day is a extra work day.
   */
  isExtraWorkDay?: boolean;
}
