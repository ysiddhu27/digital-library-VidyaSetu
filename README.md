# VidyaSetu — Digital Library & Knowledge Sharing Platform for Government Schools
 
  
**Problem Statement:** - Digital Library and Knowledge Sharing Platform for the educational resources for Government Schools 

## Overview
VidyaSetu is a lightweight, **student-first, offline-capable** digital library and knowledge-sharing platform engineered for government schools across low-bandwidth and rural regions.

## Key Features
1. **Student-First Digital Library & Textbook Reader**
   - Grade 6–12 curriculum books, revision notes, worksheets, and stories.
   - Distraction-free **Book Reader** with chapter navigation, font scaling, Paper / Light / Night themes, **Read-Aloud (Web Speech API)**, chapter completion tracking, and **real client-side PDF download**.
2. **Offline-First & Low-Bandwidth Mode**
   - Real `sw.js` Service Worker + `manifest.webmanifest` PWA setup.
   - Built-in **Offline Mode simulator** (plus automatic `navigator.onLine` detection).
   - **Lite Mode** toggle for 2G/3G devices & compact resource file sizes (KB).
   - **Offline Shelf** with storage meter & automatic **sync queue** for bookmarks, chapter completions, quiz scores, and Q&A posts made offline.
3. **Multilingual Support**
   - Live UI language switcher (**English**, **हिन्दी**, **ಕನ್ನಡ**) plus regional textbooks in native scripts.
4. **Interactive Quizzes & Progress Tracking**
   - Self-paced MCQs with instant explanations, mastery badges, daily reading goal, streak counter, and persistent attempt history.
5. **Teacher-to-Teacher Knowledge Hub & Q&A Forum**
   - Shared lesson plans, low-cost experiment guides, bilingual worksheets, and a moderated upload flow.
   - **Ask & Learn** student doubt forum with Verified Teacher answers and upvotes.
6. **DEO / Admin Analytics Dashboard**
   - Live KPIs, interactive Recharts visualizations (monthly reads vs offline downloads, language share, subject demand).
   - Content moderation queue (`Approve` / `Request Edit`) and rural school delta sync control.

## Running Locally
```bash
npm install
npm run dev
```
Build for production:
```bash
npm run build
npm run preview
```
