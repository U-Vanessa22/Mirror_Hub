import React from 'react';
import {render,screen,fireEvent,within,cleanup,act} from '@testing-library/react';
import '@testing-library/jest-dom';
// CRA's Jest 27 cannot resolve React Router 7's conditional exports.
// Use a semantic link stub to verify destinations; production build uses the real router.
jest.mock('react-router-dom',()=>{const React=require('react');const Anchor=({to,children,end,...props})=>React.createElement('a',{href:to,...props},children);return {MemoryRouter:({children})=>React.createElement(React.Fragment,null,children),Link:Anchor,NavLink:Anchor,useLocation:()=>({pathname:globalThis.window.location.pathname}),useSearchParams:()=>[new URLSearchParams(),()=>{}]}},{virtual:true});
jest.mock('@vercel/blob/client',()=>({upload:jest.fn()}),{virtual:true});
const {MemoryRouter}=require('react-router-dom');
const {upload:mockBlobUpload}=require('@vercel/blob/client');
const Home=require('./pages/Home').default;
const Gallery=require('./pages/Gallery').default;
const Maps=require('./pages/Maps').default;
const Seasons=require('./pages/Seasons').default;
const About=require('./pages/About').default;
const Navbar=require('./components/Navbar').default;
const Brand=require('./components/Brand').default;
const Footer=require('./components/Footer').default;
const AdminDashboard=require('./pages/AdminDashboard').default;
const {ThemeProvider}=require('./context/ThemeContext');
const {CartProvider}=require('./context/CartContext');
const defaults=require('./data/defaults.json');
beforeAll(()=>{
 const proto=Object.getPrototypeOf(document.createElement('dialog'));
 proto.showModal=function(){this.setAttribute('open','')};
 proto.close=function(){this.removeAttribute('open')};
});
afterEach(()=>{cleanup();jest.useRealTimers();window.history.pushState({},'','/')});
test('hero preserves the original message and links while using the story video',()=>{
 const onBook=jest.fn();
 const {container}=render(<MemoryRouter><Home onBook={onBook}/></MemoryRouter>);
 expect([...container.querySelectorAll('.hero-title-line')].map(n=>n.textContent)).toEqual(['MIRRORHUB','A framing masterpiece','Where RWANDA is Explored.']);
 expect(screen.getByRole('link',{name:/^Seen/})).toHaveAttribute('href','/gallery');
 expect(within(container.querySelector('.hero-discovery')).getByRole('link',{name:/^Worn/})).toHaveAttribute('href','/seasons');
 expect(screen.getByText('Mirror Hub Resort & Creative Center. A space to create, celebrate and capture the moments that matter.')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:/Watch our story/}));
 expect(container.querySelector('.story-video')).toHaveAttribute('src','/Images/Mirrorhub/Intro_Mirrorhub.MOV');
});
test('maps shows destination photos, gently cycles Volcanoes images, and removes Bisoke',()=>{
 jest.useFakeTimers();
 const {container}=render(<Maps/>);
 const cards=[...container.querySelectorAll('.destination-card')];
 expect(cards).toHaveLength(9);
 expect(cards.every(card=>card.querySelector('.destination-slideshow img'))).toBe(true);
 expect(cards.every(card=>card.querySelector('.destination-description')?.textContent)).toBe(true);
 expect(screen.queryByRole('heading',{name:'Mount Bisoke'})).not.toBeInTheDocument();
 const volcanoes=screen.getByRole('button',{name:'Explore Volcanoes National Park'});
 expect(volcanoes.querySelectorAll('.destination-artwork')).toHaveLength(2);
 expect(volcanoes.querySelector('.destination-artwork-active')).toHaveAttribute('src','/Images/Mirror-Map/Vol.jpg.jpeg');
 act(()=>jest.advanceTimersByTime(5000));
 expect(volcanoes.querySelector('.destination-artwork-active')).toHaveAttribute('src','/Images/Mirror-Map/Volca.jpg.jpeg');
 expect(container.querySelectorAll('iframe')).toHaveLength(0);
 expect([...container.querySelectorAll('.destination-card h2')].map(e=>e.textContent)).toEqual(defaults.places.map(p=>p.name));
 jest.useRealTimers();
 fireEvent.click(screen.getByRole('button',{name:'Explore Lake Kivu'}));
 expect(screen.getByTitle('Map of Lake Kivu')).toBeInTheDocument();
 fireEvent.change(screen.getByLabelText('Choose a map point'),{target:{value:'Karongi, Rwanda'}});
 expect(screen.getByRole('link',{name:/Get directions/})).toHaveAttribute('href',expect.stringContaining('Karongi%2C%20Rwanda'));
 fireEvent.click(screen.getByRole('button',{name:'Close dialog'}));
 expect(container.querySelectorAll('iframe')).toHaveLength(0);
 fireEvent.change(screen.getByRole('searchbox'),{target:{value:'Ethnographic'}});
 expect(container.querySelectorAll('.destination-card')).toHaveLength(1);
 expect(within(container.querySelector('.destination-card')).getByRole('heading',{name:'Ethnographic Museum'})).toBeInTheDocument();
});
test('footer uses both official Instagram accounts',()=>{
 render(<MemoryRouter><Footer onBook={()=>{}}/></MemoryRouter>);
 expect(screen.getByRole('link',{name:/Mirror Hub · Instagram/})).toHaveAttribute('href','https://www.instagram.com/mirrorhub_gallery/');
 expect(screen.getByRole('link',{name:/House of Seasons · Instagram/})).toHaveAttribute('href','https://www.instagram.com/_houseofseasons_/');
 expect(screen.queryByText('Where culture meets creativity.')).not.toBeInTheDocument();
 expect(screen.queryByText('Photography, fashion and creative experiences inspired by Rwanda.')).not.toBeInTheDocument();
});
test('mobile navigation button uses a hamburger icon and toggles the navigation',()=>{
 render(<MemoryRouter><ThemeProvider><CartProvider><Navbar onBook={()=>{}} onCart={()=>{}}/></CartProvider></ThemeProvider></MemoryRouter>);
 const toggle=screen.getByRole('button',{name:'Open navigation'});
 expect(toggle.querySelector('svg')).toBeInTheDocument();
 expect(toggle).toHaveAttribute('aria-expanded','false');
 fireEvent.click(toggle);
 expect(screen.getByRole('button',{name:'Close navigation'})).toHaveAttribute('aria-expanded','true');
 expect(screen.getByRole('navigation',{name:'Main navigation'})).toHaveClass('open');
});
test('brand uses logo 1 on Seasons and Logo.jpeg on other pages',()=>{
 window.history.pushState({},'','/');
 const {container,rerender}=render(<Brand/>);
 expect(container.querySelector('.brand-mark img')).toHaveAttribute('src','/Images/Mirrorhub/Logo.jpeg');
 window.history.pushState({},'','/seasons');
 rerender(<Brand/>);
 expect(container.querySelector('.brand-mark img')).toHaveAttribute('src','/Images/Mirrorhub/Logo 1.PNG');
 window.history.pushState({},'','/seasons/');
 rerender(<Brand/>);
 expect(container.querySelector('.brand-mark img')).toHaveAttribute('src','/Images/Mirrorhub/Logo 1.PNG');
});
test('Seasons has casual and wedding collections with men and women filters',()=>{
 render(<Seasons onBook={()=>{}}/>);
 expect(screen.getByRole('button',{name:'Casual outfits'})).toHaveAttribute('aria-pressed','true');
 expect(screen.getByRole('button',{name:'Wedding outfits'})).toHaveAttribute('aria-pressed','false');
 fireEvent.click(screen.getByRole('button',{name:'Wedding outfits'}));
 expect(screen.getByRole('button',{name:'Wedding outfits'})).toHaveAttribute('aria-pressed','true');
 expect(screen.getByRole('button',{name:'Men'})).toBeInTheDocument();
 expect(screen.getByRole('button',{name:'Women'})).toBeInTheDocument();
});
test('Seasons displays men’s casual and wedding outfits',()=>{
 const {container}=render(<Seasons onBook={()=>{}}/>);
 fireEvent.click(screen.getByRole('button',{name:'Men'}));
 expect([...container.querySelectorAll('.fashion-grid img')].slice(0,5).map(image=>image.getAttribute('src'))).toEqual([
  '/Images/Casual/Men/IMG_6549.JPG',
  '/Images/Casual/Men/IMG_6550.JPG',
  '/Images/Casual/Men/IMG_6551.JPG',
  '/Images/Casual/Men/IMG_6560.JPG',
  '/Images/Casual/Men/IMG_6561.JPG',
 ]);
 fireEvent.click(screen.getByRole('button',{name:'Wedding outfits'}));
 expect([...container.querySelectorAll('.fashion-grid img')].slice(0,5).map(image=>image.getAttribute('src'))).toEqual([
  '/Images/Weddings/IMG_6542.JPG',
  '/Images/Weddings/IMG_6544.JPG',
  '/Images/Weddings/IMG_6545.JPG',
  '/Images/Weddings/IMG_6546.JPG',
  '/Images/Weddings/IMG_6548.JPG',
 ]);
});
test('gallery shows all photo descriptions and reveals illustrative USD prices on request',()=>{
 render(<CartProvider><Gallery onBook={()=>{}}/></CartProvider>);
 expect(screen.queryByText('Description coming soon')).not.toBeInTheDocument();
 expect(screen.getAllByRole('button',{name:/Ask for price for/})).toHaveLength(12);
 fireEvent.click(screen.getByRole('button',{name:'Ask for price for Still waters'}));
 expect(screen.getByText('Illustrative price · USD')).toBeInTheDocument();
 expect(screen.getByText('$24')).toBeInTheDocument();
});
test('about page uses the new Mirror Hub intro video',()=>{
 const {container}=render(<About onBook={()=>{}}/>);
 expect(container.querySelector('video')).toHaveAttribute('src','/Images/Mirrorhub/Intro_Mirrorhub.MOV');
});
test('admin token can be shown and hidden without losing its value',()=>{
 render(<AdminDashboard/>);
 const token=screen.getByLabelText('Administrator token');
 fireEvent.change(token,{target:{value:'private-token'}});
 expect(token).toHaveAttribute('type','password');
 fireEvent.click(screen.getByRole('button',{name:'Show administrator token'}));
 expect(token).toHaveAttribute('type','text');
 expect(token).toHaveValue('private-token');
 fireEvent.click(screen.getByRole('button',{name:'Hide administrator token'}));
 expect(token).toHaveAttribute('type','password');
 expect(token).toHaveValue('private-token');
});
test('stock dashboard shows every Seasons look and prefills a chosen variant',async()=>{
 const originalFetch=global.fetch;
 const site={
  ...defaults,
  inventory:[{
   id:'stock-1',
   outfit:'Casual women — look 1',
   collection:'casual',
   audience:'women',
   size:'M',
   color:'Black',
   quantity:2,
   price:null,
  }],
  media:[],
 };
 global.fetch=jest.fn().mockResolvedValue({
  ok:true,
  json:async()=>({site,bookings:[],orders:[],contacts:[],chats:{},views:{},seen:[],blocked:[]}),
 });
 try{
  const {container}=render(<AdminDashboard/>);
  fireEvent.change(screen.getByLabelText('Administrator token'),{target:{value:'test-token'}});
  fireEvent.submit(container.querySelector('.admin-login'));
  fireEvent.click(await screen.findByRole('button',{name:'Stock'}));
  const heading=await screen.findByRole('heading',{name:'Seasons clothing looks'});
  expect(heading).toBeInTheDocument();
  expect(container.querySelectorAll('.stock-look-grid img')).toHaveLength(18);
  expect(screen.getAllByText('No stock variants tracked yet')).toHaveLength(17);
  const card=screen.getByRole('img',{name:'Casual women — look 1'}).closest('article');
  fireEvent.click(within(card).getByRole('button',{name:'Add stock variant'}));
  const form=within(container.querySelector('#stock-variant-form'));
  expect(form.getByLabelText('Outfit / item name')).toHaveValue('Casual women — look 1');
  expect(form.getByLabelText('Collection')).toHaveValue('casual');
  expect(form.getByLabelText('Audience')).toHaveValue('women');
 }finally{
  global.fetch=originalFetch;
 }
});
test('media dashboard shows only Mirror Hub built-ins plus uploaded media',async()=>{
 jest.useFakeTimers();
 const originalFetch=global.fetch;
 const site={
  ...defaults,
  inventory:[],
  media:[{url:'/media/0123456789abcdef0123456789abcdef.jpg',title:'Uploaded portrait',section:'gallery'}],
 };
 global.fetch=jest.fn().mockResolvedValue({
  ok:true,
  json:async()=>({site,bookings:[],orders:[],contacts:[],chats:{},views:{},seen:[],blocked:[]}),
 });
 try{
  const {container}=render(<AdminDashboard/>);
  fireEvent.change(screen.getByLabelText('Administrator token'),{target:{value:'test-token'}});
  await act(async()=>{
   fireEvent.submit(container.querySelector('.admin-login'));
   await Promise.resolve();
   await Promise.resolve();
  });
  fireEvent.click(screen.getByRole('button',{name:'Media'}));
  expect(screen.getByText(/live refresh paused while editing/)).toBeInTheDocument();
  const callsBeforeRefresh=global.fetch.mock.calls.length;
  await act(async()=>{jest.advanceTimersByTime(15000)});
  expect(global.fetch).toHaveBeenCalledTimes(callsBeforeRefresh);
  expect(screen.getByRole('img',{name:'Still waters'})).toHaveAttribute('src','/Images/Mirrorhub/Sky 3.jpeg');
  expect(screen.getByRole('img',{name:'IMG_0538'})).toHaveAttribute('src','/Images/Mirrorhub/IMG_0538.JPG.jpeg');
  expect(screen.queryByRole('img',{name:'Casual women — look 1'})).not.toBeInTheDocument();
  expect(screen.queryByRole('img',{name:'Mirror Hub logo'})).not.toBeInTheDocument();
  expect(screen.queryByRole('img',{name:'Volcanoes National Park · image 1'})).not.toBeInTheDocument();
  expect(screen.getByText('Uploaded portrait · gallery')).toBeInTheDocument();
  const bundledCard=screen.getByRole('img',{name:'Still waters'}).closest('article');
  expect(within(bundledCard).getByText('Built in')).toBeInTheDocument();
  const photoDetails=within(bundledCard).getByText('Edit photo details');
  expect(photoDetails.closest('details')).not.toHaveAttribute('open');
  fireEvent.click(photoDetails);
  expect(photoDetails.closest('details')).toHaveAttribute('open');
  expect(within(bundledCard).getByLabelText('Description')).toHaveValue('A quiet lake mirrors the last light beneath Rwanda’s mountain silhouettes.');
  expect(within(bundledCard).getByLabelText(/Illustrative price/)).toHaveValue(24);
  fireEvent.change(within(bundledCard).getByLabelText('Title'),{target:{value:'Still waters at sunset'}});
  fireEvent.change(within(bundledCard).getByLabelText('Description'),{target:{value:'A description edited in Media'}});
  fireEvent.change(within(bundledCard).getByLabelText(/Illustrative price/),{target:{value:'41'}});
  await act(async()=>{
   fireEvent.click(within(bundledCard).getByRole('button',{name:'Save photo details'}));
   await Promise.resolve();
   await Promise.resolve();
  });
  const siteSave=global.fetch.mock.calls.find(([url,options])=>url==='/api/admin/site'&&options.method==='POST');
  expect(JSON.parse(siteSave[1].body).galleryDetails['Sky 3.jpeg']).toEqual({
   title:'Still waters at sunset',
   category:'Nature',
   description:'A description edited in Media',
   price:41,
  });
  expect(within(bundledCard).queryByRole('button',{name:'Unpublish'})).not.toBeInTheDocument();
  const uploadedCard=screen.getByRole('img',{name:'Uploaded portrait'}).closest('article');
  expect(within(uploadedCard).getByRole('button',{name:'Unpublish'})).toBeInTheDocument();
 }finally{
  global.fetch=originalFetch;
 }
});
test('Vercel media uploads go to Blob and save their metadata through the API',async()=>{
 const previousFlag=process.env.REACT_APP_VERCEL_BLOB_UPLOAD;
 const originalFetch=global.fetch;
 const site={...defaults,inventory:[],media:[]};
 process.env.REACT_APP_VERCEL_BLOB_UPLOAD='true';
 mockBlobUpload.mockResolvedValue({url:'https://test.public.blob.vercel-storage.com/mirror-hub/photo.png'});
 global.fetch=jest.fn().mockResolvedValue({
  ok:true,
  json:async()=>({site,bookings:[],orders:[],contacts:[],chats:{},views:{},seen:[],blocked:[]}),
 });
 try{
  const {container}=render(<AdminDashboard/>);
  fireEvent.change(screen.getByLabelText('Administrator token'),{target:{value:'test-token'}});
  await act(async()=>{
   fireEvent.submit(container.querySelector('.admin-login'));
   await Promise.resolve();
   await Promise.resolve();
  });
  fireEvent.click(screen.getByRole('button',{name:'Media'}));
  const form=container.querySelector('.admin-panel form.form');
  const fields=within(form);
  fireEvent.change(fields.getByLabelText('Title'),{target:{value:'Uploaded portfolio image'}});
  fireEvent.change(fields.getByLabelText('Description'),{target:{value:'A new image'}});
  fireEvent.change(fields.getByLabelText('Image (JPEG, PNG, WebP)'),{
   target:{files:[new File(['image'],'photo.png',{type:'image/png'})]},
  });
  await act(async()=>{
   fireEvent.submit(form);
   await Promise.resolve();
   await Promise.resolve();
   await Promise.resolve();
  });
  expect(mockBlobUpload).toHaveBeenCalledWith(
   'mirror-hub/photo.png',
   expect.any(File),
   expect.objectContaining({
    access:'public',
    handleUploadUrl:'/api/admin/blob-upload',
    clientPayload:JSON.stringify({adminToken:'test-token'}),
   })
  );
  const registration=global.fetch.mock.calls.find(([url,options])=>url==='/api/admin/media/register'&&options.method==='POST');
  expect(JSON.parse(registration[1].body)).toMatchObject({
   url:'https://test.public.blob.vercel-storage.com/mirror-hub/photo.png',
   section:'gallery',
   title:'Uploaded portfolio image',
   description:'A new image',
  });
 }finally{
  if(previousFlag===undefined)delete process.env.REACT_APP_VERCEL_BLOB_UPLOAD;
  else process.env.REACT_APP_VERCEL_BLOB_UPLOAD=previousFlag;
  mockBlobUpload.mockReset();
  global.fetch=originalFetch;
 }
});
