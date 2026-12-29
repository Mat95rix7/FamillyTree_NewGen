export const authInputClass = (hasError = false): string =>
  `w-full mb-3 p-4 text-lg rounded-md bg-surface-raised text-white placeholder:text-fg-muted border focus:outline-none focus:ring-2 focus:ring-brand ${
    hasError ? "border-danger-500" : "border-border-strong"
  }`;

export const AUTH_SUBMIT_CLASS =
  "!bg-gradient-to-t from-gold-400 to-gold-700 text-white !text-xl font-bold !py-4 px-4 rounded-md hover:bg-gold-600 transition-colors duration-300 ease-in-out disabled:opacity-50";

export const AUTH_ERROR_CLASS = "mb-3 text-center text-sm text-gold-500";

export const AUTH_LINK_CLASS = "!text-gold-400";
