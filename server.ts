import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini API to prevent crashes on startup.
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiInstance;
}

// Simulated data fallback generator for robust UX when API Key is not set or rate-limited
function generateSimulatedForecast(
  plantId: string, 
  plantName: string, 
  location: string, 
  temperature: number, 
  humidity: number, 
  sunlight: string, 
  lunarPhase: string
): any {
  // Simple heuristic logic to simulate agricultural expertise:
  let score = 75;
  let conditions: string[] = [];

  // Weather suitability
  if (plantId === 'romero' || plantId === 'lavanda' || plantId === 'aloevera') {
    // Prefers drier, warmer climates
    if (humidity > 60) {
      score -= 20;
      conditions.push('alta humedad ambiental (riesgo de hongos radiculares)');
    } else {
      score += 10;
    }
    if (temperature < 12) {
      score -= 25;
      conditions.push('temperaturas frías riesgosas en etapas iniciales');
    } else if (temperature >= 18 && temperature <= 28) {
      score += 15;
    }
  } else if (plantId === 'menta' || plantId === 'valeriana') {
    // Prefers damp, cooler/moderate climates
    if (humidity < 50) {
      score -= 20;
      conditions.push('baja humedad para una planta que ama el frescor');
    } else {
      score += 15;
    }
    if (temperature > 25) {
      score -= 15;
      conditions.push('calor excesivo que acelera la evaporación rápida');
    }
  } else {
    // Manzanilla, Calendula, Albahaca
    if (temperature < 15) {
      score -= 15;
      conditions.push('frío moderado que reduce la tasa de germinación');
    }
  }

  // Lunar impact
  // Las hierbas de hoja (menta, albahaca) aman Cuarto Creciente/Luna Llena
  // Las flores (manzanilla, calendula) aman Luna Creciente
  // Las leñosas/raíces (romero, lavanda, valeriana) aman Cuarto Menguante/Luna Nueva para enraizar.
  let lunarComment = '';
  const isLeafPlant = ['menta', 'albahaca'].includes(plantId);
  const isFlowerPlant = ['manzanilla', 'calendula'].includes(plantId);
  const isRootOrWoody = ['romero', 'lavanda', 'valeriana', 'aloevera'].includes(plantId);

  if (lunarPhase.includes('Waxing') || lunarPhase.includes('FirstQuarter')) {
    if (isLeafPlant || isFlowerPlant) {
      score += 15;
      lunarComment = 'Fase de Luna Creciente ideal: la savia sube con vigor estimulando brotes tiernos y yemas florales.';
    } else {
      lunarComment = 'Luna Creciente promueve crecimiento aéreo, pero esta especie leñosa/raíz prefiere el reposo menguante para fijar raíces.';
    }
  } else if (lunarPhase === 'FullMoon') {
    score += 10;
    lunarComment = 'Luna Llena: Máxima concentración de aceites esenciales en partes aéreas. Ideal para cosechar más que para sembrar directo.';
  } else if (lunarPhase.includes('Waning') || lunarPhase.includes('ThirdQuarter')) {
    if (isRootOrWoody) {
      score += 15;
      lunarComment = 'Fase Menguante idónea: la fuerza gravitatoria disminuye estimulando el desarrollo vigoroso de raíces primarias.';
    } else {
      score -= 5;
      lunarComment = 'Periodo de descenso de savia. Menor desarrollo foliar inmediato, propicio para abono de suelo.';
    }
  } else {
    // NewMoon
    lunarComment = 'Luna Nueva: Reposo absoluto. La savia descansa en la corona radicular profunda. Excelente para limpiar malezas o desinfectar.';
    score -= 15;
  }

  // Bound score
  score = Math.max(10, Math.min(98, score));

  let isGoodTimeToSow: 'SI' | 'PRECAUCION' | 'NO' = 'SI';
  if (score < 40) isGoodTimeToSow = 'NO';
  else if (score < 75) isGoodTimeToSow = 'PRECAUCION';

  const statusLabel = isGoodTimeToSow === 'SI' ? 'Excelente' : isGoodTimeToSow === 'PRECAUCION' ? 'Precaución' : 'Evitar';

  return {
    plantId,
    plantName,
    isGoodTimeToSow,
    score,
    title: `Sugerencia Biodinámica: ${statusLabel} (${score}%)`,
    reason: conditions.length > 0
      ? `Las condiciones locales presentan ${conditions.join(' y ')}. Para ${plantName}, esto requiere ajustes en tu sustrato o ubicación.`
      : `El clima de ${location} es altamente compatible con los requisitos de la ${plantName}. Proporciona el ambiente ideal hoy.`,
    lunarImpactDescription: lunarComment,
    temperatureCompatibility: `La temperatura de ${temperature}°C está ${temperature < 15 ? 'por debajo del punto dulce' : temperature > 28 ? 'un poco elevada' : 'dentro del óptimo ideal'} de la especie.`,
    humidityCompatibility: `La humedad del ${humidity}% ${humidity > 65 ? 'es generosa, mantente alerta ante excesos estancados' : 'admite un secado correcto sin agobio fúngico'}.`,
    gardeningActions: {
      watering: humidity > 60 ? 'Espaciar el riego. El sustrato debe secarse.' : 'Regar moderadamente por goteo temprano por la mañana.',
      sunExposure: sunlight === 'Muy soleado' ? 'Proteger del sol directo del mediodía.' : 'Garantizar al menos 5 horas de luz indirecta brillante.',
      protection: temperature < 13 ? 'Resguardar bajo cubierta térmica o mantillo orgánico.' : 'Sin riesgos directos de heladas detectados hoy.',
      fertilizer: 'Complementar con humus de lombriz rico en nitrógeno o té de compost compostado.'
    },
    weeklyOutlook: [
      { day: 'Día 1', condition: 'Soles brillantes', recommendation: 'Buen momento para hidratar', sowIndex: score },
      { day: 'Día 2', condition: 'Nubosidad ligera', recommendation: 'Abonar la capa superior', sowIndex: Math.min(99, score + 5) },
      { day: 'Día 3', condition: 'Vientos moderados', recommendation: 'Proteger plántulas jóvenes', sowIndex: Math.max(10, score - 5) },
      { day: 'Día 4', condition: 'Llovizna dispersa', recommendation: 'Riego natural, suspender manual', sowIndex: Math.max(10, score - 10) },
      { day: 'Día 5', condition: 'Despejado cálido', recommendation: 'Ideal para trasplantes rápidos', sowIndex: Math.min(100, score + 10) }
    ],
    botanicalFact: `Tradicionalmente, la ${plantName} se ha considerado un poderoso escudo verde capaz de acompañar a otros cultivos, repeler insectos dañinos y potenciar el aroma curativo de la tierra.`
  };
}

