# Lifestyle Clustering Web Application 🧬

A premium, interactive web application that uses unsupervised Machine Learning (K-Means Clustering & PCA) to segment users into health behavioral groups based on their lifestyle habits.

## 🚀 Deployment Guide

### 1. Push to GitHub
1. Initialize a new git repository: `git init`
2. Add files: `git add .`
3. Commit: `git commit -m "Initial commit"`
4. Create a new repository on GitHub and push your code.

### 2. Host on Render
1. Go to [Render.com](https://render.com) and sign in.
2. Click **New +** and select **Web Service**.
3. Connect your GitHub repository.
4. **Settings:**
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`
5. Click **Deploy Web Service**.

## 🛠️ Tech Stack
- **Backend**: Python (Flask)
- **Machine Learning**: Scikit-Learn (K-Means, PCA)
- **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism), Javascript
- **Visualizations**: Plotly.js (3D Cluster Projection)

## 📁 Project Structure
- `app.py`: Flask server & ML logic (Replaces original R processing).
- `templates/`: HTML structure.
- `static/css/`: Premium design & animations.
- `static/js/`: Frontend interactivity & API integration.
- `Obesity.csv`: Dataset used for training the clustering model.
- `requirements.txt`: Python dependencies.
- `Procfile`: Deployment configuration for Render.
