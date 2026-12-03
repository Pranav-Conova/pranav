import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { PageTransition, ScrollProgress, Cursor, Nav, FloatCta, Footer } from './components/Chrome';
import Home from './pages/Home';
import Work from './pages/Work';
import Services from './pages/Services';
import About from './pages/About';
import Insights from './pages/Insights';
import Contact from './pages/Contact';
import Article from './pages/Article';
import { installScreensaver } from './lib/screensaver';
import { installSmoothScroll } from './lib/motion';

installScreensaver();
installSmoothScroll();
if (typeof history !== 'undefined' && 'scrollRestoration' in history) history.scrollRestoration = 'manual';

// basename is the language prefix ('/es'), so routes and links inside the app stay English paths
export default function App({ basename }) {
  const [need, setNeed] = useState(0); // index into NEEDS
  const props = { need, setNeed };
  return (
    <BrowserRouter basename={basename}>
      <ScrollProgress />
      <Cursor />
      <Nav />
      <Routes>
        <Route path="/" element={<Home {...props} />} />
        <Route path="/work" element={<Work {...props} />} />
        <Route path="/services" element={<Services {...props} />} />
        <Route path="/about" element={<About {...props} />} />
        <Route path="/insights" element={<Insights {...props} />} />
        <Route path="/insights/:slug" element={<Article {...props} />} />
        <Route path="/contact" element={<Contact {...props} />} />
        <Route path="*" element={<Home {...props} />} />
      </Routes>
      <Footer />
      <FloatCta />
      <PageTransition />
    </BrowserRouter>
  );
}
