const root=process.env.PUBLIC_URL+'/Images/';
export const photo=name=>root+'Mirrorhub/'+name;
export const fashion=n=>root+'SEA5ON/freepik('+n+').png';
export const coverage=name=>root+'Coverage/'+name+'.webp';
export const mapPhoto=name=>root+'Mirror-Map/'+encodeURIComponent(name);
export const destinationImages={
  'Volcanoes National Park':['Vol.jpg.jpeg','Volca.jpg.jpeg'],
  Kigali:['city.jpg.jpeg','radisson.jpg.jpeg'],
  'Akagera National Park':['Akager.jpg.jpeg'],
  'Nyungwe National Park':['Akag.jpg.jpeg','Nyu.jpg.jpeg','Nyungwe.jpg.jpeg'],
  'Lake Kivu':['kivu.jpg.jpeg'],
  'King’s Palace Museum':['Ki.jpg.jpeg','Kings.jpeg','palace.jpg.jpeg'],
  'Ethnographic Museum':['Muse.jpg.jpeg','Museum.jpg.jpeg'],
  'Twin Lakes':['Twin lakes.jpg.jpeg','Twin.png'],
  'Congo Nile Trail':['Congo.jpg.jpeg','Congo-Nile-Trail-Map.jpg.jpeg'],
};
export const gallery=[
  ['Sky 3.jpeg','Still waters','Nature','A quiet lake mirrors the last light beneath Rwanda’s mountain silhouettes.',24],
  ['Sis.jpeg','In the garden','Portraits','A sunlit portrait finds a natural frame in the rich green garden.',35],
  ['Buildings.jpeg','Looking upwards','Architecture','Geometric buildings meet an open sky in a striking upward view.',20],
  ['Bof.jpeg','A moment of reflection','Portraits','A solitary figure pauses to take in the soft, distant landscape.',28],
  ['Mountains.jpeg','Beyond the hills','Nature','Rolling hills fade into the distance beneath a bright, open sky.',32],
  ['Fanta.jpeg','In the details','Creative','A close-up study of a glass and the warm light passing through it.',18],
  ['Sky$Building.jpeg','Golden hour','Architecture','Amber clouds settle around a city building at sunset.',30],
  ['Swamps.jpeg','Quiet landscapes','Nature','Rain and mist soften the horizon across a calm stretch of water.',26],
  ['Car.jpeg','After dark','Creative','A moonlit city and a quiet silhouette create a cinematic night scene.',40],
  ['Rain.jpeg','The rain','Nature','Rain falls across the lake, veiling the hills in a silver haze.',22],
  ['Sky 2.jpeg','Blue hour','Nature','A deep blue evening sky is reflected across the still water.',34],
  ['Sky1.jpeg','Night lights','Creative','City lights shimmer across the water after the sun has set.',38],
];
export const seasonLooks=[
  {url:root+'Casual/Women/IMG_6714.jpg',title:'Casual women — look 1',collection:'casual',audience:'women'},
  {url:root+'Casual/Women/IMG_6716.jpg',title:'Casual women — look 2',collection:'casual',audience:'women'},
  {url:root+'Casual/Men/IMG_6549.JPG',title:'Casual men — look 1',collection:'casual',audience:'men'},
  {url:root+'Casual/Men/IMG_6550.JPG',title:'Casual men — look 2',collection:'casual',audience:'men'},
  {url:root+'Casual/Men/IMG_6551.JPG',title:'Casual men — look 3',collection:'casual',audience:'men'},
  {url:root+'Casual/Men/IMG_6560.JPG',title:'Casual men — look 4',collection:'casual',audience:'men'},
  {url:root+'Casual/Men/IMG_6561.JPG',title:'Casual men — look 5',collection:'casual',audience:'men'},
  {url:root+'Weddings/IMG_5889.jpg',title:'Wedding women — golden gown',collection:'wedding',audience:'women'},
  {url:root+'Weddings/Wedding_WM 3.jpg',title:'Wedding women — midnight gown',collection:'wedding',audience:'women'},
  {url:root+'Weddings/Wedding_WM 4.jpg',title:'Wedding women — feather veil',collection:'wedding',audience:'women'},
  {url:root+'Weddings/Wedding_WM 7.jpg',title:'Wedding women — embellished gown',collection:'wedding',audience:'women'},
  {url:root+'Weddings/Wedding_WM 9.jpg',title:'Wedding women — pearl gown',collection:'wedding',audience:'women'},
  {url:root+'Weddings/Wedding_WM 10.jpg',title:'Wedding women — crystal gown',collection:'wedding',audience:'women'},
  {url:root+'Weddings/IMG_6542.JPG',title:'Wedding men — look 1',collection:'wedding',audience:'men'},
  {url:root+'Weddings/IMG_6544.JPG',title:'Wedding men — look 2',collection:'wedding',audience:'men'},
  {url:root+'Weddings/IMG_6545.JPG',title:'Wedding men — look 3',collection:'wedding',audience:'men'},
  {url:root+'Weddings/IMG_6546.JPG',title:'Wedding men — look 4',collection:'wedding',audience:'men'},
  {url:root+'Weddings/IMG_6548.JPG',title:'Wedding men — look 5',collection:'wedding',audience:'men'},
];
export const packages=[{name:'Silver',tag:'The essential story',items:['Civil wedding photography','Dowry & wedding','30-page photobook','3 A3 frames','Full edited video']},{name:'Gold',tag:'The complete story',items:['Civil wedding photography','Pre-shoot session','Dowry & wedding','Wedding highlight','Full video','60-page photobook','2 A2 & 2 A3 frames']},{name:'Diamond',tag:'The signature story',items:['Engagement session','Civil wedding photography','Pre-shoot session','Dowry & wedding','1 A1 & 3 A3 frames','Dowry & wedding highlight','Full video','Live-stream service']}];
export const services=['Studio photoshoot','Silver wedding package','Gold wedding package','Diamond wedding package','Resort experience','Seasons enquiry','Other photography coverage'];
export const extraServices=[['Portraits & studio','Personal, family, maternity and graduation portraits.','Sis.jpeg','Studio photoshoot'],['Events & celebrations','Document your milestones, gatherings and special occasions.','Bof.jpeg','Other photography coverage'],['Brands & products','Creative photography and visual storytelling for your business.','Fanta.jpeg','Other photography coverage'],['Film & creative production','Discuss highlights, short films and custom visual projects.','Buildings.jpeg','Other photography coverage']];
export const localDay=(offset=0)=>new Date(Date.now()+7200000+offset*86400000).toISOString().slice(0,10);
export async function api(url,options={}){const response=await fetch(url,{...options,headers:{'Content-Type':'application/json',...options.headers}});let result;try{result=await response.json()}catch{throw new Error('Mirror Hub service is unavailable. Please try again.')}if(!response.ok)throw new Error(result.error||'Request failed');return result;}
