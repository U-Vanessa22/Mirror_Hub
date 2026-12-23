import {useLocation} from 'react-router-dom';
import {photo} from '../data/content';
export default function Brand(){const {pathname}=useLocation();const logo=pathname.replace(/\/+$/,'')==='/seasons'?'Logo 1.PNG':'Logo 2.PNG';return <><span className="brand-mark original-mark"><img src={photo(logo)} alt=""/></span><span className="brand-word"><span>MIRROR HUB</span><small>Studio.</small></span></>}
