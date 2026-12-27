# setup.ps1
Set-Location "$PSScriptRoot"

Write-Host "=== Step 1: CRA + TypeScript init ==="
npx create-react-app . --template typescript

git add .
git commit -m "feat: init cra react-typescript scaffold"

Write-Host "=== Step 2: Install zustand ==="
npm install zustand
git add package.json package-lock.json
git commit -m "feat: add zustand dependency"

Write-Host "=== Step 3: Install supabase ==="
npm install @supabase/supabase-js
git add package.json package-lock.json
git commit -m "feat: add supabase js client"

Write-Host "=== Step 4: Create supabase client and .env.example ==="
$libPath = "src/lib"
if (-not (Test-Path $libPath)) { New-Item -ItemType Directory -Path $libPath }

@'
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
'@ | Out-File "src/lib/supabase.ts" -Encoding utf8

@'
REACT_APP_SUPABASE_URL=
REACT_APP_SUPABASE_ANON_KEY=
'@ | Out-File ".env.example" -Encoding utf8

git add src/lib/supabase.ts .env.example
git commit -m "feat: supabase client setup"

Write-Host "=== Step 5: Create GitHub Actions deploy workflow ==="
$workflowPath = ".github/workflows"
if (-not (Test-Path $workflowPath)) { New-Item -ItemType Directory -Path $workflowPath -Force }

@'
name: Deploy CRA to GitHub Pages
on:
  push:
    branches: [ feat/init-project ]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build
        env:
          REACT_APP_SUPABASE_URL: ${{ secrets.REACT_APP_SUPABASE_URL }}
          REACT_APP_SUPABASE_ANON_KEY: ${{ secrets.REACT_APP_SUPABASE_ANON_KEY }}

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./build

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy
        id: deployment
        uses: actions/deploy-pages@v4
'@ | Out-File ".github/workflows/deploy.yml" -Encoding utf8

git add .github/workflows/deploy.yml
git commit -m "ci: add github actions deploy workflow"

Write-Host "=== Step 6: Update README ==="
$readme = Get-Content "README.md" -Raw
$append = @"

Styling: plain vanilla CSS, no CSS framework.
UI reference: restrained, clean layout from Standard Chartered official site.
"@
($readme + $append) | Out-File "README.md" -Encoding utf8

git add README.md
git commit -m "docs: add styling description"

Write-Host "✅ All setup finished"
