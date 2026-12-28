// Page routing configuration. mainPage is the landing page shown at "/".
import Closet from './pages/Closet';
import SavedOutfits from './pages/SavedOutfits';
import Settings from './pages/Settings';
import StyleMe from './pages/StyleMe';
import __Layout from './Layout.jsx';

export const PAGES = {
    "Closet": Closet,
    "SavedOutfits": SavedOutfits,
    "Settings": Settings,
    "StyleMe": StyleMe,
}

export const pagesConfig = {
    mainPage: "Closet",
    Pages: PAGES,
    Layout: __Layout,
};
