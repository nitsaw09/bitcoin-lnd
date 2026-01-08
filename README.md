# Lightning Network App

## Overview

This repository holds the code for the frontend and backend of the Lightning Network Application.

## For local development

### Prerequisites

- Node.js (v22 LTS) and npm
- Docker
- PostgreSQL

### Running Locally with Docker Compose

1. Start the containers via `docker compose up -d`
2. Build the project using the standard npm commands
```
cd backend
npm install
npm run build
cd ../frontend
npm install
npm run build
```
3. Start the backend via `cd backend; npm run start`
4. Start the frontend via `cd frontend; npm run dev`
5. Open a browser to `http://localhost:3000`

## Build

Build containers:
```
cd frontend
docker build -t lightning-frontend:latest .
cd ../backend
docker build -t lightning-backend:latest .
```