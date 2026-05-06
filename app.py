import pandas as pd
import numpy as np
from flask import Flask, render_template, request, jsonify
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
import plotly.express as px
import plotly.graph_objects as go
import json

app = Flask(__name__)

# Global variables to store model and data
df = None
pca_model = None
kmeans_model = None
scaler = None
feature_columns = [
    "FAVC", "FCVC", "NCP", "CAEC", "SMOKE", 
    "CH2O", "SCC", "FAF", "TUE", "CALC", "MTRANS"
]
cluster_labels = [
    "Healthy Lifestyle",
    "Moderate Lifestyle",
    "Active Mixed Behavior",
    "Diet-Focused / Balanced"
]

def initialize_ml():
    global df, pca_model, kmeans_model, scaler, data_encoded_cols
    
    # Load data
    data = pd.read_csv('Obesity.csv')
    lifestyle_data = data[feature_columns]
    
    # One-hot encoding (similar to model.matrix in R)
    data_encoded = pd.get_dummies(lifestyle_data, drop_first=False)
    data_encoded_cols = data_encoded.columns.tolist()
    
    # Scaling
    scaler = StandardScaler()
    scaled_data = scaler.fit_transform(data_encoded)
    
    # PCA
    pca_model = PCA(n_components=3)
    pca_data = pca_model.fit_transform(scaled_data)
    
    # K-Means (4 clusters as per R script)
    kmeans_model = KMeans(n_clusters=4, random_state=42, n_init=10)
    kmeans_model.fit(pca_data)
    
    # Store for visualization
    df = pd.DataFrame(pca_data, columns=['PC1', 'PC2', 'PC3'])
    df['Cluster'] = kmeans_model.labels_
    df['ClusterLabel'] = df['Cluster'].apply(lambda x: cluster_labels[x])

initialize_ml()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    try:
        user_data = request.json
        # Create a dataframe from user input
        input_df = pd.DataFrame([user_data])
        
        # Ensure all columns are present for dummy encoding
        # This is a bit tricky with get_dummies, so we align with training columns
        input_encoded = pd.get_dummies(input_df)
        
        # Fill missing columns with 0
        for col in data_encoded_cols:
            if col not in input_encoded:
                input_encoded[col] = 0
        
        # Reorder columns to match training
        input_encoded = input_encoded[data_encoded_cols]
        
        # Scale
        input_scaled = scaler.transform(input_encoded)
        
        # PCA
        input_pca = pca_model.transform(input_scaled)
        
        # Predict
        cluster_idx = kmeans_model.predict(input_pca)[0]
        
        return jsonify({
            'cluster': int(cluster_idx),
            'label': cluster_labels[cluster_idx],
            'pca': input_pca.tolist()[0]
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/get_clusters')
def get_clusters():
    # Return subset of data for visualization to keep it fast
    sample_df = df.sample(min(1000, len(df)))
    fig = px.scatter_3d(
        sample_df, x='PC1', y='PC2', z='PC3',
        color='ClusterLabel',
        title='Lifestyle Segments Visualization',
        color_discrete_sequence=px.colors.qualitative.Safe
    )
    fig.update_layout(
        scene=dict(
            xaxis_title='Activity Level',
            yaxis_title='Dietary Habits',
            zaxis_title='Sedentary Behavior'
        ),
        margin=dict(l=0, r=0, b=0, t=30),
        paper_bgcolor='rgba(0,0,0,0)',
        plot_bgcolor='rgba(0,0,0,0)',
        font=dict(color="black")
    )
    return jsonify(json.loads(fig.to_json()))

if __name__ == '__main__':
    app.run(debug=True)
