import { DropFactor, Language, RoundingPrecision, SavedCalculation } from '../types/infusion';

const HISTORY_KEY = 'perfusio_saved_calculations_v1';
const PREFS_KEY = 'perfusio_user_preferences_v1';

export interface UserPreferences {
  language: Language;
  precision: RoundingPrecision;
  dropFactor: DropFactor;
}

const DEFAULT_PREFS: UserPreferences = {
  language: 'fr',
  precision: 1,
  dropFactor: 20,
};

export function loadPreferences(): UserPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      language: parsed.language === 'ar' || parsed.language === 'en' || parsed.language === 'fr' ? parsed.language : 'fr',
      precision: parsed.precision === 0 || parsed.precision === 1 || parsed.precision === 2 ? parsed.precision : 1,
      dropFactor: parsed.dropFactor === 15 || parsed.dropFactor === 20 || parsed.dropFactor === 60 ? parsed.dropFactor : 20,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function loadSavedCalculations(): SavedCalculation[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedCalculations(items: SavedCalculation[]): void {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors silently
  }
}
