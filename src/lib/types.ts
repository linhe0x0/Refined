export interface FeatureContext {
  log: (...args: unknown[]) => void;
}

export interface Feature {
  id: string;
  titleKey: string;
  descriptionKey: string;
  defaultEnabled: boolean;
  apply(ctx: FeatureContext): void | Promise<void>;
}

export interface SiteModule {
  id: string;
  matches: string[];
  features: Feature[];
}
