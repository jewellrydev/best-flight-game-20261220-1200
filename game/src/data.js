// Comet Courier — catalogues: skyports, aircraft, weather, landmarks, routes, achievements.
window.CC = window.CC || {};
CC.SKYPORTS = [
  'Emberfall Port','Lumen Quay','Aurora Rest','Gilded Shoal','Marrow Bay','Ternlight Haven',
  'Cinder Anchorage','Velvet Atoll','Northstar Dock','Saffron Reef','Moonmilk Harbor','Copperfin Port',
  'Juniper Skyport','Halcyon Landing','Stormglass Quay','Amberwing Port','Frostpetal Dock','Coral Crown',
  'Duskparade Port','Silvermist Haven','Lantern Deep','Opal Current','Rookery Skyport','Solace Anchorage',
  'Thistledown Port','Umbral Quay','Vesper Landing','Willowshade Dock','Yonder Reef','Zephyr Crown',
  'Alderglow Port','Brineheart Haven','Cinnabar Quay','Dawnchorus Dock','Eiderdown Port','Fabletide Haven'
];
CC.AIRCRAFT = [
  {name:'Comet Mule',kind:'twin-prop courier',body:'#e8e3d5',accent:'#e4572e',trim:'#173f5f',speed:1.00,bank:1.00,turn:1.00,cargo:6},
  {name:'Aurora Lark',kind:'glass-canopy glider',body:'#dfeef2',accent:'#2ec4b6',trim:'#12355b',speed:0.94,bank:1.25,turn:1.15,cargo:4},
  {name:'Ember Duchess',kind:'velvet mailplane',body:'#f2d5c4',accent:'#9d0208',trim:'#370617',speed:1.05,bank:0.95,turn:0.95,cargo:7},
  {name:'Gilded Tern',kind:'seaplane courier',body:'#fff3b0',accent:'#f77f00',trim:'#003049',speed:0.98,bank:1.05,turn:1.05,cargo:8},
  {name:'Midnight Postman',kind:'aurora night runner',body:'#2b2d5c',accent:'#80ffdb',trim:'#f1fa8c',speed:1.12,bank:1.10,turn:1.00,cargo:5},
  {name:'Copperfin',kind:'harbour hopper',body:'#e0aa7e',accent:'#386641',trim:'#283618',speed:0.92,bank:0.90,turn:1.20,cargo:9},
  {name:'Velvet Comet',kind:'racer courier',body:'#5a189a',accent:'#ff8500',trim:'#ffea00',speed:1.22,bank:0.85,turn:0.90,cargo:3},
  {name:'Saffron Kite',kind:'festival flyer',body:'#ffe5d9',accent:'#d00000',trim:'#ffba08',speed:0.96,bank:1.18,turn:1.12,cargo:5},
  {name:'Frostpetal',kind:'polar seed carrier',body:'#edf6f9',accent:'#4361ee',trim:'#7209b7',speed:1.02,bank:1.02,turn:0.98,cargo:6},
  {name:'Rookery Raven',kind:'cliff-route courier',body:'#343a40',accent:'#ffb703',trim:'#e9ecef',speed:1.08,bank:1.08,turn:1.08,cargo:5},
  {name:'Coral Crown',kind:'reef mail seaplane',body:'#ffe0d6',accent:'#ef476f',trim:'#118ab2',speed:0.99,bank:1.00,turn:1.10,cargo:7},
  {name:'Zephyr Crown',kind:'high-altitude courier',body:'#caf0f8',accent:'#0077b6',trim:'#03045e',speed:1.10,bank:1.15,turn:0.94,cargo:6},
  {name:'Lantern Moth',kind:'dusk delivery plane',body:'#fefae0',accent:'#606c38',trim:'#bc6c25',speed:0.90,bank:1.30,turn:1.22,cargo:4},
  {name:'Starforge Nine',kind:'experimental comet jet',body:'#dee2e6',accent:'#7209b7',trim:'#00f5d4',speed:1.30,bank:0.80,turn:0.85,cargo:4}
];
CC.WEATHER = [
  {name:'Golden Calm',wind:0,rain:0,fog:0,turb:0.1,note:'glass sea, long shadows'},
  {name:'Aurora Veil',wind:2,rain:0,fog:0.05,turb:0.2,note:'green ribbons over the ports'},
  {name:'Tradewind Push',wind:14,rain:0,fog:0,turb:0.4,note:'a friendly shove astern'},
  {name:'Silver Squall',wind:-10,rain:0.7,fog:0.25,turb:0.8,note:'rain needles, slick gates'},
  {name:'Moonmilk Fog',wind:3,rain:0,fog:0.75,turb:0.2,note:'lighthouses earn their keep'},
  {name:'Cinder Thermal',wind:6,rain:0,fog:0,turb:0.6,note:'hot air lifts the willing'},
  {name:'Frostpetal Snow',wind:-6,rain:0.45,fog:0.35,turb:0.5,note:'seed cargo stays cold'},
  {name:'Stormglass Gale',wind:-20,rain:1,fog:0.4,turb:1.2,note:'only banked speed climbs here'},
  {name:'Dawn Chorus',wind:4,rain:0,fog:0.1,turb:0.15,note:'birds commute below you'},
  {name:'Vesper Stillness',wind:0,rain:0,fog:0.15,turb:0.05,note:'the sea holds its breath'}
];
CC.LANDMARKS = [
  'The Singing Arch','Widow Lighthouse','Nine Bells Reef','The Tilted Observatory','Grandmother Volcano',
  'The Clockwork Pier','Mermaid Postbox','The Sunken Cathedral','Paper Crane Cliffs','The Brass Whale',
  'Old King Tidepool','The Floating Market','St. Brine Chapel','The Mirror Lagoon','Gull Parliament Rock',
  'The Velvet Causeway','Emperor Penguin Steps','The Honeycomb Caves','Starfall Crater','The Singing Dunes',
  'Captain Cormorant Statue','The Upside-Down Falls','Lantern Festival Bay','The Glass Mangroves','Moon Gate Ruin',
  'The Sleeping Giant','Copper Bell Tower','The Ribbon River','Pearl Divers Village','The Howling Stack',
  'Aurora Observatory','The Salt Cathedral','Firefly Mangrove','The Broken Crown','Turtle Nursery Beach',
  'The Wind Harp Cliffs','Old Smuggler Cove','The Marble Staircase','Kite Makers Row','The Drowned Library',
  'Seahorse Sanctuary','The Amber Quarry','Night Market Pier','The Whispering Pines','Coral Clock Reef',
  'The Giant Sundial','Moth Lighthouse','The Velvet Volcano','Rainbow Fish Market','The Stone Astronomers',
  'Pearl Lighthouse','The Singing Bridges','Foxfire Hollow','The Crystal Causeway','Old Ferry Graveyard',
  'The Aurora Amphitheatre','Cloud Shepherd Hut','The Tidal Organ','Star Seed Vault','The Last Lighthouse'
];
CC.ROUTES = [];
(function buildCampaignRoutes(){
  var kinds=['Seed Run','Lighthouse Relighting','Festival Post','Storm Relief','Aurora Wedding Rings','Night Market Rush',
    'Turtle Hatching Watch','Observatory Film','Honey Delivery','Mapmaker Survey','Kite Festival Post','Winter Medicine'];
  for(var i=0;i<24;i++){
    CC.ROUTES.push({
      id:i+1, name:kinds[i%kinds.length]+' '+(Math.floor(i/kinds.length)+1),
      from:CC.SKYPORTS[i%36], to:CC.SKYPORTS[(i*7+11)%36],
      gates:3+(i%6), par:75+i*9, reward:120+i*35,
      weather:CC.WEATHER[(i*3)%10].name,
      brief:'Dive to bank speed, then spend it climbing through every comet gate to '+CC.SKYPORTS[(i*7+11)%36]+'.'
    });
  }
})();
CC.ACHIEVEMENTS = [
  'First Bank','Gatekeeper','Full Comet','Dive Artist','Aurora Witness','Lighthouse Lighter',
  'Seed Sower','Storm Rider','Fog Walker','Golden Hour Hero','Night Postman','Ten Ports Lit',
  'All Thirty-Six Lit','Rival Outrun','Feather Landing','Greased Landing','No-Scratch Sortie','Cargo Saint',
  'Comet Run Bronze','Comet Run Silver','Comet Run Gold','Free Flight Poet','Birdwatcher','Cloud Surfer',
  'Thermal Dancer','Low Over Lanterns','High Over Aurora','Bankrupt No More','Spendthrift of Speed','Thrifty Climber',
  'Six Gates Clean','Twelve Gates Clean','Campaign Courier','Archipelago Legend','Star-Seed Keeper','Last Lighthouse'
].map(function(name,i){return {id:i+1,name:name,desc:'Earn "'+name+'" on the comet routes.',done:false};});
CC.MODES = [
  {id:'campaign',name:'CAMPAIGN',desc:'24 routes · light every skyport'},
  {id:'run',name:'COMET RUN',desc:'time-trial gates · beat the rival'},
  {id:'free',name:'FREE FLIGHT',desc:'36 ports · 60 landmarks · no clock'}
];
CC.volumeLine = function volumeLine(){
  return '36 skyports · 14 aircraft · 10 weathers · 60 landmarks · 24 routes · 36 achievements · 3 modes';
};
