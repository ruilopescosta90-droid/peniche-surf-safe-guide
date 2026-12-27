import type { BeachFeedbackInput } from "./beach-feedback.schema";
import type { Beach } from "./beaches";
import type { SlotConditions } from "./conditions";
import type { AppMode } from "./preferences";
import type { BathAssessment, Level, Recommendation } from "./surf";

export interface BeachFeedbackContext {
  beach: Beach;
  date: string;
  whenLabel: string;
  sea: SlotConditions | null;
  rec: Recommendation | null;
  bath: BathAssessment | null;
  mode: AppMode;
  userLevel: Level | null;
}

export interface BeachFeedbackAnswers {
  surfCorrect: boolean | null;
  bathCorrect: boolean | null;
  message: string;
  contactEmail: string;
  trap: string;
}

/** Payload is deliberately explicit: no user location or distance ever leaves the device. */
export function buildBeachFeedbackPayload(
  context: BeachFeedbackContext,
  lang: BeachFeedbackInput["lang"],
  answers: BeachFeedbackAnswers,
): BeachFeedbackInput {
  return {
    beachId: context.beach.id,
    lang,
    mode: context.mode,
    userLevel: context.userLevel,
    surfVerdict: context.rec?.rating ?? null,
    bathVerdict: context.bath?.state ?? null,
    surfCorrect: answers.surfCorrect,
    bathCorrect: answers.bathCorrect,
    message: answers.message,
    contactEmail: answers.contactEmail,
    forecastDate: context.date,
    whenLabel: context.whenLabel,
    conditions: context.sea
      ? {
          waveHeight: context.sea.waveHeight,
          wavePeriod: context.sea.wavePeriod,
          swellDirection: context.sea.swellDirection,
          windSpeed: context.sea.windSpeed,
          windDirection: context.sea.windDirection,
          surfLocalWaveHeight: context.rec?.localWaveHeight ?? null,
          bathLocalWaveHeight: context.bath?.localWaveHeight ?? null,
        }
      : null,
    trap: answers.trap,
  };
}
