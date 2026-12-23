const defaults=require('../src/data/defaults.json');
const legacyDestinations=require('./legacy-destinations.json');
const retiredDestinations=new Set(['Mount Bisoke']);
function restoreSite(saved){
 const site={...defaults,...saved,socials:{...defaults.socials,...saved?.socials}};
 for(const key of ['Instagram','House of Seasons Instagram'])if(!site.socials[key])site.socials[key]=defaults.socials[key];
 const previousHomeTitle='RWANDA AWAITS\nFind your moment.\nLeave inspired.';
 if(site.homeTitle==='Where culture meets luxury.'||!site.homeTitle||saved?.homeTitle===previousHomeTitle)site.homeTitle=defaults.homeTitle;
 if(saved&&saved.destinationVersion!==defaults.destinationVersion){
  const previous=Array.isArray(saved.places)?saved.places.filter(place=>!retiredDestinations.has(place.name)):[];
  const aliases={'Lake Kivu':'Lake Kivu · Rubavu','King’s Palace Museum':'Nyanza'};
  const matched=new Set();
  site.places=defaults.places.map(place=>{
   const prior=previous.find(item=>item.name===place.name||item.name===aliases[place.name]);
   if(!prior)return place;
   matched.add(prior.name);
   const baseline=legacyDestinations.find(item=>item.name===prior.name);const custom={};
   for(const key of ['region','category','description','destination','stay','price','image'])if(prior[key]!=null&&(!baseline||prior[key]!==baseline[key]))custom[key]=prior[key];
   return {...place,...custom};
  }).concat(previous.filter(place=>!matched.has(place.name)));
 }
 site.destinationVersion=defaults.destinationVersion;return site;
}
module.exports={restoreSite};
