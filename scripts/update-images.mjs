import fs from 'node:fs';

const path = 'server/src/data/aircraft.js';
let s = fs.readFileSync(path, 'utf8');

const images = {
  a320neo: 'https://commons.wikimedia.org/wiki/Special:FilePath/IndiGo_Airbus_A320neo_F-WWDG_(to_VT-ITI)_(28915135713).jpg?width=900',
  a350: 'https://commons.wikimedia.org/wiki/Special:FilePath/Airbus_A350-941_F-WWCF_MSN002_ILA_Berlin_2016_17.jpg?width=900',
  b787: 'https://commons.wikimedia.org/wiki/Special:FilePath/Boeing_787_N1015B_ANA_Airlines_(27611880663)_(cropped).jpg?width=900',
  b737: 'https://commons.wikimedia.org/wiki/Special:FilePath/Boeing_737-8AS(w)_‘EI-DPP’_Ryanair_(24812885272).jpg?width=900',
  b777: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cathay_Pacific_Boeing_777-200;_B-HNL@HKG;04.08.2011_615pc_(6207433323).jpg?width=900',
  e190: 'https://commons.wikimedia.org/wiki/Special:FilePath/Embraer_190-100IGW,_Air_France_-_Regional_Airlines_JP7623280.jpg?width=900',
  atr72: 'https://commons.wikimedia.org/wiki/Special:FilePath/ATR_72-600_-_50505204912.jpg?width=900',
  concorde: 'https://commons.wikimedia.org/wiki/Special:FilePath/British_Airways_Concorde_G-BOAC_03.jpg?width=900',

  f16: 'https://commons.wikimedia.org/wiki/Special:FilePath/F-16_June_2008.jpg?width=900',
  f22: 'https://commons.wikimedia.org/wiki/Special:FilePath/Lockheed_Martin_F-22A_Raptor_JSOH.jpg?width=900',
  f35: 'https://commons.wikimedia.org/wiki/Special:FilePath/F-35A_flight_(cropped).jpg?width=900',
  su57: 'https://commons.wikimedia.org/wiki/Special:FilePath/Sukhoi_Design_Bureau,_054,_Sukhoi_Su-57_(49581306132).jpg?width=900',
  tejas: 'https://commons.wikimedia.org/wiki/Special:FilePath/Light_Combat_Aircraft.JPG?width=900',
  rafale: 'https://commons.wikimedia.org/wiki/Special:FilePath/Rafale_-_RIAT_2009_(3751416421).jpg?width=900',
  typhoon: 'https://commons.wikimedia.org/wiki/Special:FilePath/RAF_Eurofighter_EF-2000_Typhoon_F2_Lofting-1.jpg?width=900',
  mirage2000: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mirage_2000C_in-flight_2_(cropped).jpg?width=900',

  c17: 'https://commons.wikimedia.org/wiki/Special:FilePath/C-17_test_sortie.jpg?width=900',
  a400m: 'https://commons.wikimedia.org/wiki/Special:FilePath/German_Air_Force_Airbus_A400M_(out_cropped).jpg?width=900',
  c130j: 'https://commons.wikimedia.org/wiki/Special:FilePath/C-130J_135th_AS_Maryland_ANG_in_flight.jpg?width=900',
  an124: 'https://commons.wikimedia.org/wiki/Special:FilePath/UR-82008_-_Antonov_An-124-100M_Ruslan_-_Antonov_Design_Bureau_-_VGHS.jpg?width=900',
  il76: 'https://commons.wikimedia.org/wiki/Special:FilePath/Ilyushin_IL-76MD_-_Ukrainian_Air_Force_-_76683_(48367735331_cropped).jpg?width=900',
  b747f: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cargolux_Boeing_747-8F_Haafke.jpg?width=900',

  cessna172: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cessna_172S_Skyhawk_SP,_Private_JP6817606.jpg?width=900',
  pa28: 'https://commons.wikimedia.org/wiki/Special:FilePath/Piper_PA-28-140_Cherokee_AN1051615.jpg?width=900',
  sr22: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cirrus_SR22_(N183CK).jpg?width=900',
  da40: 'https://commons.wikimedia.org/wiki/Special:FilePath/Diamond_DA40_(8736184864).jpg?width=900',
  mooney: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mooney.m20j.g-muni.arp.jpg?width=900',

  bell206: 'https://commons.wikimedia.org/wiki/Special:FilePath/LAPD_Bell_206_Jetranger.jpg?width=900',
  ah64: 'https://commons.wikimedia.org/wiki/Special:FilePath/AH-64D_Apache_Longbow.jpg?width=900',
  uh60: 'https://commons.wikimedia.org/wiki/Special:FilePath/UH-60_2nd_Squadron,_2nd_Cavalry_Regiment_(cropped).jpg?width=900',
  ec225: 'https://commons.wikimedia.org/wiki/Special:FilePath/EC-225_Super_Puma_(cropped).jpg?width=900',
  md500: 'https://commons.wikimedia.org/wiki/Special:FilePath/Md_helicopters_md-500e_g-sscl_arp.jpg?width=900',

  mq9: 'https://commons.wikimedia.org/wiki/Special:FilePath/MQ-9_Reaper_UAV_(cropped).jpg?width=900',
  globalhawk: 'https://commons.wikimedia.org/wiki/Special:FilePath/Global_Hawk_1.jpg?width=900',
  predator: 'https://commons.wikimedia.org/wiki/Special:FilePath/MQ-1_Predator_unmanned_aircraft.jpg?width=900',
  wingloong: 'https://commons.wikimedia.org/wiki/Special:FilePath/Wing_Loong_II_fron_view.jpg?width=900',
  x47b: 'https://commons.wikimedia.org/wiki/Special:FilePath/X-47B_operating_in_the_Atlantic_Test_Range_(modified).jpg?width=900',

  g650: 'https://commons.wikimedia.org/wiki/Special:FilePath/Gulfstream_GVI_(G650)_N652GD_(8378077006).jpg?width=900',
  global7500: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bombardier_Global_7500_on_static_display,_EBACE_2018,_Le_Grand-Saconnex_(BL7C0578).jpg?width=900',
  citationx: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cessna_750_Citation_X_AN1861162.jpg?width=900',

  t6: 'https://commons.wikimedia.org/wiki/Special:FilePath/T-6A_Texan_II.jpg?width=900',
  pc21: 'https://commons.wikimedia.org/wiki/Special:FilePath/Pilatus_PC-21_(6240584728).jpg?width=900',
  l39: 'https://commons.wikimedia.org/wiki/Special:FilePath/Aero_L-39C_Albatros,_Czech_Republic_-_Air_Force_AN1705130.jpg?width=900',

  at802: 'https://commons.wikimedia.org/wiki/Special:FilePath/Air_Tractor_AT-802_(N804MA).jpg?width=900',
  thrush: 'https://commons.wikimedia.org/wiki/Special:FilePath/Thrush_S2R-34_Turbo_Thrush_AN1623782.jpg?width=900',

  sr71: 'https://commons.wikimedia.org/wiki/Special:FilePath/Lockheed_SR-71_Blackbird.jpg?width=900',
  x59: 'https://commons.wikimedia.org/wiki/Special:FilePath/Low-Boom_Flight_Demonstration_aircraft.jpg?width=900',
  wb57: 'https://commons.wikimedia.org/wiki/Special:FilePath/NASA_WB-57F_(NASA_928)_in_flight.jpg?width=900',
};

for (const [id, url] of Object.entries(images)) {
  const re = new RegExp(`(id: '${id}',[\\s\\S]*?image: )[^,\\n]+`);
  if (!re.test(s)) { console.log('MISS', id); continue; }
  s = s.replace(re, `$1'${url}'`);
}
fs.writeFileSync(path, s);
console.log('updated', Object.keys(images).length);