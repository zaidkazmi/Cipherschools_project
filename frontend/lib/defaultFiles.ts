export const defaultFiles: Record<string, string> = {
  "/App.js": `export default function App(){\n  return (<div style={{padding:20}}><h1>Hello from CipherStudio</h1><p>Edit App.js to get started.</p></div>);\n}`,
  "/index.js": `import { createRoot } from 'react-dom/client';\nimport React from 'react';\nimport App from './App';\nconst root = createRoot(document.getElementById('root'));\nroot.render(React.createElement(App));`,
  "/package.json": `{
  "name": "cipherstudio-sandpack",
  "version": "1.0.0",
  "main": "/index.js",
  "dependencies": {
    "react": "latest",
    "react-dom": "latest"
  }
}`,
  "/index.html": `<!DOCTYPE html>\n<html>\n  <head><meta charset=\"UTF-8\" /><title>CipherStudio</title></head>\n  <body><div id=\"root\"></div></body>\n</html>`
};

export default defaultFiles;
