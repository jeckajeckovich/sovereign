import {GOODS as OLD_GOODS,BUILDINGS as OLD_BUILDINGS,START_YEAR,SITES} from './scenario.mjs';
export {START_YEAR,SITES};
const good=(ru,en,price,spoil=0,unit='t')=>({ru,en,price,spoil,unit});
export const GOODS={...OLD_GOODS,rice:good('Рис','Rice',480,.012),vegetables:good('Овощи','Vegetables',620,.15),fish:good('Рыба','Fish',1600,.18),water:good('Пресная вода','Fresh water',2,0,'t ≈ m³'),stone:good('Камень','Stone',32),copper:good('Медная руда','Copper ore',580),cement:good('Цемент','Cement',160,.003),fertilizer:good('Удобрения','Fertilizer',460,.001),electronics:good('Электроника','Electronics',17000,.002),medicine:good('Медикаменты','Medicines',22000,.008),arms:good('Вооружение','Arms',9000),ammo:good('Боеприпасы','Ammunition',4100)};
const b=(ru,en,cost,months,jobs,upkeep,materials,recipe,skill=0)=>({ru,en,cost,months,jobs,upkeep,materials,recipe,skill});
export const BUILDINGS={...OLD_BUILDINGS,
 riceFarm:b('Рисовое хозяйство','Rice farm',66000,4,70,800,{boards:20,equipment:5},null),
 garden:b('Овощеводство','Market garden',48000,3,45,550,{boards:20,equipment:3},null),
 fishery:b('Рыболовство','Fishery',95000,4,35,1200,{boards:25,steel:10,equipment:5},null),
 quarry:b('Каменоломня','Quarry',80000,4,45,1000,{boards:20,equipment:8,steel:8},null),
 copperMine:b('Медный рудник','Copper mine',130000,5,60,1600,{boards:25,steel:25,equipment:12},null),
 cementWorks:b('Цементный завод','Cement works',125000,5,55,1300,{boards:20,steel:15,equipment:10},{in:{stone:1.3,coal:.1,fuel:.02,water:.15},out:{cement:1},rate:140}),
 fertilizerWorks:b('Удобрения','Fertilizer plant',145000,5,55,1450,{boards:20,steel:25,equipment:12},{in:{oil:.35,coal:.2,water:.2,fuel:.03},out:{fertilizer:1},rate:90},.12),
 electronicsWorks:b('Электроника','Electronics plant',340000,8,160,2800,{steel:45,equipment:30,boards:25},{in:{copper:.6,steel:.25,equipment:.08,fuel:.06,water:.2},out:{electronics:.7},rate:42},.4),
 pharma:b('Фармацевтика','Pharmaceutical plant',310000,7,140,2500,{steel:40,equipment:28,boards:25},{in:{oil:.4,equipment:.04,water:1,fuel:.04},out:{medicine:.4},rate:35},.42),
 armsWorks:b('Оружейный завод','Arms factory',220000,6,75,2200,{steel:35,equipment:15},{in:{steel:1.1,equipment:.12,fuel:.08},out:{arms:1},rate:24},.22),
 ammoWorks:b('Боеприпасы','Ammunition plant',145000,5,50,1300,{steel:25,equipment:10},{in:{steel:.8,copper:.2,coal:.2,fuel:.04},out:{ammo:1},rate:36},.16),
 solar:b('Солнечная электростанция','Solar plant',170000,5,12,1200,{steel:25,equipment:20,boards:10},null),
 clinic:b('Больница','Hospital',140000,5,48,1800,{boards:50,steel:20,equipment:10},null),
 university:b('Университет','University',220000,6,65,2400,{boards:50,steel:30,equipment:15},null),
 office:b('Центр услуг','Service center',150000,4,120,1500,{boards:30,steel:12,equipment:16},null,.25),
 research:b('НИИ','Research institute',270000,6,90,2200,{steel:30,equipment:28,boards:25},null,.5),
 treatment:b('Очистные сооружения','Water treatment',64000,4,18,750,{boards:8,steel:6,equipment:3},null),
 recycling:b('Сортировка отходов','Recycling yard',46000,3,14,550,{boards:12,steel:4,equipment:2},null),
 bridge:b('Мост','Bridge',165000,6,12,1700,{stone:80,steel:45,cement:35},null),
 road:b('Транспортный узел','Road hub',90000,3,20,900,{stone:100,cement:30,equipment:4},null)
};
export const CROPS={wheat:{building:'farm',yield:1100,length:4,seasonN:[3,7],seasonS:[9,1],water:.18,seed:.035},rice:{building:'riceFarm',yield:950,length:5,seasonN:[4,7],seasonS:[10,1],water:.65,seed:.04},vegetables:{building:'garden',yield:260,length:2,seasonN:[3,6,9],seasonS:[9,12,3],water:.25,seed:.015}};
export const FOOD={bread:1,flour:.8,wheat:.65,rice:.85,vegetables:.5,fish:1.2};
export const FINAL_NEED={wheat:.005,flour:.002,bread:.011,timber:.001,boards:.003,ore:.0001,coal:.002,steel:.001,equipment:.0004,oil:.0001,fuel:.009,rice:.003,vegetables:.004,fish:.002,water:2,stone:.006,copper:.0002,cement:.002,fertilizer:.0008,electronics:.00012,medicine:.00008,arms:.00003,ammo:.00003};
export const RAW={wheat:.068,timber:.012,ore:.012,coal:.012,oil:.032,rice:.04,vegetables:.02,fish:.009,water:4,stone:.018,copper:.003};
export const PROCESSING={flour:{in:{wheat:1},out:.78},bread:{in:{flour:1},out:1.15},boards:{in:{timber:1},out:.65},steel:{in:{ore:1.6,coal:.7},out:1},equipment:{in:{steel:1.2},out:.8},fuel:{in:{oil:1},out:.86},cement:{in:{stone:1.3,coal:.1},out:1},fertilizer:{in:{oil:.35,coal:.2},out:1},electronics:{in:{copper:.6,steel:.25,equipment:.08},out:.7},medicine:{in:{oil:.4,equipment:.04},out:.4},arms:{in:{steel:1.1,equipment:.12},out:1},ammo:{in:{steel:.8,copper:.2,coal:.2},out:1}};
export const FINITE=['ore','coal','oil','stone','copper'];
export const GOVERNMENTS={parliamentary:{ru:'Парламентская республика',en:'Parliamentary republic',delay:2,accountability:.85},presidential:{ru:'Президентская республика',en:'Presidential republic',delay:1,accountability:.72},monarchy:{ru:'Конституционная монархия',en:'Constitutional monarchy',delay:2,accountability:.8},administration:{ru:'Переходная администрация',en:'Transitional administration',delay:0,accountability:.48}};
BUILDINGS.hotel=b('Гостиничный комплекс','Hotel complex',180000,5,90,1800,{boards:35,steel:20,equipment:12},null,.12);
