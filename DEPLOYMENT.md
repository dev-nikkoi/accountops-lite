# Deployment Guide for AccountOps Lite

## Quick local deployment

```bash
npm install
npm start
```

Open:

```text
http://localhost:3000
```

Default login:

```text
admin@demo.com
password
```

## Environment variables

Create a `.env` file or set these directly on your hosting provider:

```text
PORT=3000
SESSION_SECRET=replace-this-with-a-long-random-string
```

The app uses `process.env.PORT`, so most hosting platforms will work automatically.

## Deploy to Render

1. Push this project to GitHub.
2. Log in to Render.
3. Click **New +**.
4. Choose **Web Service**.
5. Connect your GitHub repository.
6. Set:

```text
Build Command: npm install
Start Command: npm start
```

7. Add environment variable:

```text
SESSION_SECRET=your-long-random-secret
```

8. Click **Deploy Web Service**.

## Deploy to Railway

1. Push the project to GitHub.
2. Log in to Railway.
3. Create a new project.
4. Select **Deploy from GitHub Repo**.
5. Choose this repository.
6. Add environment variable:

```text
SESSION_SECRET=your-long-random-secret
```

7. Railway should run the app with:

```bash
npm start
```

## Deploy to a VPS with PM2

```bash
git clone your-repo-url
cd accountops-lite
npm install
npm install -g pm2
SESSION_SECRET=your-long-random-secret pm2 start src/server.js --name accountops-lite
pm2 save
```

## Notes about storage

This portfolio version uses JSON file storage located at:

```text
data/accountops-data.json
```

The file is created automatically on first run. For production use, replace this with PostgreSQL or MySQL.

## Recommended production upgrades

Before using this as a real accounting system, add:

- Real database such as PostgreSQL or MySQL
- Stronger password hashing such as bcrypt or Argon2
- CSRF protection
- Backup and restore process
- HTTPS-only deployment
- More complete audit log history
- Unit tests for posting logic

## Render port note

The app already listens on `process.env.PORT` and host `0.0.0.0`, which is required by most Node hosting platforms. Do not hard-code port 3000 for production.
