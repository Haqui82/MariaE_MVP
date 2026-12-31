# MaríaE MVP
 
A minimal guide to run the MaríaE web application
(Node.js backend + frontend) locally.
 
## Prerequisites
 
- Node.js (version compatible with the project)
- npm
- MariaDB or MySQL
- Git
- Optional: nodemon for development
 
## Setup
 
### 1. Clone the repository
 
git clone <repo-url>
 
cd MariaE_MVP
 
### 2. Install dependencies
 
npm install
 
### 3. Configure environment variables
 
Copy the provided environment template:
 
cp .env.example .env
 
Open the newly created .env file and configure
the database connection for your environment.
 
Required variables:
 
- SERVER_PORT
- DB_HOST
- DB_PORT
- DB_NAME
- DB_USER
- DB_PASSWORD
 
Use a dedicated database account with
appropriate permissions.
 
Never commit .env or real credentials
to the Git repository.
 
### 4. Configure MariaDB
 
Ensure MariaDB is running.
 
Create or import the application database
using the project's SQL database script.
 
Configure the database account and password
to match the values in .env.
 
### 5. Start the application
 
npm start
 
### 6. Verify the connection
 
Check the terminal for confirmation that:
 
- The Node.js server started successfully.
- Sequelize connected to MariaDB.
 
## Security
 
- Never commit .env files.
- Never include real credentials in .env.example.
- Use separate credentials for development and production.
- Configure production secrets through the hosting provider.
- Rotate credentials if they have been exposed.

## Scripts & How to run
- Production / simple:
  - `npm start`  
    (runs `node MariaE_API/routes/server.js`)

- Development (auto-restart on changes):
  - `npm run dev`  
    (runs `nodemon MariaE_API/routes/server.js`)

- Test:
  - `npm test`  
    Currently a placeholder: prints `No tests` and exits with code 0.

- Directly (when in `MariaE_API/routes`):
  - `node server.js`
  - `npx nodemon server.js`

## Deploying to Vercel
The project root is the Vercel project root. The build copies the complete `Front-End` (HTML, CSS, JavaScript, images, and fonts) into `dist/`; it also places the HTML pages at the output root to preserve existing links. Vercel's filesystem route serves these assets before the homepage fallback.

1. Import this repository into Vercel with the repository root as the **Root Directory**.
2. Set the **Framework Preset** to **Other**, the **Build Command** to `npm run build`, and the **Output Directory** to `dist`.
3. Add `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and `DB_PORT` in **Project Settings → Environment Variables** for each environment that should run the API. Local `.env` values are not automatically deployed.
4. Confirm the Vercel project's production branch matches the branch you push to. Pushes to that branch create production deployments; other branches normally create preview deployments.
5. After deployment, check that `/html/index.html` loads and that `/css/style.css` returns CSS rather than an HTML page. Check the deployment build log if assets are missing.

## Notes
- `server.js` uses `dotenv` to load environment variables.
- Use `npm run dev` for faster local development (nodemon restarts on file changes).
- If you need Windows-friendly env scripting, add `cross-env` and update the `dev` script accordingly.

## Expected output
When the server starts successfully you'll see something similar to:
```
Servidor ejecutándose en http://localhost:10000
```
