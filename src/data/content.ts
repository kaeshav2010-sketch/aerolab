export type Aircraft = {
  id: string
  name: string
  category: 'Commercial' | 'Military' | 'Cargo' | 'General Aviation' | 'Helicopter' | 'UAV' | 'Business' | 'Trainer' | 'Agricultural' | 'Research'
  manufacturer: string
  role: string
  engine: string
  engineType?: string
  engineCount?: number
  speed: string
  range: string
  image: string
  description: string
  highlights: string[]
  features?: string[]
}

export const categories = ['All', 'Commercial', 'Military', 'Cargo', 'General Aviation', 'Helicopter', 'UAV', 'Business', 'Trainer', 'Agricultural', 'Research'] as const

export const aircraft: Aircraft[] = [
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "narrow body",
      "airbus",
      "a320",
      "neo",
      "fly-by-wire",
      "winglets",
      "efficient"
    ],
    "id": "a320neo",
    "name": "Airbus A320neo",
    "category": "Commercial",
    "manufacturer": "Airbus",
    "role": "Narrow-body airliner",
    "engine": "2 x CFM LEAP-1A / PW1100G high-bypass turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.78 (840 km/h)",
    "range": "6,300 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/IndiGo_Airbus_A320neo_F-WWDG_(to_VT-ITI)_(28915135713).jpg?width=900",
    "description": "A modern short-to-medium haul airliner known for high-bypass turbofan efficiency, winglet vortex control, and fly-by-wire control.",
    "highlights": [
      "High-bypass turbofan flow",
      "Winglet vortex control",
      "Fly-by-wire pitch response"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "wide body",
      "composite",
      "long haul",
      "airbus",
      "a350",
      "efficient"
    ],
    "id": "a350",
    "name": "Airbus A350-900",
    "category": "Commercial",
    "manufacturer": "Airbus",
    "role": "Long-haul wide-body airliner",
    "engine": "2 x Rolls-Royce Trent XWB high-bypass turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.85 (903 km/h)",
    "range": "15,000 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Airbus_A350-941_F-WWCF_MSN002_ILA_Berlin_2016_17.jpg?width=900",
    "description": "A composite long-haul airliner useful for studying high-aspect wings, laminar flow, and very high-bypass propulsion.",
    "highlights": [
      "Composite wing flex",
      "High-bypass Trent XWB",
      "Long-range cruise L/D"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "wide body",
      "composite",
      "dreamliner",
      "boeing",
      "787",
      "efficient"
    ],
    "id": "b787",
    "name": "Boeing 787 Dreamliner",
    "category": "Commercial",
    "manufacturer": "Boeing",
    "role": "Long-haul wide-body airliner",
    "engine": "2 x GEnx / Trent 1000 high-bypass turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.85 (903 km/h)",
    "range": "13,620 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Boeing_787_N1015B_ANA_Airlines_(27611880663)_(cropped).jpg?width=900",
    "description": "A composite wide-body optimized for aerodynamic efficiency and high-altitude cruise, ideal for lift-to-drag studies.",
    "highlights": [
      "Composite flexible wing",
      "Laminar flow optimization",
      "Efficient cruise L/D"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "narrow body",
      "boeing",
      "737",
      "commercial",
      "cfm56"
    ],
    "id": "b737",
    "name": "Boeing 737-800",
    "category": "Commercial",
    "manufacturer": "Boeing",
    "role": "Narrow-body airliner",
    "engine": "2 x CFM56-7B high-bypass turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.79 (842 km/h)",
    "range": "5,436 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Boeing_737-8AS(w)_‘EI-DPP’_Ryanair_(24812885272).jpg?width=900",
    "description": "A widely used narrow-body airliner demonstrating classic turbofan propulsion and short/medium-haul wing lift.",
    "highlights": [
      "Reliable CFM56 turbofan",
      "Short/medium haul workhorse",
      "High cycle efficiency"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "wide body",
      "boeing",
      "777",
      "ge90",
      "heavy",
      "long haul"
    ],
    "id": "b777",
    "name": "Boeing 777-300ER",
    "category": "Commercial",
    "manufacturer": "Boeing",
    "role": "Wide-body airliner",
    "engine": "2 x GE90 high-bypass turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.84 (905 km/h)",
    "range": "13,650 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Cathay_Pacific_Boeing_777-200;_B-HNL@HKG;04.08.2011_615pc_(6207433323).jpg?width=900",
    "description": "A heavy wide-body with extremely large fans, useful for studying thrust, bypass ratio, and long-range efficiency.",
    "highlights": [
      "GE90 large fan",
      "High bypass ratio",
      "Heavy-lift wing"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "regional jet",
      "embraer",
      "e190",
      "commercial"
    ],
    "id": "e190",
    "name": "Embraer E190",
    "category": "Commercial",
    "manufacturer": "Embraer",
    "role": "Regional jet",
    "engine": "2 x GE CF34-10E turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.82 (895 km/h)",
    "range": "4,500 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Embraer_190-100IGW,_Air_France_-_Regional_Airlines_JP7623280.jpg?width=900",
    "description": "A regional jet showing efficient small turbofans and high-cycle operations for short routes.",
    "highlights": [
      "Regional turbofan efficiency",
      "High-cycle operation",
      "Straight wing cruise"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "turboprop",
      "regional",
      "atr",
      "propeller",
      "commuter"
    ],
    "id": "atr72",
    "name": "ATR 72-600",
    "category": "Commercial",
    "manufacturer": "ATR",
    "role": "Regional turboprop airliner",
    "engine": "2 x PW127M turboprop",
    "engineType": "turboprop",
    "speed": "510 km/h",
    "range": "1,528 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/ATR_72-600_-_50505204912.jpg?width=900",
    "description": "A regional turboprop highlighting propeller-driven thrust, low-speed cruise efficiency, and high-wing stability.",
    "highlights": [
      "Turboprop propulsion",
      "Efficient regional cruise",
      "High-wing stability"
    ]
  },
  {
    "engineCount": 4,
    "features": [
      "four engine",
      "supersonic",
      "concorde",
      "afterburner",
      "delta wing",
      "transport"
    ],
    "id": "concorde",
    "name": "Concorde",
    "category": "Commercial",
    "manufacturer": "Aérospatiale / BAC",
    "role": "Supersonic transport",
    "engine": "4 x Olympus 593 turbojet with afterburning",
    "engineType": "turbojet-afterburning",
    "speed": "Mach 2.04 (2,180 km/h)",
    "range": "7,250 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/British_Airways_Concorde_G-BOAC_03.jpg?width=900",
    "description": "A supersonic transport that demonstrates wave drag, variable-geometry intakes, and afterburning turbojet thrust.",
    "highlights": [
      "Supersonic wave drag",
      "Variable intake geometry",
      "Afterburning turbojet"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "fighter",
      "supersonic",
      "afterburner",
      "military",
      "f-16",
      "falcon",
      "jet"
    ],
    "id": "f16",
    "name": "F-16 Fighting Falcon",
    "category": "Military",
    "manufacturer": "Lockheed Martin",
    "role": "Multirole fighter",
    "engine": "1 x F100 / F110 afterburning turbofan",
    "engineType": "afterburning-turbofan",
    "speed": "Mach 2.0+ (2,120 km/h)",
    "range": "4,220 km (ferry)",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/F-16_June_2008.jpg?width=900",
    "description": "A lightweight fighter demonstrating supersonic airflow, high thrust-to-weight ratio, and vortex lift at high AoA.",
    "highlights": [
      "Supersonic inlet flow",
      "Thrust-to-weight > 1",
      "Vortex lift at high AoA"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "stealth",
      "fighter",
      "f-22",
      "raptor",
      "thrust vectoring",
      "supersonic"
    ],
    "id": "f22",
    "name": "Lockheed Martin F-22 Raptor",
    "category": "Military",
    "manufacturer": "Lockheed Martin",
    "role": "Stealth air superiority fighter",
    "engine": "2 x Pratt & Whitney F119 afterburning turbofan",
    "engineType": "afterburning-turbofan",
    "speed": "Mach 2.25 (2,410 km/h)",
    "range": "3,200 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Lockheed_Martin_F-22A_Raptor_JSOH.jpg?width=900",
    "description": "A stealth fighter demonstrating thrust vectoring, supercruise, and low-observable shaping.",
    "highlights": [
      "Thrust vectoring",
      "Supercruise",
      "Low-observable shaping"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "stealth",
      "fighter",
      "f-35",
      "lightning",
      "supersonic"
    ],
    "id": "f35",
    "name": "Lockheed Martin F-35 Lightning II",
    "category": "Military",
    "manufacturer": "Lockheed Martin",
    "role": "Stealth multirole fighter",
    "engine": "1 x Pratt & Whitney F135 afterburning turbofan",
    "engineType": "afterburning-turbofan",
    "speed": "Mach 1.6 (1,930 km/h)",
    "range": "2,220 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/F-35A_flight_(cropped).jpg?width=900",
    "description": "A stealth multirole fighter useful for studying sensor fusion, diversified propulsion, and supersonic inlet design.",
    "highlights": [
      "Stealth shaping",
      "High-thrust single engine",
      "Advanced inlet design"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "stealth",
      "fighter",
      "su-57",
      "afterburner",
      "thrust vectoring",
      "supersonic"
    ],
    "id": "su57",
    "name": "Sukhoi Su-57",
    "category": "Military",
    "manufacturer": "Sukhoi",
    "role": "Stealth multirole fighter",
    "engine": "2 x AL-41F1 afterburning turbofan",
    "engineType": "afterburning-turbofan",
    "speed": "Mach 2.0 (2,135 km/h)",
    "range": "3,500 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Sukhoi_Design_Bureau,_054,_Sukhoi_Su-57_(49581306132).jpg?width=900",
    "description": "A twin-engine stealth fighter emphasizing thrust vectoring, supermaneuverability, and supersonic performance.",
    "highlights": [
      "Twin afterburning engines",
      "Supermaneuverability",
      "Low-observable shaping"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "delta wing",
      "fighter",
      "indian",
      "hal",
      "tejas",
      "lca",
      "afterburner",
      "supersonic"
    ],
    "id": "tejas",
    "name": "HAL Tejas",
    "category": "Military",
    "manufacturer": "HAL",
    "role": "Light combat aircraft",
    "engine": "1 x GE F404-IN20 afterburning turbofan",
    "engineType": "afterburning-turbofan",
    "speed": "Mach 1.8 (1,980 km/h)",
    "range": "3,000 km (ferry)",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Light_Combat_Aircraft.JPG?width=900",
    "description": "A delta-wing light combat aircraft useful for studying delta lift, relaxed stability, and compact afterburner flow.",
    "highlights": [
      "Delta wing aerodynamics",
      "Relaxed stability",
      "Compact afterburner flow"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "delta wing",
      "canard",
      "fighter",
      "rafale",
      "dassault",
      "supersonic"
    ],
    "id": "rafale",
    "name": "Dassault Rafale",
    "category": "Military",
    "manufacturer": "Dassault",
    "role": "Omnirole fighter",
    "engine": "2 x Snecma M88 afterburning turbofan",
    "engineType": "afterburning-turbofan",
    "speed": "Mach 1.8 (1,912 km/h)",
    "range": "3,700 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Rafale_-_RIAT_2009_(3751416421).jpg?width=900",
    "description": "A delta-canard omnirole fighter demonstrating close-coupled canards, high AoA control, and twin-engine thrust.",
    "highlights": [
      "Delta-canard layout",
      "High AoA control",
      "Twin-engine thrust"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "delta wing",
      "canard",
      "fighter",
      "typhoon",
      "eurofighter",
      "supersonic"
    ],
    "id": "typhoon",
    "name": "Eurofighter Typhoon",
    "category": "Military",
    "manufacturer": "Eurofighter",
    "role": "Multirole fighter",
    "engine": "2 x Eurojet EJ200 afterburning turbofan",
    "engineType": "afterburning-turbofan",
    "speed": "Mach 2.0 (2,120 km/h)",
    "range": "3,800 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/RAF_Eurofighter_EF-2000_Typhoon_F2_Lofting-1.jpg?width=900",
    "description": "A delta-canard fighter useful for studying unstable configurations, fly-by-wire control, and supersonic acceleration.",
    "highlights": [
      "Delta-canard instability",
      "Fly-by-wire stability",
      "Supersonic acceleration"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "delta wing",
      "fighter",
      "mirage",
      "dassault",
      "afterburner",
      "supersonic"
    ],
    "id": "mirage2000",
    "name": "Dassault Mirage 2000",
    "category": "Military",
    "manufacturer": "Dassault",
    "role": "Multirole fighter",
    "engine": "1 x Snecma M53 turbojet with afterburning",
    "engineType": "turbojet-afterburning",
    "speed": "Mach 2.2 (2,336 km/h)",
    "range": "3,300 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Mirage_2000C_in-flight_2_(cropped).jpg?width=900",
    "description": "A pure delta-wing fighter demonstrating vortex lift, high-speed intake behavior, and turbojet afterburning.",
    "highlights": [
      "Pure delta wing",
      "Vortex lift",
      "Turbojet afterburner"
    ]
  },
  {
    "engineCount": 4,
    "features": [
      "four engine",
      "cargo",
      "military transport",
      "c-17",
      "globemaster",
      "heavy lift",
      "turbofan"
    ],
    "id": "c17",
    "name": "Boeing C-17 Globemaster III",
    "category": "Cargo",
    "manufacturer": "Boeing",
    "role": "Strategic airlifter",
    "engine": "4 x F117-PW-100 high-bypass turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.74 (829 km/h)",
    "range": "4,480 km (loaded)",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/C-17_test_sortie.jpg?width=900",
    "description": "A heavy-lift transport demonstrating high-lift systems, externally blown flaps, and multi-engine thrust balance.",
    "highlights": [
      "High-lift wing systems",
      "4-engine thrust balance",
      "Heavy payload lift"
    ]
  },
  {
    "engineCount": 4,
    "features": [
      "four engine",
      "turboprop",
      "cargo",
      "transport",
      "atlas",
      "a400m",
      "propeller",
      "military"
    ],
    "id": "a400m",
    "name": "Airbus A400M Atlas",
    "category": "Cargo",
    "manufacturer": "Airbus",
    "role": "Military transport",
    "engine": "4 x Europrop TP400-D6 turboprop",
    "engineType": "turboprop",
    "speed": "Mach 0.72 (780 km/h)",
    "range": "8,700 km (ferry)",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/German_Air_Force_Airbus_A400M_(out_cropped).jpg?width=900",
    "description": "A modern turboprop military transport with counter-rotating propellers, ideal for propeller slipstream and high-lift studies.",
    "highlights": [
      "Counter-rotating propellers",
      "Turboprop efficiency",
      "Tactical lift"
    ]
  },
  {
    "engineCount": 4,
    "features": [
      "four engine",
      "turboprop",
      "cargo",
      "c-130",
      "hercules",
      "tactical",
      "stol"
    ],
    "id": "c130j",
    "name": "Lockheed C-130J Super Hercules",
    "category": "Cargo",
    "manufacturer": "Lockheed Martin",
    "role": "Tactical airlifter",
    "engine": "4 x Rolls-Royce AE 2100D3 turboprop",
    "engineType": "turboprop",
    "speed": "592 km/h",
    "range": "5,250 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/C-130J_135th_AS_Maryland_ANG_in_flight.jpg?width=900",
    "description": "A rugged turboprop airlifter demonstrating short takeoff performance, prop-wash lift, and low-speed handling.",
    "highlights": [
      "Short takeoff/landing",
      "Prop-wash enhanced lift",
      "Turboprop reliability"
    ]
  },
  {
    "engineCount": 4,
    "features": [
      "four engine",
      "cargo",
      "heavy lift",
      "antonov",
      "an-124",
      "ruslan",
      "turbofan"
    ],
    "id": "an124",
    "name": "Antonov An-124 Ruslan",
    "category": "Cargo",
    "manufacturer": "Antonov",
    "role": "Strategic heavy airlifter",
    "engine": "4 x Lotarev D-18 high-bypass turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.7 (800 km/h)",
    "range": "12,000 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/UR-82008_-_Antonov_An-124-100M_Ruslan_-_Antonov_Design_Bureau_-_VGHS.jpg?width=900",
    "description": "One of the largest cargo aircraft, useful for studying very high lift requirements and multi-engine thrust management.",
    "highlights": [
      "Massive payload lift",
      "High-lift multiphase wings",
      "4-engine thrust"
    ]
  },
  {
    "engineCount": 4,
    "features": [
      "four engine",
      "cargo",
      "ilyushin",
      "il-76",
      "transport",
      "turbofan"
    ],
    "id": "il76",
    "name": "Ilyushin Il-76",
    "category": "Cargo",
    "manufacturer": "Ilyushin",
    "role": "Strategic airlifter",
    "engine": "4 x PS-90A high-bypass turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "850 km/h",
    "range": "5,000 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Ilyushin_IL-76MD_-_Ukrainian_Air_Force_-_76683_(48367735331_cropped).jpg?width=900",
    "description": "A rugged strategic transporter illustrating high-wing lift, four-engine redundancy, and rough-field operations.",
    "highlights": [
      "High-wing lift",
      "Rough-field performance",
      "Four-engine redundancy"
    ]
  },
  {
    "engineCount": 4,
    "features": [
      "four engine",
      "cargo",
      "boeing",
      "747",
      "freighter",
      "genx",
      "heavy"
    ],
    "id": "b747f",
    "name": "Boeing 747-8 Freighter",
    "category": "Cargo",
    "manufacturer": "Boeing",
    "role": "Freighter",
    "engine": "4 x GEnx-2B high-bypass turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.86 (920 km/h)",
    "range": "8,200 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Cargolux_Boeing_747-8F_Haafke.jpg?width=900",
    "description": "A large freighter demonstrating four-engine high-bypass efficiency and nose-loading cargo aerodynamics.",
    "highlights": [
      "Four high-bypass engines",
      "Large wing lift",
      "Freighter conversion aerodynamics"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "piston",
      "propeller",
      "trainer",
      "cessna",
      "172",
      "general aviation",
      "small plane"
    ],
    "id": "cessna172",
    "name": "Cessna 172 Skyhawk",
    "category": "General Aviation",
    "manufacturer": "Cessna",
    "role": "Training / utility aircraft",
    "engine": "1 x Lycoming IO-360 piston engine",
    "engineType": "piston-prop",
    "speed": "226 km/h",
    "range": "1,289 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Cessna_172S_Skyhawk_SP,_Private_JP6817606.jpg?width=900",
    "description": "The classic trainer, perfect for understanding basic lift/drag, propeller slipstream, and stable subsonic airflow.",
    "highlights": [
      "Propeller airflow",
      "Basic lift/drag balance",
      "Stable low-speed handling"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "piston",
      "propeller",
      "piper",
      "cherokee",
      "pa-28",
      "trainer"
    ],
    "id": "pa28",
    "name": "Piper PA-28 Cherokee",
    "category": "General Aviation",
    "manufacturer": "Piper",
    "role": "Trainer / personal aircraft",
    "engine": "1 x Lycoming O-320 piston engine",
    "engineType": "piston-prop",
    "speed": "230 km/h",
    "range": "1,100 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Piper_PA-28-140_Cherokee_AN1051615.jpg?width=900",
    "description": "A low-wing trainer useful for comparing low-wing versus high-wing lift behavior and propeller slipstream effects.",
    "highlights": [
      "Low-wing lift behavior",
      "Propeller slipstream",
      "Stable training response"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "piston",
      "propeller",
      "cirrus",
      "sr22",
      "composite",
      "personal"
    ],
    "id": "sr22",
    "name": "Cirrus SR22",
    "category": "General Aviation",
    "manufacturer": "Cirrus",
    "role": "High-performance personal aircraft",
    "engine": "1 x Continental IO-550 piston engine",
    "engineType": "piston-prop",
    "speed": "340 km/h",
    "range": "2,000 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Cirrus_SR22_(N183CK).jpg?width=900",
    "description": "A fast composite personal aircraft showing modern low-wing aerodynamics and whole-aircraft parachute recovery.",
    "highlights": [
      "Composite airframe",
      "High-speed piston cruise",
      "CAPS recovery system"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "piston",
      "propeller",
      "diamond",
      "da40",
      "trainer",
      "composite"
    ],
    "id": "da40",
    "name": "Diamond DA40",
    "category": "General Aviation",
    "manufacturer": "Diamond",
    "role": "Training aircraft",
    "engine": "1 x Lycoming IO-360 piston engine",
    "engineType": "piston-prop",
    "speed": "230 km/h",
    "range": "1,200 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Diamond_DA40_(8736184864).jpg?width=900",
    "description": "A composite trainer with excellent visibility, useful for studying low-speed lift and glide performance.",
    "highlights": [
      "Composite glider-like wing",
      "Excellent visibility",
      "Efficient glide"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "piston",
      "propeller",
      "mooney",
      "m20",
      "fast",
      "personal"
    ],
    "id": "mooney",
    "name": "Mooney M20",
    "category": "General Aviation",
    "manufacturer": "Mooney",
    "role": "High-speed personal aircraft",
    "engine": "1 x Lycoming IO-550 piston engine",
    "engineType": "piston-prop",
    "speed": "370 km/h",
    "range": "2,100 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Mooney.m20j.g-muni.arp.jpg?width=900",
    "description": "A fast piston aircraft demonstrating efficient streamlined airflow and high cruise speed for its power.",
    "highlights": [
      "Streamlined airflow",
      "High piston cruise speed",
      "Efficient wing loading"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "helicopter",
      "rotor",
      "turboshaft",
      "bell",
      "jet ranger",
      "vtol",
      "hover"
    ],
    "id": "bell206",
    "name": "Bell 206 JetRanger",
    "category": "Helicopter",
    "manufacturer": "Bell",
    "role": "Utility helicopter",
    "engine": "1 x Allison 250 turboshaft",
    "engineType": "turboshaft",
    "speed": "224 km/h",
    "range": "693 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/LAPD_Bell_206_Jetranger.jpg?width=900",
    "description": "A light helicopter illustrating rotor disk airflow, blade pitch control, and turboshaft power delivery.",
    "highlights": [
      "Rotor disk downwash",
      "Blade pitch mechanics",
      "Turboshaft power"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "helicopter",
      "rotor",
      "turboshaft",
      "apache",
      "ah-64",
      "attack",
      "military"
    ],
    "id": "ah64",
    "name": "Boeing AH-64 Apache",
    "category": "Helicopter",
    "manufacturer": "Boeing",
    "role": "Attack helicopter",
    "engine": "2 x General Electric T700 turboshaft",
    "engineType": "turboshaft",
    "speed": "293 km/h",
    "range": "480 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/AH-64D_Apache_Longbow.jpg?width=900",
    "description": "An attack helicopter demonstrating tandem rotor lift, high maneuverability, and turboshaft power management.",
    "highlights": [
      "Tandem rotor lift",
      "High maneuverability",
      "Turboshaft redundancy"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "helicopter",
      "rotor",
      "turboshaft",
      "black hawk",
      "uh-60",
      "sikorsky",
      "utility"
    ],
    "id": "uh60",
    "name": "Sikorsky UH-60 Black Hawk",
    "category": "Helicopter",
    "manufacturer": "Sikorsky",
    "role": "Utility helicopter",
    "engine": "2 x General Electric T700 turboshaft",
    "engineType": "turboshaft",
    "speed": "295 km/h",
    "range": "2,220 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/UH-60_2nd_Squadron,_2nd_Cavalry_Regiment_(cropped).jpg?width=900",
    "description": "A utility helicopter showing four-blade rotor lift, hover performance, and turbinepower transmission.",
    "highlights": [
      "Four-blade rotor",
      "Hover lift",
      "Turboshaft transmission"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "helicopter",
      "rotor",
      "turboshaft",
      "airbus",
      "h225",
      "ec225",
      "heavy"
    ],
    "id": "ec225",
    "name": "Airbus H225 (EC225)",
    "category": "Helicopter",
    "manufacturer": "Airbus",
    "role": "Heavy utility helicopter",
    "engine": "2 x Safran Makila turboshaft",
    "engineType": "turboshaft",
    "speed": "275 km/h",
    "range": "820 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/EC-225_Super_Puma_(cropped).jpg?width=900",
    "description": "A heavy helicopter demonstrating multi-blade rotor efficiency and offshore lift operations.",
    "highlights": [
      "Heavy rotor lift",
      "Offshore operations",
      "Turboshaft endurance"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "helicopter",
      "rotor",
      "turboshaft",
      "md 500",
      "light",
      "utility"
    ],
    "id": "md500",
    "name": "MD Helicopters MD 500",
    "category": "Helicopter",
    "manufacturer": "MD Helicopters",
    "role": "Light helicopter",
    "engine": "1 x Allison 250 turboshaft",
    "engineType": "turboshaft",
    "speed": "282 km/h",
    "range": "665 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Md_helicopters_md-500e_g-sscl_arp.jpg?width=900",
    "description": "A light helicopter useful for observing rotor blade pitch, fast low-altitude flight, and compact turboshaft power.",
    "highlights": [
      "Compact rotor system",
      "Fast light utility flight",
      "Turboshaft response"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "uav",
      "drone",
      "unmanned",
      "turboprop",
      "propeller",
      "mq-9",
      "reaper",
      "endurance"
    ],
    "id": "mq9",
    "name": "MQ-9 Reaper",
    "category": "UAV",
    "manufacturer": "General Atomics",
    "role": "MALE UAV",
    "engine": "1 x Honeywell TPE331 turboprop",
    "engineType": "turboprop",
    "speed": "482 km/h",
    "range": "1,900 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/MQ-9_Reaper_UAV_(cropped).jpg?width=900",
    "description": "A long-endurance UAV showing efficient propulsive airflow, high aspect-ratio wings, and endurance-focused aerodynamics.",
    "highlights": [
      "High aspect-ratio wing",
      "Endurance-optimized lift",
      "Turboprop efficiency"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "uav",
      "drone",
      "unmanned",
      "turbofan",
      "global hawk",
      "rq-4",
      "surveillance",
      "high altitude"
    ],
    "id": "globalhawk",
    "name": "Northrop Grumman RQ-4 Global Hawk",
    "category": "UAV",
    "manufacturer": "Northrop Grumman",
    "role": "High-altitude surveillance UAV",
    "engine": "1 x Rolls-Royce AE 3007 turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "570 km/h",
    "range": "22,000 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Global_Hawk_1.jpg?width=900",
    "description": "A high-altitude UAV demonstrating very high aspect-ratio wings and efficient turbofan cruise for long endurance.",
    "highlights": [
      "Very high aspect-ratio wing",
      "High-altitude lift",
      "Long-endurance turbofan"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "uav",
      "drone",
      "unmanned",
      "piston",
      "propeller",
      "predator",
      "mq-1",
      "reconnaissance"
    ],
    "id": "predator",
    "name": "General Atomics MQ-1 Predator",
    "category": "UAV",
    "manufacturer": "General Atomics",
    "role": "MALE reconnaissance UAV",
    "engine": "1 x Rotax 914 piston engine",
    "engineType": "piston-prop",
    "speed": "220 km/h",
    "range": "3,700 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/MQ-1_Predator_unmanned_aircraft.jpg?width=900",
    "description": "A classic reconnaissance UAV showing propeller efficiency, high aspect wings, and persistent loiter aerodynamics.",
    "highlights": [
      "Propeller endurance",
      "High aspect wing",
      "Loiter aerodynamics"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "uav",
      "drone",
      "unmanned",
      "turboprop",
      "wing loong",
      "propeller",
      "endurance"
    ],
    "id": "wingloong",
    "name": "Chengdu Wing Loong II",
    "category": "UAV",
    "manufacturer": "Chengdu",
    "role": "MALE UAV",
    "engine": "1 x turboprop engine",
    "engineType": "turboprop",
    "speed": "370 km/h",
    "range": "4,000 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Wing_Loong_II_fron_view.jpg?width=900",
    "description": "A medium-altitude long-endurance UAV demonstrating turboprop endurance and efficient loiter lift.",
    "highlights": [
      "Turboprop loiter",
      "Efficient wing loading",
      "Long endurance"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "uav",
      "drone",
      "unmanned",
      "stealth",
      "flying wing",
      "x-47b",
      "turbofan"
    ],
    "id": "x47b",
    "name": "Northrop Grumman X-47B",
    "category": "UAV",
    "manufacturer": "Northrop Grumman",
    "role": "Experimental stealth UAV",
    "engine": "2 x Pratt & Whitney F100 turbofan",
    "engineType": "afterburning-turbofan",
    "speed": "Mach 0.9+",
    "range": "3,900 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/X-47B_operating_in_the_Atlantic_Test_Range_(modified).jpg?width=900",
    "description": "A stealth tailless UAV useful for studying flying-wing aerodynamics and carrier-based unmanned flight.",
    "highlights": [
      "Flying-wing aerodynamics",
      "Stealth shaping",
      "Tailless stability"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "business jet",
      "gulfstream",
      "g650",
      "long range",
      "fast",
      "turbofan"
    ],
    "id": "g650",
    "name": "Gulfstream G650",
    "category": "Business",
    "manufacturer": "Gulfstream",
    "role": "Long-range business jet",
    "engine": "2 x Rolls-Royce BR710 turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.925 (990 km/h)",
    "range": "13,000 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Gulfstream_GVI_(G650)_N652GD_(8378077006).jpg?width=900",
    "description": "A high-speed business jet demonstrating swept-wing cruise efficiency and high-bypass turbofan comfort.",
    "highlights": [
      "High-speed swept wing",
      "Long-range cruise",
      "Quiet high-bypass turbofan"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "business jet",
      "bombardier",
      "global 7500",
      "long range",
      "turbofan"
    ],
    "id": "global7500",
    "name": "Bombardier Global 7500",
    "category": "Business",
    "manufacturer": "Bombardier",
    "role": "Ultra-long-range business jet",
    "engine": "2 x GE Passport turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.90 (956 km/h)",
    "range": "14,260 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Bombardier_Global_7500_on_static_display,_EBACE_2018,_Le_Grand-Saconnex_(BL7C0578).jpg?width=900",
    "description": "An ultra-long-range business jet showing high-speed wing design and efficient turbofan cruise.",
    "highlights": [
      "Ultra-long-range wing",
      "High-speed cruise",
      "Efficient turbofan"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "business jet",
      "cessna",
      "citation x",
      "fast",
      "turbofan"
    ],
    "id": "citationx",
    "name": "Cessna Citation X",
    "category": "Business",
    "manufacturer": "Cessna",
    "role": "Fast business jet",
    "engine": "2 x Rolls-Royce AE 3007C turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.92 (985 km/h)",
    "range": "5,300 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Cessna_750_Citation_X_AN1861162.jpg?width=900",
    "description": "One of the fastest civilian business jets, useful for studying transonic drag rise and swept-wing design.",
    "highlights": [
      "Transonic cruise",
      "Swept wing efficiency",
      "Fast business turbofan"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "turboprop",
      "propeller",
      "trainer",
      "t-6",
      "texan",
      "military trainer"
    ],
    "id": "t6",
    "name": "Beechcraft T-6 Texan II",
    "category": "Trainer",
    "manufacturer": "Beechcraft",
    "role": "Advanced trainer",
    "engine": "1 x Pratt & Whitney Canada PT6A turboprop",
    "engineType": "turboprop",
    "speed": "540 km/h",
    "range": "1,700 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/T-6A_Texan_II.jpg?width=900",
    "description": "A turboprop trainer demonstrating propeller slipstream, instrument flying, and mild aerobatic loads.",
    "highlights": [
      "Turboprop trainer",
      "Propeller slipstream",
      "Aerobatic loads"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "turboprop",
      "propeller",
      "trainer",
      "pc-21",
      "pilatus",
      "advanced"
    ],
    "id": "pc21",
    "name": "Pilatus PC-21",
    "category": "Trainer",
    "manufacturer": "Pilatus",
    "role": "Advanced trainer",
    "engine": "1 x Pratt & Whitney Canada PT6A turboprop",
    "engineType": "turboprop",
    "speed": "620 km/h",
    "range": "1,800 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Pilatus_PC-21_(6240584728).jpg?width=900",
    "description": "A modern turboprop trainer with glass cockpit and high maneuverability for advanced flight training.",
    "highlights": [
      "Advanced turboprop trainer",
      "High maneuverability",
      "Glass cockpit"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "jet trainer",
      "turbojet",
      "l-39",
      "albatros",
      "aero",
      "trainer"
    ],
    "id": "l39",
    "name": "Aero L-39 Albatros",
    "category": "Trainer",
    "manufacturer": "Aero",
    "role": "Jet trainer",
    "engine": "1 x Ivchenko-Progress AI-222 turbojet",
    "engineType": "turbojet-afterburning",
    "speed": "750 km/h",
    "range": "1,100 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Aero_L-39C_Albatros,_Czech_Republic_-_Air_Force_AN1705130.jpg?width=900",
    "description": "A classic jet trainer demonstrating turbojet acceleration, swept stability, and light combat maneuvering.",
    "highlights": [
      "Jet trainer acceleration",
      "Swept stability",
      "Light aerobatics"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "turboprop",
      "propeller",
      "agricultural",
      "air tractor",
      "at-802",
      "sprayer"
    ],
    "id": "at802",
    "name": "Air Tractor AT-802",
    "category": "Agricultural",
    "manufacturer": "Air Tractor",
    "role": "Agricultural workplane",
    "engine": "1 x Pratt & Whitney Canada PT6A turboprop",
    "engineType": "turboprop",
    "speed": "370 km/h",
    "range": "1,100 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Air_Tractor_AT-802_(N804MA).jpg?width=900",
    "description": "A heavy agricultural aircraft showing low-speed lift, propeller wash over spray wings, and rugged STOL performance.",
    "highlights": [
      "Low-speed spray lift",
      "Propeller wash",
      "STOL workplane"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "turboprop",
      "propeller",
      "agricultural",
      "thrush",
      "s2r",
      "sprayer"
    ],
    "id": "thrush",
    "name": "Thrush S2R",
    "category": "Agricultural",
    "manufacturer": "Thrush Aircraft",
    "role": "Agricultural workplane",
    "engine": "1 x Pratt & Whitney Canada PT6A turboprop",
    "engineType": "turboprop",
    "speed": "350 km/h",
    "range": "1,000 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Thrush_S2R-34_Turbo_Thrush_AN1623782.jpg?width=900",
    "description": "A classic agricultural aircraft demonstrating radial/turboprop power and precise low-altitude spray airflow.",
    "highlights": [
      "Low-altitude spray airflow",
      "STOL agility",
      "Rugged workplane"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "supersonic",
      "mach 3",
      "sr-71",
      "blackbird",
      "afterburner",
      "reconnaissance"
    ],
    "id": "sr71",
    "name": "Lockheed SR-71 Blackbird",
    "category": "Research",
    "manufacturer": "Lockheed",
    "role": "High-altitude reconnaissance aircraft",
    "engine": "2 x Pratt & Whitney J58 turbojet with afterburning",
    "engineType": "turbojet-afterburning",
    "speed": "Mach 3.3+ (3,500 km/h)",
    "range": "5,300 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Lockheed_SR-71_Blackbird.jpg?width=900",
    "description": "A Mach 3 reconnaissance aircraft demonstrating ram compression, high-temperature materials, and turbojet/ramjet transition.",
    "highlights": [
      "Mach 3 airflow",
      "Ram compression",
      "High-temperature propulsion"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "research",
      "supersonic",
      "x-59",
      "nasa",
      "quiet boom",
      "afterburner"
    ],
    "id": "x59",
    "name": "NASA X-59 QueSST",
    "category": "Research",
    "manufacturer": "NASA / Lockheed Martin",
    "role": "Quiet supersonic research aircraft",
    "engine": "1 x General Electric F414 afterburning turbofan",
    "engineType": "afterburning-turbofan",
    "speed": "Mach 1.4 (1,490 km/h)",
    "range": "4,000 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Low-Boom_Flight_Demonstration_aircraft.jpg?width=900",
    "description": "An experimental aircraft designed to study low-boom supersonic shaping and community acceptance of quiet supersonic flight.",
    "highlights": [
      "Low-boom shaping",
      "Quiet supersonic research",
      "Long nose airflow"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "research",
      "wb-57",
      "canberra",
      "high altitude",
      "turbojet"
    ],
    "id": "wb57",
    "name": "Boeing WB-57 Canberra",
    "category": "Research",
    "manufacturer": "Boeing",
    "role": "High-altitude research aircraft",
    "engine": "2 x Rolls-Royce Avon turbojet",
    "engineType": "turbojet-afterburning",
    "speed": "Mach 0.88 (930 km/h)",
    "range": "3,000 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/NASA_WB-57F_(NASA_928)_in_flight.jpg?width=900",
    "description": "A high-altitude research platform used for atmospheric sampling and aerodynamic experiments.",
    "highlights": [
      "High-altitude lift",
      "Research payload airflow",
      "Long endurance"
    ]
  },
  {
    "engineCount": 4,
    "features": [
      "four engine",
      "wide body",
      "double deck",
      "airbus",
      "a380",
      "superjumbo",
      "largest passenger jet"
    ],
    "id": "a380",
    "name": "Airbus A380",
    "category": "Commercial",
    "manufacturer": "Airbus",
    "role": "Double-deck wide-body airliner",
    "engine": "4 x Rolls-Royce Trent 900 / Engine Alliance GP7200 turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.85 (903 km/h)",
    "range": "14,800 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Airbus_A380_blue_sky.jpg?width=900",
    "description": "The world’s largest passenger airliner, ideal for studying high-lift wings, four-engine thrust distribution, and super-heavy takeoff aerodynamics.",
    "highlights": [
      "Double-deck superjumbo lift",
      "Four-engine thrust",
      "High-lift wing systems"
    ]
  },
  {
    "engineCount": 4,
    "features": [
      "four engine",
      "wide body",
      "boeing",
      "747",
      "jumbo jet",
      "queen of the skies"
    ],
    "id": "b747",
    "name": "Boeing 747-400",
    "category": "Commercial",
    "manufacturer": "Boeing",
    "role": "Wide-body airliner",
    "engine": "4 x Pratt & Whitney PW4000 / GE CF6 / RR RB211 turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.855 (920 km/h)",
    "range": "13,450 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Ba_b747-400_g-bnle_arp.jpg?width=900",
    "description": "The iconic Queen of the Skies, a classic four-engine wide-body used to study long-range cruise, high-lift devices, and swept-wing transport aerodynamics.",
    "highlights": [
      "Iconic humpback design",
      "Four-engine long range",
      "Swept-wing cruise"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "fighter",
      "navy",
      "carrier",
      "f/a-18",
      "super hornet",
      "afterburner",
      "supersonic"
    ],
    "id": "fa18",
    "name": "Boeing F/A-18 Super Hornet",
    "category": "Military",
    "manufacturer": "Boeing",
    "role": "Carrier-based multirole fighter",
    "engine": "2 x General Electric F414 afterburning turbofan",
    "engineType": "afterburning-turbofan",
    "speed": "Mach 1.8 (1,915 km/h)",
    "range": "3,330 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/FA-18_Hornet_VFA-41.jpg?width=900",
    "description": "A carrier-capable multirole fighter demonstrating high-angle-of-attack lift, twin-engine redundancy, and naval takeoff/landing aerodynamics.",
    "highlights": [
      "Carrier deck operations",
      "High AoA vortex lift",
      "Twin afterburning thrust"
    ]
  },
  {
    "engineCount": 2,
    "features": [
      "twin engine",
      "fighter",
      "mig-29",
      "fulcrum",
      "supersonic",
      "afterburner",
      "russian"
    ],
    "id": "mig29",
    "name": "Mikoyan MiG-29",
    "category": "Military",
    "manufacturer": "Mikoyan",
    "role": "Air superiority fighter",
    "engine": "2 x Klimov RD-33 afterburning turbofan",
    "engineType": "afterburning-turbofan",
    "speed": "Mach 2.25 (2,400 km/h)",
    "range": "1,430 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Hungarian_Air_Force_Mikoyan-Gurevich_MiG-29UB_Fulcrum-B.jpg?width=900",
    "description": "A highly maneuverable fighter known for excellent thrust-to-weight and vortex lift, useful for studying close-combat aerodynamics.",
    "highlights": [
      "High maneuverability",
      "Twin afterburning engines",
      "Vortex lift"
    ]
  },
  {
    "engineCount": 4,
    "features": [
      "four engine",
      "stealth",
      "bomber",
      "b-2",
      "spirit",
      "flying wing",
      "turbofan"
    ],
    "id": "b2",
    "name": "Northrop Grumman B-2 Spirit",
    "category": "Military",
    "manufacturer": "Northrop Grumman",
    "role": "Stealth bomber",
    "engine": "4 x General Electric F118-GE-100 turbofan",
    "engineType": "high-bypass-turbofan",
    "speed": "Mach 0.95 (1,010 km/h)",
    "range": "11,000 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/B-2_Spirit_original.jpg?width=900",
    "description": "A flying-wing stealth bomber demonstrating blended-wing lift, low-observable shaping, and efficient long-range subsonic cruise.",
    "highlights": [
      "Flying-wing lift",
      "Stealth low observability",
      "Long-range cruise"
    ]
  },
  {
    "engineCount": 1,
    "features": [
      "single engine",
      "turboprop",
      "propeller",
      "pilatus",
      "pc-12",
      "utility",
      "popular"
    ],
    "id": "pc12",
    "name": "Pilatus PC-12",
    "category": "General Aviation",
    "manufacturer": "Pilatus",
    "role": "Utility turboprop",
    "engine": "1 x Pratt & Whitney Canada PT6A turboprop",
    "engineType": "turboprop",
    "speed": "528 km/h",
    "range": "3,417 km",
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/USAF_Pilatus_U-28A.JPG?width=900",
    "description": "A popular single-engine turboprop known for versatility, efficiency, and strong short-field performance.",
    "highlights": [
      "Single turboprop efficiency",
      "Versatile utility role",
      "Short-field performance"
    ]
  }
]

