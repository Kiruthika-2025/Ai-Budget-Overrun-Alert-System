/**
 * Simple K-Means Clustering for Spending Behaviour Analysis
 */

const calculateDistance = (point1, point2) => {
    return Math.sqrt(
        Object.keys(point1).reduce((sum, key) => sum + Math.pow(point1[key] - (point2[key] || 0), 2), 0)
    );
};

const kMeans = (data, k = 3, maxIterations = 10) => {
    if (!data || data.length === 0) return null;

    // Initialize centroids (simple sampling)
    let centroids = data.slice(0, k).map(p => ({ ...p }));
    let clusters = new Array(k).fill(0).map(() => []);

    for (let iter = 0; iter < maxIterations; iter++) {
        clusters = new Array(k).fill(0).map(() => []);

        // Assignment step
        data.forEach(point => {
            let minDist = Infinity;
            let clusterIdx = 0;
            centroids.forEach((c, idx) => {
                const dist = calculateDistance(point, c);
                if (dist < minDist) {
                    minDist = dist;
                    clusterIdx = idx;
                }
            });
            clusters[clusterIdx].push(point);
        });

        // Update step
        let centersChanged = false;
        centroids = centroids.map((c, idx) => {
            const cluster = clusters[idx];
            if (cluster.length === 0) return c;

            const newCenter = {};
            Object.keys(c).forEach(key => {
                newCenter[key] = cluster.reduce((sum, p) => sum + p[key], 0) / cluster.length;
            });

            if (calculateDistance(c, newCenter) > 0.001) centersChanged = true;
            return newCenter;
        });

        if (!centersChanged) break;
    }

    return { centroids, clusters };
};

/**
 * Classify a user based on their features and global centroids
 */
const classifyUser = (userFeatures, centroids) => {
    let minDist = Infinity;
    let label = 'Balanced';
    let clusterIdx = 0;

    centroids.forEach((c, idx) => {
        const dist = calculateDistance(userFeatures, c);
        if (dist < minDist) {
            minDist = dist;
            clusterIdx = idx;
        }
    });

    // Label based on budget_usage_ratio (intensity)
    // We sort centroids by budget_usage_ratio to identify tiers
    const sortedIndices = centroids
        .map((c, idx) => ({ idx, usage: c.budget_usage_ratio }))
        .sort((a, b) => a.usage - b.usage);

    if (sortedIndices.length <= 1) return 'Balanced';

    if (clusterIdx === sortedIndices[0].idx) return 'Conservative';
    if (clusterIdx === sortedIndices[sortedIndices.length - 1].idx) return 'High-Risk';
    return 'Balanced';
};

module.exports = { kMeans, classifyUser };
