// Geography anchors are real; parcel boundaries, availability and economic parameters are fictional.
export const START_YEAR=2027;
export const GOODS={
 wheat:{ru:'Пшеница',en:'Wheat',unit:'t',price:320,spoil:.018},
 flour:{ru:'Мука',en:'Flour',unit:'t',price:550,spoil:.025},
 bread:{ru:'Хлеб',en:'Bread',unit:'t',price:1200,spoil:.12},
 timber:{ru:'Древесина',en:'Timber',unit:'t',price:220,spoil:.002},
 boards:{ru:'Доски',en:'Boards',unit:'t',price:480,spoil:.001},
 ore:{ru:'Железная руда',en:'Iron ore',unit:'t',price:160,spoil:0},
 coal:{ru:'Уголь',en:'Coal',unit:'t',price:180,spoil:0},
 steel:{ru:'Сталь',en:'Steel',unit:'t',price:900,spoil:0},
 equipment:{ru:'Оборудование',en:'Equipment',unit:'t',price:4200,spoil:0},
 oil:{ru:'Нефть',en:'Oil',unit:'t',price:520,spoil:0},
 fuel:{ru:'Топливо',en:'Fuel',unit:'t',price:850,spoil:.002}
};
export const SITES=[
 {id:'ascension',name:'Ascension',ru:'Вознесения',owner:'GBR',ownerName:'United Kingdom',lon:-14.36,lat:-7.95,area:18,people:1250,soil:.36,water:.40,forest:.13,ore:.10,coal:.04,oil:.03,climate:'Arid tropical',climateRu:'Засушливый тропический',port:.83,risk:.23,cost:1800000,hub:'GBR'},
 {id:'sao-tome',name:'São Tomé',ru:'Сан-Томе',owner:'STP',ownerName:'São Tomé and Príncipe',lon:6.60,lat:.28,area:24,people:2300,soil:.87,water:.92,forest:.9,ore:.07,coal:.02,oil:.06,climate:'Humid tropical',climateRu:'Влажный тропический',port:.72,risk:.25,cost:1900000,hub:'ZAF'},
 {id:'rodrigues',name:'Rodrigues',ru:'Родригес',owner:'MUS',ownerName:'Mauritius',lon:63.43,lat:-19.71,area:21,people:1800,soil:.66,water:.61,forest:.42,ore:.08,coal:.04,oil:.03,climate:'Tropical maritime',climateRu:'Морской тропический',port:.64,risk:.17,cost:2200000,hub:'IND'},
 {id:'shetland',name:'Shetland',ru:'Шетландские острова',owner:'GBR',ownerName:'United Kingdom',lon:-1.25,lat:60.24,area:16,people:1600,soil:.43,water:.86,forest:.11,ore:.24,coal:.08,oil:.65,climate:'Cool oceanic',climateRu:'Прохладный океанический',port:.95,risk:.12,cost:3300000,hub:'GBR'},
 {id:'saaremaa',name:'Saaremaa',ru:'Сааремаа',owner:'EST',ownerName:'Estonia',lon:22.45,lat:58.33,area:22,people:2000,soil:.73,water:.77,forest:.83,ore:.12,coal:.04,oil:.04,climate:'Temperate',climateRu:'Умеренный',port:.89,risk:.14,cost:2800000,hub:'DEU'},
 {id:'chiloe',name:'Chiloé',ru:'Чилоэ',owner:'CHL',ownerName:'Chile',lon:-73.84,lat:-42.59,area:31,people:2200,soil:.72,water:.91,forest:.91,ore:.24,coal:.20,oil:.10,climate:'Rainy oceanic',climateRu:'Дождливый океанический',port:.77,risk:.18,cost:2400000,hub:'CHL'},
 {id:'palawan',name:'Palawan',ru:'Палаван',owner:'PHL',ownerName:'Philippines',lon:118.74,lat:9.74,area:28,people:2600,soil:.85,water:.87,forest:.79,ore:.72,coal:.12,oil:.19,climate:'Monsoon tropical',climateRu:'Муссонный тропический',port:.76,risk:.37,cost:2650000,hub:'JPN'},
 {id:'tasmania',name:'Tasmania',ru:'Тасмания',owner:'AUS',ownerName:'Australia',lon:146.82,lat:-42.08,area:30,people:1850,soil:.79,water:.85,forest:.89,ore:.69,coal:.55,oil:.07,climate:'Temperate maritime',climateRu:'Умеренный морской',port:.88,risk:.11,cost:3500000,hub:'AUS'},
 {id:'fogo',name:'Fogo',ru:'Фогу',owner:'CPV',ownerName:'Cabo Verde',lon:-24.40,lat:14.94,area:20,people:1700,soil:.67,water:.47,forest:.26,ore:.25,coal:.03,oil:.02,climate:'Semi-arid',climateRu:'Полузасушливый',port:.62,risk:.20,cost:1550000,hub:'GBR'},
 {id:'borneo',name:'Sabah coast',ru:'Побережье Сабаха',owner:'MYS',ownerName:'Malaysia',lon:116.12,lat:6.02,area:26,people:2500,soil:.83,water:.88,forest:.9,ore:.25,coal:.14,oil:.58,climate:'Equatorial',climateRu:'Экваториальный',port:.85,risk:.27,cost:2900000,hub:'JPN'}
];
export const PARTNERS=[
 {id:'GBR',name:'United Kingdom',ru:'Великобритания',lon:-1.4,lat:50.9,scale:1.15,industry:1.2,food:.8,energy:.65,strategy:'trade'},
 {id:'DEU',name:'Germany',ru:'Германия',lon:9.96,lat:53.55,scale:1.25,industry:1.4,food:.85,energy:.45,strategy:'industry'},
 {id:'USA',name:'United States',ru:'США',lon:-74.0,lat:40.7,scale:1.65,industry:1.25,food:1.4,energy:1.4,strategy:'security'},
 {id:'CHL',name:'Chile',ru:'Чили',lon:-71.62,lat:-33.04,scale:.65,industry:.8,food:.83,energy:.6,strategy:'trade'},
 {id:'ZAF',name:'South Africa',ru:'ЮАР',lon:18.42,lat:-33.91,scale:.72,industry:.9,food:1,energy:1.25,strategy:'trade'},
 {id:'IND',name:'India',ru:'Индия',lon:72.82,lat:18.95,scale:1.45,industry:1.1,food:1.4,energy:.65,strategy:'industry'},
 {id:'JPN',name:'Japan',ru:'Япония',lon:139.76,lat:35.68,scale:1.2,industry:1.5,food:.6,energy:.3,strategy:'security'},
 {id:'AUS',name:'Australia',ru:'Австралия',lon:151.21,lat:-33.86,scale:.9,industry:.9,food:1.5,energy:1.5,strategy:'trade'},
 {id:'BRA',name:'Brazil',ru:'Бразилия',lon:-46.32,lat:-23.96,scale:1.05,industry:.9,food:1.5,energy:1.15,strategy:'trade'},
 {id:'CHN',name:'China',ru:'Китай',lon:121.47,lat:31.23,scale:1.85,industry:1.6,food:1,energy:.8,strategy:'industry'}
];
export const BUILDINGS={
 farm:{ru:'Ферма',en:'Farm',cost:55000,months:3,jobs:75,materials:{boards:25,equipment:3},upkeep:650,descRu:'Урожай два раза в год; зависит от почвы и воды.',desc:'Two seasonal harvests; soil and water matter.'},
 mill:{ru:'Мельница',en:'Mill',cost:45000,months:2,jobs:22,materials:{boards:12,equipment:4},upkeep:500,recipe:{in:{wheat:1,fuel:.015},out:{flour:.78},rate:125}},
 bakery:{ru:'Пекарня',en:'Bakery',cost:45000,months:2,jobs:28,materials:{boards:12,equipment:3},upkeep:500,recipe:{in:{flour:1,fuel:.04},out:{bread:1.15},rate:95}},
 forestry:{ru:'Лесозаготовка',en:'Forestry',cost:42000,months:3,jobs:35,materials:{boards:12,equipment:3},upkeep:500,descRu:'Ограничена запасом леса и его восстановлением.',desc:'Limited by forest reserves and regrowth.'},
 sawmill:{ru:'Лесопилка',en:'Sawmill',cost:48000,months:2,jobs:25,materials:{boards:15,equipment:4},upkeep:500,recipe:{in:{timber:1,fuel:.02},out:{boards:.65},rate:120}},
 mine:{ru:'Рудник',en:'Iron mine',cost:80000,months:4,jobs:45,materials:{boards:30,steel:12,equipment:8},upkeep:950,descRu:'Руда из конечного месторождения.',desc:'Ore from a finite deposit.'},
 coalMine:{ru:'Угольная шахта',en:'Coal mine',cost:75000,months:4,jobs:45,materials:{boards:25,steel:10,equipment:7},upkeep:950,descRu:'Конечные залежи угля.',desc:'Finite coal reserves.'},
 steelworks:{ru:'Металлургия',en:'Steelworks',cost:125000,months:5,jobs:65,materials:{boards:25,steel:20,equipment:12},upkeep:1500,recipe:{in:{ore:1.6,coal:.7,fuel:.03},out:{steel:1},rate:60}},
 factory:{ru:'Машиностроение',en:'Machine works',cost:145000,months:5,jobs:55,materials:{boards:20,steel:30,equipment:12},upkeep:1600,recipe:{in:{steel:1.2,fuel:.12},out:{equipment:.8},rate:36}},
 oilfield:{ru:'Нефтепромысел',en:'Oilfield',cost:115000,months:5,jobs:40,materials:{steel:30,equipment:12},upkeep:1600,descRu:'Добыча конечных залежей нефти.',desc:'Extracts finite oil reserves.'},
 refinery:{ru:'НПЗ',en:'Refinery',cost:130000,months:5,jobs:45,materials:{boards:20,steel:30,equipment:12},upkeep:1400,recipe:{in:{oil:1,fuel:.02},out:{fuel:.86},rate:90}},
 port:{ru:'Порт',en:'Port',cost:140000,months:5,jobs:45,materials:{boards:60,steel:20,equipment:8},upkeep:1800,descRu:'+ грузовая пропускная способность.',desc:'Adds cargo throughput.'},
 warehouse:{ru:'Склад',en:'Warehouse',cost:48000,months:2,jobs:12,materials:{boards:40,steel:5},upkeep:400,descRu:'+1500 т вместимости.',desc:'+1500 t storage.'},
 housing:{ru:'Жильё',en:'Housing',cost:85000,months:4,jobs:8,materials:{boards:50,steel:12},upkeep:400,descRu:'+600 мест проживания.',desc:'+600 housing places.'},
 school:{ru:'Школа',en:'School',cost:70000,months:4,jobs:30,materials:{boards:35,steel:8,equipment:3},upkeep:800,descRu:'Обучение граждан при действующем законе.',desc:'Educates citizens under an enacted law.'},
 power:{ru:'Электростанция',en:'Power plant',cost:95000,months:4,jobs:22,materials:{steel:20,equipment:8},upkeep:900,descRu:'Производит энергию из топлива.',desc:'Converts fuel into electricity.'},
 water:{ru:'Водоснабжение',en:'Waterworks',cost:60000,months:3,jobs:16,materials:{boards:15,steel:10,equipment:4},upkeep:600,descRu:'Повышает доступность пресной воды.',desc:'Increases freshwater throughput.'}
};
export const METHODS={treaty:{ru:'Договор о независимости',en:'Independence treaty',factor:1,status:'sovereign',recognized:true},lease:{ru:'Долгосрочная аренда',en:'Long lease',factor:.38,status:'lease',recognized:false},autonomy:{ru:'Автономия',en:'Autonomy',factor:.55,status:'autonomy',recognized:false},declare:{ru:'Одностороннее провозглашение',en:'Unilateral declaration',factor:.18,status:'disputed',recognized:false}};
export const LAWS={education:{ru:'Всеобщее образование',en:'Universal education',debate:3,implement:6,cost:12000},migration:{ru:'Открытая миграция',en:'Open immigration',debate:2,implement:3,cost:8000},industry:{ru:'Промышленная политика',en:'Industrial policy',debate:3,implement:4,cost:10000},welfare:{ru:'Социальная защита',en:'Social security',debate:3,implement:4,cost:9000}};
export function distance(a,b){const r=Math.PI/180,dlat=(b.lat-a.lat)*r,dlon=(b.lon-a.lon)*r;const q=Math.sin(dlat/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dlon/2)**2;return 6371*2*Math.asin(Math.min(1,Math.sqrt(q)));}
