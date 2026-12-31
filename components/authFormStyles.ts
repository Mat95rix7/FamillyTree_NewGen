export const authInputClass = (hasError = false): string =>
  `w-full mb-3 p-4 text-lg rounded-md bg-surface-raised text-foreground placeholder:text-fg-muted border focus:outline-none focus:ring-2 focus:ring-brand ${
    hasError ? "border-danger-500" : "border-border-strong"
  }`;

export const AUTH_SUBMIT_CLASS =
  "!bg-gradient-to-t from-gold-600 to-gold-700 text-fg-inverse !text-xl font-bold !py-4 px-4 rounded-md hover:from-gold-700 hover:to-gold-800 transition-colors duration-300 ease-in-out disabled:opacity-50";

export const AUTH_ERROR_CLASS = "mb-3 text-center text-sm text-danger-700";

export const AUTH_LINK_CLASS = "!text-gold-700 hover:!text-gold-800";