// Endpoint 1: Clima y Siembra de Plantas Medicinales Oracle with Gemini
app.post('/api/clima-siembra', async (req, res) => {
  try {
    const { plantId, plantName, location, temperature, humidity, sunlight, lunarPhase } = req.body;

    if (!plantId || !plantName) {
      return res.status(400).json({ error: 'Faltan parámetros ' });
    }

    const ai = getGeminiClient();

    if (!ai) {
      console.log('Using simulated forecast because no GEMINI_API_KEY is found');
      const mockResult = generateSimulatedForecast(
        plantId, 
        plantName, 
        location || 'Tu región', 
        Number(temperature) || 20, 
        Number(humidity) || 50, 
        sunlight || 'Muy soleado', 
        lunarPhase || 'FirstQuarter'
      );
      return res.json({ result: mockResult, simulated: true });
    }

    const systemInstruction = `Eres un sabio botánico tradicional y meteorólogo agrícola con conocimientos de agricultura biodinámica y fases lunares. Analizarás la conveniencia de sembrar o plantar la hierba medicinal indicada bajo el clima proporcionado.
Deberás devolver estrictamente un objeto JSON que determine si es bueno o no sembrar ahora, un score numérico de 0 a 100, comentarios detallados sobre la fase lunar y compatibilidad de clima, y recomendaciones prácticas. NO agregues marcas extras de markdown aparte del JSON.`;

    const promptUser = `
Planta medicinal a evaluar: ${plantName} (Id: ${plantId})
Ubicación o Región: ${location || 'No especificada'}
Temperatura exterior actual: ${temperature}°C
Humedad actual: ${humidity}%
Brillo Solar/Luz: ${sunlight}
Fase Lunar de hoy: ${lunarPhase} (ejemplos: NewMoon/Luna Nueva, WaxingCrescent/Creciente, FirstQuarter, FullMoon/Llena, WaningGibbous/Menguante, WaningCrescent...)

Por favor evalúa detalladamente las siguientes compatibilidades técnicas específicas:
1. El impacto de la fase lunar en el tipo de planta medicinal (flor, hoja, raíz, etc.).
2. La compatibilidad de la temperatura actual con el rango de siembra óptimo de la planta.
3. La vulnerabilidad al exceso de humedad (hongos) o sequía.
Calcula un score del 0 al 100 y determina 'isGoodTimeToSow' como:
- 'SI' (si el score es >= 75)
- 'PRECAUCION' (si el score está entre 40 y 74)
- 'NO' (si el score es < 40)

Debes responder exactamente en el esquema JSON requerido.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: promptUser,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            plantId: { type: Type.STRING },
            plantName: { type: Type.STRING },
            isGoodTimeToSow: { type: Type.STRING, description: "SI', 'PRECAUCION', o 'NO'" },
            score: { type: Type.INTEGER },
            title: { type: Type.STRING, description: 'Título corto poético y agrícola en español' },
            reason: { type: Type.STRING, description: 'Explicación detallada de la viabilidad de siembra en base a los datos actuales' },
            lunarImpactDescription: { type: Type.STRING, description: 'Cómo influye la fase lunar actual en esta planta' },
            temperatureCompatibility: { type: Type.STRING, description: 'Explicación de compatibilidad térmica' },
            humidityCompatibility: { type: Type.STRING, description: 'Explicación sobre la humedad del suelo/ambiente' },
            gardeningActions: {
              type: Type.OBJECT,
              properties: {
                watering: { type: Type.STRING },
                sunExposure: { type: Type.STRING },
                protection: { type: Type.STRING },
                fertilizer: { type: Type.STRING }
              },
              required: ['watering', 'sunExposure', 'protection', 'fertilizer']
            },
            weeklyOutlook: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  condition: { type: Type.STRING },
                  recommendation: { type: Type.STRING },
                  sowIndex: { type: Type.INTEGER }
                },
                required: ['day', 'condition', 'recommendation', 'sowIndex']
              }
            },
            botanicalFact: { type: Type.STRING, description: 'Dato botánico ancestral o medicinal increíble de la planta' }
          },
          required: [
            'plantId', 'plantName', 'isGoodTimeToSow', 'score', 'title', 'reason', 
            'lunarImpactDescription', 'temperatureCompatibility', 'humidityCompatibility', 
            'gardeningActions', 'weeklyOutlook', 'botanicalFact'
          ]
        }
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error('Respuesta de Gemini vacía');
    }

    const cleanJson = JSON.parse(textOutput.trim());
    return res.json({ result: cleanJson, simulated: false });

  } catch (err: any) {
    console.error('Error in /api/clima-siembra:', err);
    // If Gemini service fails, fallback immediately and seamlessly to simulation
    const { plantId, plantName, location, temperature, humidity, sunlight, lunarPhase } = req.body;
    const fallback = generateSimulatedForecast(
      plantId || 'manzanilla',
      plantName || 'Manzanilla',
      location || 'Tu depto/región',
      Number(temperature) || 20,
      Number(humidity) || 50,
      sunlight || 'Muy soleado',
      lunarPhase || 'FirstQuarter'
    );
    return res.json({ result: fallback, simulated: true, error: err.message });
  }
});

// Endpoint 2: AI Herbalist Assistant Advisor
app.post('/api/advisor', async (req, res) => {
  try {
    const { message, history, plantId } = req.body;
    const ai = getGeminiClient();

    let contextPrompt = 'Eres un experto consejero tradicional de herbolaria, cultivo biodinámico y medicina botánica. Tus respuestas deben ser cálidas, sabias, bien fundamentadas y centradas en el cuidado respetuoso de la naturaleza. Recomienda usos y advertencias médicas de forma equilibrada (no sustituyes un médico). Habla siempre en español.';
    if (plantId) {
      contextPrompt += ` Actualmente estás asesorando al usuario sobre la siembra y optimización de la planta medicinal específica con ID/Nombre: ${plantId}.`;
    }

    const conversationHistory = history || [];
    const chatContents = conversationHistory.map((h: any) => {
      return {
        role: h.sender === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }]
      };
    });

    // Push the current message
    chatContents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    if (!ai) {
      // Mock advisor response when API key is missing
      console.log('No GEMINI_API_KEY. Mocking advisor chatbot response.');
      const userLower = message.toLowerCase();
      let responseText = `¡Un saludo cordial del oráculo de plantas medicinales! 🌿 Te comparto mis humildes consejos:\n\n`;
      
      if (userLower.includes('amarill') || userLower.includes('mancha')) {
        responseText += `Las manchas amarillas en las hojas de las plantas medicinales suelen indicar **exceso de humedad** o falta de nitrógeno en el sustrato. Asegúrate de que tu maceta tenga un drenaje excelente y suspende el riego por unos tres días. Puedes regar con una infusión diluida de ortiga fresca para nutrir la planta de forma suave.`;
      } else if (userLower.includes('riego') || userLower.includes('agua')) {
        responseText += `La clave para las medicinales es la moderación. Árboles y hierbas leñosas como el Romero y la Lavanda detestan el estancamiento de agua. Riégalos sólo cuando los 3 centímetros superiores de la tierra se sientan secos. En cambio, medicinales más tiernas como la Menta o el Toronjil requieren humedad constante pero esponjosa en sustratos aireados.`;
      } else if (userLower.includes('luna') || userLower.includes('lunares')) {
        responseText += `¡Ah, la gran influencia celeste! En **Luna Creciente**, la savia asciende, facilitando el crecimiento explosivo de hojas y brotes (ideal para menta y albahaca). En **Luna Menguante**, la vitalidad se asienta en las raíces profundas, momento ideal para podar ramas enfermas, hacer trasplantes de leñosas como el romero y aplicar abono orgánico al suelo.`;
      } else {
        responseText += `Eso es sumamente interesante. Para cultivar plantas de alto valor terapéutico, recuerda siempre preparar un suelo poroso usando fibra de coco, humus de lombriz y una buena dosis de paciencia. ¿Qué aspecto particular del cuidado de tus medicinales te gustaría profundizar hoy?`;
      }
      return res.json({ text: responseText, simulated: true });
    }

    // Call actual Gemini Chat helper
    const promptContents = [];
    promptContents.push({
      role: 'user',
      parts: [{ text: `INSTRUCCIÓN DE ROL: ${contextPrompt}` }]
    });
    promptContents.push({
      role: 'model',
      parts: [{ text: 'Entendido perfectamente. Seré tu asesor botánico sabio.' }]
    });
    
    // Add rest of chat history
    promptContents.push(...chatContents);

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: promptContents,
    });

    const outputText = response.text;
    return res.json({ text: outputText || 'No he podido generar respuesta.', simulated: false });

  } catch (err: any) {
    console.error('Error in /api/advisor:', err);
    return res.json({ 
      text: `He tenido un pequeño inconveniente con mis raíces en el servidor. Te sugiero mantener tus medicinales resguardadas del viento fuerte y regar moderadamente mientras restablecemos la conexión espiritual. (Error: ${err.message})`, 
      simulated: true 
    });
  }
});

// Setup Vite or production static assets server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
