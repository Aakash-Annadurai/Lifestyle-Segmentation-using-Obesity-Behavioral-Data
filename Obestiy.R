install.packages(c("tidyverse","caret","cluster","factoextra",
                   "corrplot","e1071","arules","arulesViz"))
library(tidyverse)
library(caret)
library(cluster)
library(factoextra)
library(corrplot)
library(e1071)
library(arules)
library(arulesViz)

# Data loading
obesity = read.csv('Obesity.csv')
cols <- c(
  "FAVC",   # high-calorie food
  "FCVC",   # vegetable consumption
  "NCP",    # number of meals
  "CAEC",   # snacking
  "SMOKE",
  "CH2O",   # water intake
  "SCC",    # calorie monitoring
  "FAF",    # physical activity
  "TUE",    # screen time
  "CALC",   # alcohol consumption
  "MTRANS"  # transport type
)

lifestyle_data <- obesity[, cols]

# Basic Stats and Preprocessing
str(lifestyle_data)
summary(lifestyle_data)
colSums(is.na(lifestyle_data)) # No null values

# EDA
numeric_data <- lifestyle_data %>% select_if(is.numeric)
cor_matrix <- cor(numeric_data)
corrplot(cor_matrix, method="color")

# Encoding and Scaling
data_encoded <- model.matrix(~ . -1, data = lifestyle_data)
scaled_data <- scale(data_encoded)

# PCA (Dimensionality Reduction)
pca <- prcomp(scaled_data)
pca_data <- pca$x[, 1:3]
summary(pca)
fviz_eig(pca)

# Elbow Method and K-Means
set.seed(42)
idx <- sample(1:nrow(pca_data), 2000)
wcss = vector()
for (i in 1:11) wcss[i] = sum(kmeans(pca_data[idx,],i)$withinss)
plot(1:11, wcss, type = 'b', main=paste("Elbow"), xlab = 'No. of clusters', ylab = 'WCSS')
kmeans = kmeans(x=pca_data[idx,], centers = 4)
ykmeans = kmeans$cluster
cluster_means <- aggregate(lifestyle_data[idx, ],
                           by = list(cluster = kmeans$cluster),
                           mean)
cluster_means
# Feature-wise comparisons indicate that 
# Cluster means indicate that the Healthy Lifestyle group has the highest physical activity 
# and lowest screen time, reflecting the most favorable behavior profile. 
# The Diet-Focused Balanced group shows strong dietary habits but moderate activity. 
# The Moderate Lifestyle group exhibits average values across variables, 
# Active Mixed group combines higher activity with greater sedentary behavior, indicating mixed lifestyle patterns.

cluster_labels <- c(
  "Healthy Lifestyle",
  "Moderate Lifestyle",
  "Active Mixed Behavior",
  "Diet-Focused / Balanced"
)
palette("R3") 
clusplot(pca_data[idx,], ykmeans, line = 0, shade = TRUE, color = TRUE, labels = 2, 
         span = TRUE, main = paste('Cluster Plot - Obesity'))
legend("topleft",
       legend = cluster_labels,
       col = palette()[c(2,4,6,3)],
       pch = 19,
       bty = "n")
aggregate(pca_data[idx, ],
          by = list(Cluster = cluster_labels[ykmeans]),
         mean)

sil <- silhouette(ykmeans, dist(pca_data[idx, ]))

mean(sil[, 3])   # average silhouette score

# Conclusion
# Clustering revealed four distinct lifestyle patterns within the dataset. 
# The Healthy Lifestyle group demonstrated the highest physical activity and 
# lowest screen time, while the Diet-Focused Balanced group showed good dietary habits with moderate activity. 
# A Moderate Lifestyle group displayed average behaviors, and an Active but High Screen-Time group reflected mixed 
# habits with higher sedentary tendencies. These findings highlight that lifestyle behaviors form meaningful segments, 
# illustrating the usefulness of clustering for understanding obesity-related patterns.
# with the two components explaining 67% of the variance.