export interface Plant {
  id: string;
  name: string;
  scientificName: string;
  description: string;
  type: string; // e.g. 'Hoja', 'Flor', 'Raíz', 'Suculenta'
  benefits: string[];
  optimalTempRange: { min: number; max: number };
  optimalHumidity: { min: number; max: number };
  sunlightNeeds: 'Sombra' | 'Media sombra' | 'Sol directo';
  lunarPreference: string;
  difficulty: 'Fácil' | 'Medio' | 'Difícil';
  iconName: string;
}

export interface WeatherCondition {
  location: string;
  temperature: number; // °C
  humidity: number; // %
  sunlight: 'Nublado' | 'Parcialmente nublado' | 'Muy soleado' | 'Lluvioso';
  lunarPhase: 'NewMoon' | 'WaxingCrescent' | 'FirstQuarter' | 'WaxingGibbous' | 'FullMoon' | 'WaningGibbous' | 'ThirdQuarter' | 'WaningCrescent';
}

export interface PlantForecastResult {
  plantId: string;
  plantName: string;
  isGoodTimeToSow: 'SI' | 'PRECAUCION' | 'NO';
  score: number; // 0 - 100
  title: string; // Short summary dynamic label e.g., "Momento Propicio: Luna Llena y Humedad Optima"
  reason: string; // Explaining why it's good or not
  lunarImpactDescription: string; // Details about the moon phase compatibility
  temperatureCompatibility: string; // Details about thermal stress
  humidityCompatibility: string; // Details about humidity/damping-off risks
  gardeningActions: {
    watering: string;
    sunExposure: string;
    protection: string;
    fertilizer: string;
  };
  weeklyOutlook: Array<{
    day: string;
    condition: string;
    recommendation: string;
    sowIndex: number; // 0-100
  }>;
  botanicalFact: string; // Interesting historical or medicinal trivia
}

export interface OracleMessage {
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
