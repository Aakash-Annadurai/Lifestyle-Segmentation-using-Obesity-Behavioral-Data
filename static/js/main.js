document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('prediction-form');
    const resultCard = document.getElementById('result-card');
    const clusterName = document.getElementById('cluster-name');
    const clusterDesc = document.getElementById('cluster-desc');
    const clusterId = document.getElementById('cluster-id');

    // Descriptions for clusters
    const descriptions = {
        "Healthy Lifestyle": "You maintain an excellent balance with high physical activity and optimal screen time. Your dietary habits support a high-performance lifestyle.",
        "Moderate Lifestyle": "Your habits are balanced but have room for optimization. Consistent exercise and mindful eating could elevate your health score further.",
        "Active Mixed Behavior": "You are physically active but also spend significant time in sedentary activities. Focusing on reducing screen time could yield significant benefits.",
        "Diet-Focused / Balanced": "Your primary focus is on nutrition. While your diet is strong, increasing physical activity would help achieve a more holistic health profile."
    };

    // Load Visualization
    const loadViz = async () => {
        try {
            const response = await fetch('/get_clusters');
            const data = await response.json();
            Plotly.newPlot('cluster-plot', data.data, data.layout, {
                responsive: true,
                displayModeBar: false
            });
        } catch (err) {
            console.error('Error loading visualization:', err);
        }
    };

    loadViz();

    // Handle Prediction
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Show loading state on button
        const btn = form.querySelector('.submit-btn');
        const originalBtnText = btn.innerHTML;
        btn.innerHTML = '<span class="loader-small"></span> Analyzing...';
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
                clusterId.textContent = `#${result.cluster + 1}`;
                clusterDesc.textContent = descriptions[result.label] || "Cluster identified successfully.";
                
                resultCard.classList.remove('hidden');
                resultCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                
                // Highlight the point in Plotly (optional/advanced)
                // For now, just show the card
            } else {
                alert('Error: ' + result.error);
            }
        } catch (err) {
            alert('Error connecting to server.');
            console.error(err);
        } finally {
            btn.innerHTML = originalBtnText;
            btn.disabled = false;
        }
    });
});
