import { Plant } from './types';

export const MEDICINAL_PLANTS: Plant[] = [
  {
    id: 'manzanilla',
    name: 'Manzanilla',
    scientificName: 'Matricaria chamomilla',
    description: 'Una de las hierbas medicinales más populares del mundo. Sus flores secas son ricas en flavonoides que ayudan a calmar cólicos, hinchazón y aliviar el estrés.',
    type: 'Flor',
    benefits: ['Digestiva', 'Relajante', 'Antiinflamatoria'],
    optimalTempRange: { min: 14, max: 24 },
    optimalHumidity: { min: 50, max: 70 },
    sunlightNeeds: 'Sol directo',
    lunarPreference: 'Luna Creciente (estimula la floración)',
    difficulty: 'Fácil',
    iconName: 'Flower'
  },
  {
    id: 'menta',
    name: 'Menta',
    scientificName: 'Mentha piperita',
    description: 'Planta de aroma vigorizante. Se utiliza frecuentemente para problemas digestivos, dolores de cabeza y resfriados gracias a su alto contenido de mentol.',
    type: 'Hoja',
    benefits: ['Antiespasmódica', 'Expectorante', 'Refrescante'],
    optimalTempRange: { min: 12, max: 22 },
    optimalHumidity: { min: 60, max: 80 },
    sunlightNeeds: 'Media sombra',
    lunarPreference: 'Luna Llena (savias concentradas en hojas)',
    difficulty: 'Fácil',
    iconName: 'Leaf'
  },
  {
    id: 'romero',
    name: 'Romero',
    scientificName: 'Salvia rosmarinus',
    description: 'Arbusto aromático leñoso. Estimula la circulación, mejora la concentración mental e intelectual y protege el cuero cabelludo.',
    type: 'Hoja',
    benefits: ['Estimulante', 'Antioxidante', 'Antibacteriano'],
    optimalTempRange: { min: 15, max: 28 },
    optimalHumidity: { min: 30, max: 50 },
    sunlightNeeds: 'Sol directo',
    lunarPreference: 'Luna Menguante (fortalece raíces leñosas)',
    difficulty: 'Medio',
    iconName: 'Sprout'
  },
  {
    id: 'lavanda',
    name: 'Lavanda',
    scientificName: 'Lavandula angustifolia',
    description: 'Famosa por su fragancia pacífica. Su aceite esencial combate el insomnio, reduce la ansiedad general y acelera la cicatrización de heridas leves.',
    type: 'Flor',
    benefits: ['Sedante natural', 'Cicatrizante', 'Analgésica'],
    optimalTempRange: { min: 15, max: 30 },
    optimalHumidity: { min: 30, max: 45 },
    sunlightNeeds: 'Sol directo',
    lunarPreference: 'Luna Menguante (reduce podredumbre radicular)',
    difficulty: 'Medio',
    iconName: 'Compass'
  },
  {
    id: 'aloevera',
    name: 'Aloe Vera',
    scientificName: 'Aloe barbadensis',
    description: 'Planta suculenta que contiene un rico gel transparente. Ideal para curar quemaduras, hidratar la piel deshidratada y regenerar tejidos.',
    type: 'Suculenta',
    benefits: ['Regenerador', 'Hidratante', 'Inmunostimulante'],
    optimalTempRange: { min: 18, max: 35 },
    optimalHumidity: { min: 30, max: 50 },
    sunlightNeeds: 'Sol directo',
    lunarPreference: 'Luna Creciente (promueve pencas carnosas)',
    difficulty: 'Fácil',
    iconName: 'Zap'
  },
  {
    id: 'calendula',
    name: 'Caléndula',
    scientificName: 'Calendula officinalis',
    description: 'Hierba de flores anaranjadas brillantes. Su acción vulneraria es excelente para eccemas, picaduras de insectos, irritación cutánea y llagas.',
    type: 'Flor',
    benefits: ['Vulneraria', 'Antiinflamatoria', 'Antiséptica'],
    optimalTempRange: { min: 14, max: 23 },
    optimalHumidity: { min: 50, max: 70 },
    sunlightNeeds: 'Sol directo',
    lunarPreference: 'Luna Creciente (multiplica capullos florales)',
    difficulty: 'Fácil',
    iconName: 'Sun'
  },
  {
    id: 'albahaca',
    name: 'Albahaca',
    scientificName: 'Ocimum basilicum',
    description: 'Hierba anual sumamente fragante. Digestiva de primer orden, ayuda a calmar gases, nerviosismo estomacal y actúa como repelente de plagas.',
    type: 'Hoja',
    benefits: ['Carminativa', 'Calmante', 'Repelente natural'],
    optimalTempRange: { min: 18, max: 30 },
    optimalHumidity: { min: 50, max: 70 },
    sunlightNeeds: 'Sol directo',
    lunarPreference: 'Luna Creciente (estimula hojas tiernas)',
    difficulty: 'Fácil',
    iconName: 'Flame'
  },
  {
    id: 'valeriana',
    name: 'Valeriana',
    scientificName: 'Valeriana officinalis',
    description: 'Se cultiva por sus raíces profundas que albergan un fuerte efecto tranquilizante. Ayuda a conciliar el sueño y disminuir palpitaciones nerviosas.',
    type: 'Raíz',
    benefits: ['Ansiolítica', 'Minsomnio', 'Relajante muscular'],
    optimalTempRange: { min: 10, max: 18 },
    optimalHumidity: { min: 60, max: 80 },
    sunlightNeeds: 'Media sombra',
    lunarPreference: 'Luna Menguante (concentra activos en raíz)',
    difficulty: 'Difícil',
    iconName: 'Activity'
  }
];

export const LUNAR_PHASES = [
  { id: 'NewMoon', name: 'Luna Nueva', description: 'La savia se concentra en la raíz. Época de reposo y deshierbe.', icon: '🌑' },
  { id: 'WaxingCrescent', name: 'Luna Creciente', description: 'La savia asciende hacia tallos y hojas. Ideal para siembra de foliares.', icon: '🌒' },
  { id: 'FirstQuarter', name: 'Cuarto Creciente', description: 'Crecimiento de brotes acelerado. Buen momento para sembrar hierbas de hoja.', icon: '🌓' },
  { id: 'WaxingGibbous', name: 'Luna Jiba Creciente', description: 'Fuerte presión de savia hacia arriba. Excelente nutrición foliar.', icon: '🌔' },
  { id: 'FullMoon', name: 'Luna Llena', description: 'Presión máxima en hojas y flores. Excelente cosecha de hojas y flores medicinales.', icon: '🌕' },
  { id: 'WaningGibbous', name: 'Luna Jiba Menguante', description: 'La savia comienza a descender. Ideal para trasplantar brotes.', icon: '🌖' },
  { id: 'ThirdQuarter', name: 'Cuarto Menguante', description: 'Periodo de enraizamiento. Ideal para sembrar plantas de raíz o esquejes leñosos.', icon: '🌗' },
  { id: 'WaningCrescent', name: 'Luna Menguante', description: 'Savia profunda. Excelente época para fertilización de suelo y poda de control.', icon: '🌘' }
];
