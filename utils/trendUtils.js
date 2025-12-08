// utils/trendUtils.js

export function computeTrend(dailyArray, window = 7) {
    // dailyArray: [{date: "2025-01-03", steps: xxx}, ...] sorted ASC

    const n = dailyArray.length;
    if (n === 0) return null;

    const y = dailyArray.map(d => d.steps);
    const x = [...Array(n).keys()];

    // -------- Linear Regression Slope --------
    const xMean = avg(x);
    const yMean = avg(y);

    let num = 0, den = 0;
    for (let i = 0; i < n; i++) {
        num += (x[i] - xMean) * (y[i] - yMean);
        den += (x[i] - xMean) ** 2;
    }

    const slope = den === 0 ? 0 : num / den;

    // -------- Moving Average --------
    const movingAvg = [];
    for (let i = 0; i < n; i++) {
        const start = Math.max(0, i - window + 1);
        const sub = y.slice(start, i + 1);
        movingAvg.push({
            date: dailyArray[i].date,
            avg: Math.round(avg(sub)),
        });
    }

    // -------- Percent Change --------
    const firstAvg = avg(y.slice(0, Math.min(window, n)));
    const lastAvg = avg(y.slice(-Math.min(window, n)));
    const percentChange = firstAvg === 0 ? 0 : ((lastAvg - firstAvg) / firstAvg) * 100;

    // -------- Consistency Score --------
    // Đánh giá độ đều đặn (ít dao động -> cao)
    const deviation = stdDev(y);
    const consistency = Math.max(0, 100 - deviation / 10);

    // -------- Volatility --------
    const diffs = [];
    for (let i = 1; i < y.length; i++) diffs.push(Math.abs(y[i] - y[i-1]));
    const volatility = Math.round(avg(diffs));

    // -------- Active Streak --------
    const streak = computeStreak(dailyArray);

    // -------- Trend Label --------
    const label = slope > 5 ? "increasing"
                : slope < -5 ? "decreasing"
                : "stable";

    return {
        slope,
        trendLabel: label,
        movingAvg,
        percentChange: Number(percentChange.toFixed(2)),
        consistency: Number(consistency.toFixed(2)),
        volatility,
        streak,
        startDate: dailyArray[0].date,
        endDate: dailyArray[n - 1].date
    };
}

// ----- Helper functions -----
function avg(arr) {
    return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function stdDev(arr) {
    const mean = avg(arr);
    const sq = arr.map(x => (x - mean) ** 2);
    return Math.sqrt(avg(sq));
}

function computeStreak(dArr) {
    let streak = 0;
    for (let i = dArr.length - 1; i >= 0; i--) {
        if (dArr[i].steps >= 8000) streak++;
        else break;
    }
    return streak;
}
