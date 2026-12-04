import { i18n } from "#i18n";

export { i18n };

export function t(key: string): string {
  return i18n.t(key as never);
}
