// Set approved coordinates and addresses here. The UI never invents map pins.
export const locations=[
 {name:'Mirror Hub Studio',address:'',latitude:null,longitude:null},
 {name:'Creative Center',address:'',latitude:null,longitude:null},
 {name:'Seasons',address:'',latitude:null,longitude:null}
];
export const hasCoordinates=l=>Number.isFinite(l.latitude)&&Number.isFinite(l.longitude)&&Math.abs(l.latitude)<=90&&Math.abs(l.longitude)<=180;
export const mapUrl=l=>`https://www.openstreetmap.org/?mlat=${l.latitude}&mlon=${l.longitude}#map=16/${l.latitude}/${l.longitude}`;
