cd "D:\3T-System-App V3"
git init
git checkout -b main
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/<jorradol>/3TSystem.git
git push -u origin main<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1GdhfaubMRByEM8fEnAq3zZe19Oin6SWJ

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
