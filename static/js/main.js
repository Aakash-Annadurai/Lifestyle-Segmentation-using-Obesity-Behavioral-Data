document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('prediction-form');
    const resultCard = document.getElementById('result-card');
    const clusterName = document.getElementById('cluster-name');
    const clusterDesc = document.getElementById('cluster-desc');
    const clusterId = document.getElementById('cluster-id');

    // Descriptions for clusters
    const descriptions = {
        "Healthy Lifestyle": "Subject exhibits high physical activity and optimal screen time. Dietary habits indicate a favorable behavior profile.",
        "Moderate Lifestyle": "Subject exhibits average values across behavioral variables. Habits are balanced without extremes.",
        "Active Mixed Behavior": "Subject combines higher physical activity with greater sedentary behavior (e.g., screen time).",
        "Diet-Focused / Balanced": "Subject shows strong dietary habits but moderate physical activity."
    };

    // Load Visualization
    const loadViz = async () => {
        try {
            const response = await fetch('/get_clusters');
            const data = await response.json();
            
            // Render Plotly chart
            Plotly.newPlot('cluster-plot', data.data, data.layout, {
                responsive: true,
                displayModeBar: true
            });
        } catch (err) {
            console.error('Error loading visualization:', err);
            document.getElementById('cluster-plot').innerHTML = '<p>Error loading visualization data.</p>';
        }
    };

    loadViz();

    // Handle Prediction
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Show loading state on button
        const btn = form.querySelector('button[type="submit"]');
        const originalBtnText = btn.innerText;
        btn.innerText = 'Analyzing...';
        btn.disabled = true;

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // Convert numeric strings to numbers
        ['FCVC', 'NCP', 'CH2O', 'FAF', 'TUE'].forEach(key => {
            if (data[key]) data[key] = parseFloat(data[key]);
        });

        try {
            const response = await fetch('/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                // Update UI
                clusterName.textContent = result.label;
                clusterId.textContent = result.cluster + 1;
                clusterDesc.textContent = descriptions[result.label] || "Cluster identified successfully.";
                
                resultCard.classList.remove('hidden');
            } else {
                alert('Error: ' + result.error);
            }
        } catch (err) {
            alert('Error connecting to server.');
            console.error(err);
        } finally {
            btn.innerText = originalBtnText;
            btn.disabled = false;
        }
    });
});
