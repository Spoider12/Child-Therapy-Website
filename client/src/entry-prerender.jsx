import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App.jsx';
export { publicPaths, adminPaths, metadataFor, siteOrigin } from './seo.js';
export function render(path) {
  return renderToString(<StaticRouter location={path}><App /></StaticRouter>);
}
