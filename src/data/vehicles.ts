export type XYZ = [number, number, number]
export interface Shot {
  position: XYZ
  target: XYZ
  fov: number
}
export interface Part extends Shot {
  id: 'headlight' | 'wheel' | 'rear'
  mesh: string
  title: string
  description: string
}
export interface Vehicle {
  id: string
  name: string
  trim: string
  year: number
  country: 'it' | 'gb' | 'de'
  glbPath: string | null
  posterPath: string
  camera: Shot
  studio: {
    dark: boolean
    wall: string
    glow: string
    floor: string
    edge: string
    title: string
    side: string
    intensity: number
    reflection: number
  }
  specs: {
    engine: string
    power: number
    torque: number
    drive: string
    gearbox: string
    acceleration: string
    speed: string
  }
  parts: Part[]
  source: string
  credit?: { author: string; url: string; nc: boolean }
}

const ddiaz = (slug: string, nc = true) => ({
  author: 'Ddiaz Design',
  url: 'https://sketchfab.com/3d-models/' + slug,
  nc,
})

// Y вверх, нос по +Z. После центрирования длина кузова в сцене равна 4,65 ед.
export const vehicles: Vehicle[] = [
  {
    id: '296',
    name: 'Ferrari',
    trim: '296 GTB',
    country: 'it',
    year: 2022,
    glbPath: import.meta.env.BASE_URL + 'models/296.glb',
    posterPath: import.meta.env.BASE_URL + 'posters/296.webp',
    camera: { position: [6.9, 2.08, 6.05], target: [0, 0.56, 0.12], fov: 16.8 },
    studio: {
      dark: false,
      wall: '#eae6e1',
      glow: '#fffefa',
      floor: '#dad5ce',
      edge: '#f6f4f1',
      title: '#aea69d',
      side: '#ffe5c8',
      intensity: 1.5,
      reflection: 0.23,
    },
    specs: {
      engine: 'V6 3,0 л битурбо + электромотор',
      power: 830,
      torque: 740,
      drive: 'Задний',
      gearbox: '8-ступенчатая F1 DCT',
      acceleration: '2,9',
      speed: '>330',
    },
    parts: [
      {
        id: 'headlight',
        mesh: 'Light_Geo_lodA_Ferrari_296GTB_2022LightA_Material_0',
        title: 'Передняя оптика',
        description: 'Узкая фара встроена в изгиб крыла. Рядом с ней проходит канал для охлаждения тормозов.',
        position: [1.73, 1.12, 3.78],
        target: [0.765, 0.55, 1.95],
        fov: 23,
      },
      {
        id: 'wheel',
        mesh: 'polySurface1_Ferrari_296GTB_2022_Wheel1A_3D_3DWheel1A_Material1_0',
        title: 'Переднее колесо',
        description: 'Пять скульптурных спиц обрамляют ступицу с жёлтой эмблемой Ferrari.',
        position: [3.05, 0.65, 1.86],
        target: [0.94, 0.36, 1.19],
        fov: 24,
      },
      {
        id: 'rear',
        mesh: 'Engine_Geo_lodA_Ferrari_296GTB_2022EngineA_Material_0',
        title: 'Центральный выхлоп',
        description: 'Выпускной патрубок вынесен высоко в центр кормы. Под ним остаётся место для диффузора.',
        position: [1.25, 1.1, -4.46],
        target: [0, 0.59, -2.12],
        fov: 25,
      },
    ],
    source: 'https://www.ferrari.com/en-EN/auto/296-gtb',
    credit: ddiaz('2022-ferrari-296-gtb-269f4fd01b584dd38f7e512de60c4645'),
  },
  {
    id: 'svj',
    name: 'Lamborghini',
    trim: 'Aventador SVJ',
    country: 'it',
    year: 2019,
    glbPath: import.meta.env.BASE_URL + 'models/svj.glb',
    posterPath: import.meta.env.BASE_URL + 'posters/svj.webp',
    camera: { position: [6.85, 2.09, 6.12], target: [0, 0.54, 0.12], fov: 16.7 },
    studio: {
      dark: true,
      wall: '#19191b',
      glow: '#868688',
      floor: '#525255',
      edge: '#18181a',
      title: '#87888b',
      side: '#fff2e4',
      intensity: 1.6,
      reflection: 0.32,
    },
    specs: {
      engine: 'V12 6,5 л, атмосферный',
      power: 770,
      torque: 720,
      drive: 'Полный',
      gearbox: '7-ступенчатая ISR',
      acceleration: '2,8',
      speed: '>350',
    },
    parts: [
      {
        id: 'headlight',
        mesh: 'Light_Geo_lodA_Lamborghini_AventadorSVJRewardRecycled_2019LightA_Material_0',
        title: 'Y-образная оптика',
        description: 'Ломаные линии дневных ходовых огней повторяют острые грани передних крыльев.',
        position: [1.55, 1.22, 3.73],
        target: [0.75, 0.53, 1.78],
        fov: 23,
      },
      {
        id: 'wheel',
        mesh: 'polySurface2281_Lamborghini_AventadorSVJRewardRecycled_2019_Wheel2A_3D_3DWheel2A_Material_0',
        title: 'Колёсный диск',
        description: 'Тонкие раздвоенные спицы открывают вид на тормозной диск и контрастный суппорт.',
        position: [2.83, 0.56, 1.9],
        target: [0.88, 0.33, 1.24],
        fov: 24,
      },
      {
        id: 'rear',
        mesh: 'Carbon1M_Geo_lodA_Lamborghini_AventadorSVJRewardRecycled_2019Carbon1_Material_0',
        title: 'Заднее антикрыло',
        description: 'Высокое антикрыло работает вместе с каналами активной аэродинамики ALA.',
        position: [1.8, 1.52, -4.15],
        target: [0, 0.79, -1.92],
        fov: 26,
      },
    ],
    source: 'https://www.lamborghini.com/cn-en/历史/aventador-svj',
    credit: ddiaz('2019-lamborghini-aventador-svj-1910d24bbad34fdda0c4fe30f01b3cc1', false),
  },
  {
    id: 'p1',
    name: 'McLaren',
    trim: 'P1',
    country: 'gb',
    year: 2013,
    glbPath: import.meta.env.BASE_URL + 'models/p1.glb',
    posterPath: import.meta.env.BASE_URL + 'posters/p1.webp',
    camera: { position: [6.82, 2, 6.18], target: [0, 0.56, 0.12], fov: 16.9 },
    studio: {
      dark: true,
      wall: '#333131',
      glow: '#bab2a6',
      floor: '#68635e',
      edge: '#232323',
      title: '#aaa6a2',
      side: '#ffb673',
      intensity: 1.8,
      reflection: 0.31,
    },
    specs: {
      engine: 'V8 3,8 л битурбо + электромотор',
      power: 916,
      torque: 900,
      drive: 'Задний',
      gearbox: '7-ступенчатая SSG',
      acceleration: '2,8',
      speed: '350',
    },
    parts: [
      {
        id: 'headlight',
        mesh: 'LIGHT_0_2_Headlights_0',
        title: 'Силуэт фары',
        description: 'Изогнутый контур передней оптики повторяет форму эмблемы McLaren.',
        position: [1.6, 1.22, 3.64],
        target: [0.74, 0.55, 1.83],
        fov: 24,
      },
      {
        id: 'wheel',
        mesh: 'Rim_RF1_SUB0_Rim_0',
        title: 'Передний диск',
        description: 'Узкие спицы расходятся от ступицы, оставляя открытым тормозной механизм.',
        position: [3.12, 0.58, 1.83],
        target: [0.93, 0.35, 1.22],
        fov: 23,
      },
      {
        id: 'rear',
        mesh: 'LIGHT_BRAKE_3_2_Taillights_0',
        title: 'Задние фонари',
        description: 'Световые полосы огибают задние крылья и подчёркивают открытый контур кормы.',
        position: [1.84, 1.08, -4.18],
        target: [0.27, 0.61, -2.05],
        fov: 25,
      },
    ],
    source: 'https://www.mclaren.com/cars/gl_en/ultimate-models/mclaren-p1',
    credit: {
      author: 'vecarz',
      url: 'https://sketchfab.com/3d-models/mclaren-p1-wwwvecarzcom-adae2edc721e4ce7b31c1d06a581e30a',
      nc: false,
    },
  },
  {
    id: 'mc20',
    name: 'Maserati',
    trim: 'MC20 Cielo',
    country: 'it',
    year: 2023,
    glbPath: import.meta.env.BASE_URL + 'models/mc20.glb',
    posterPath: import.meta.env.BASE_URL + 'posters/mc20.webp',
    camera: { position: [6.86, 2.17, 6.13], target: [0, 0.56, 0.12], fov: 16.8 },
    studio: {
      dark: true,
      wall: '#121b27',
      glow: '#6589b5',
      floor: '#385370',
      edge: '#101822',
      title: '#708aa4',
      side: '#80bcff',
      intensity: 2,
      reflection: 0.36,
    },
    specs: {
      engine: 'Nettuno V6 3,0 л битурбо',
      power: 630,
      torque: 730,
      drive: 'Задний',
      gearbox: '8-ступенчатая DCT',
      acceleration: '2,9',
      speed: '>320',
    },
    parts: [
      {
        id: 'headlight',
        mesh: 'Light_Geo_lodA_Maserati_MC20CieloRewardRecycled_2023LightA_Material_0',
        title: 'Вертикальная оптика',
        description: 'Вытянутые фары идут вдоль передних крыльев, по обе стороны от низкого капота.',
        position: [1.83, 1.41, 3.55],
        target: [0.75, 0.58, 1.82],
        fov: 23,
      },
      {
        id: 'wheel',
        mesh: 'polySurface1_Maserati_MC20CieloRewardRecycled_2023_Wheel1A_3D_3DWheel2A_Material1_0',
        title: 'Переднее колесо',
        description: 'Синий тормозной суппорт виден в просветах между спицами диска.',
        position: [3.04, 0.6, 1.99],
        target: [0.88, 0.36, 1.28],
        fov: 24,
      },
      {
        id: 'rear',
        mesh: 'Light_Geo_lodA_Maserati_MC20CieloRewardRecycled_2023LightA_Material_0',
        title: 'Задняя оптика',
        description: 'Горизонтальные фонари сужаются к центру, обрамляя надпись Maserati.',
        position: [1.66, 1.16, -4.33],
        target: [0.2, 0.62, -2.07],
        fov: 25,
      },
    ],
    source: 'https://www.maserati.com/jp/ja/models/mc20-cielo',
    credit: ddiaz('2023-maserati-mc20-cielo-5089fe6f687742d280f271eee52ea7b1'),
  },
  {
    id: 'gt2',
    name: 'Porsche',
    trim: '911 GT2 RS',
    country: 'de',
    year: 2018,
    glbPath: import.meta.env.BASE_URL + 'models/gt2.glb',
    posterPath: import.meta.env.BASE_URL + 'posters/gt2.webp',
    camera: { position: [6.9, 2.08, 6.05], target: [0, 0.56, 0.12], fov: 16.8 },
    studio: {
      dark: false,
      wall: '#e0e5e9',
      glow: '#fff',
      floor: '#c9d0d5',
      edge: '#f4f6f8',
      title: '#a2adb6',
      side: '#d9eeff',
      intensity: 1.4,
      reflection: 0.18,
    },
    specs: {
      engine: 'Оппозитный, 3,8 л битурбо',
      power: 700,
      torque: 750,
      drive: 'Задний',
      gearbox: '7-ступенчатая PDK',
      acceleration: '2,8',
      speed: '340',
    },
    parts: [
      {
        id: 'headlight',
        mesh: 'Porsche_911_GT2_RS_3D_from_CSR2Light_Geo_lodA_lights_0',
        title: 'Передняя оптика',
        description: 'Овальная фара встроена в вершину крыла, выше линии капота.',
        position: [1.73, 1.14, 3.75],
        target: [0.7, 0.65, 1.82],
        fov: 23,
      },
      {
        id: 'wheel',
        mesh: 'polySurface1_wheel_0',
        title: 'Переднее колесо',
        description: 'В центре многоспицевого диска видна одна центральная гайка крепления.',
        position: [3.04, 0.6, 1.96],
        target: [0.91, 0.36, 1.25],
        fov: 24,
      },
      {
        id: 'rear',
        mesh: 'Porsche_911_GT2_RS_3D_from_CSR2Carbon1M_Geo_lodA_standardSurface1_0',
        title: 'Антикрыло Weissach',
        description: 'Над крышкой моторного отсека на двух опорах установлено широкое неподвижное антикрыло.',
        position: [1.9, 1.7, -4.43],
        target: [0.07, 0.96, -1.87],
        fov: 26,
      },
    ],
    source:
      'https://newsroom.porsche.com/en/products/porsche-911-gt2-rs-world-premiere-festival-of-speed-2017-goodwood-13892.html',
    credit: ddiaz('2018-porsche-911-gt2-rs-weissach-package-3d84bed1c5794403a80580eebc2a4c72'),
  },
]