export const faqs = [
  { q: 'How do I log in to AeroLab?', a: 'Use any email address and a password. New users can create an account from the login page; existing users can log in directly. The creator/owner account can also use creator sign-in to view private usage analytics.' },
  { q: 'What can I learn in the Experience screen?', a: 'The Experience screen visualizes airflow over an aircraft and inside its engine. Click any part (fan, compressor, combustor, turbine, nozzle, wing) to see how it works, then use the mechanics sidebar to calculate airflow, force projection, and supporting performance values.' },
  { q: 'How do I use the mechanics sidebar calculations?', a: 'Open the Experience page and use the sliders in the sidebar (velocity, density, area, angle, mass flow, etc.). Formulas update live so you can see how inputs affect lift, drag, thrust, Mach number, and force components.' },
  { q: 'Can I explore aircraft by category?', a: 'Yes. Open Discover from the 3-dash menu. Models are grouped by Commercial, Military, Cargo, General Aviation, Helicopter, UAV, Business, Trainer, Agricultural, and Research categories, with AI search, filters, and real aircraft photos.' },
  { q: 'Is the airflow simulation scientifically exact?', a: 'The visuals are educational illustrations designed to help students understand core mechanics and flow direction. The sidebar formulas use standard aerospace equations for learning and estimation.' },
  { q: 'Which browsers are supported?', a: 'AeroLab works best on modern Chromium, Edge, Firefox, and Safari browsers. For the smoothest animations, enable hardware acceleration.' },
]
