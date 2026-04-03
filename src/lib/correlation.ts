/**
 * Statistical functions for correlation analysis
 * Used for THI vs Production Rate analysis
 */

export interface CorrelationResult {
  r: number;
  p: number;
  n: number;
  slope: number;
  intercept: number;
}

/**
 * Calculate Pearson correlation coefficient
 */
export function pearsonCorrelation(x: number[], y: number[]): CorrelationResult {
  const n = Math.min(x.length, y.length);
  if (n < 3) return { r: 0, p: 1, n, slope: 0, intercept: 0 };

  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
  const sumX2 = x.reduce((acc, xi) => acc + xi * xi, 0);
  const sumY2 = y.reduce((acc, yi) => acc + yi * yi, 0);

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt(
    (n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY)
  );

  if (denominator === 0) return { r: 0, p: 1, n, slope: 0, intercept: 0 };

  const r = numerator / denominator;

  // t-test for significance
  const t = r * Math.sqrt((n - 2) / (1 - r * r));
  const p = tDistributionPValue(Math.abs(t), n - 2);

  // Linear regression: y = slope * x + intercept
  const slope = numerator / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return {
    r: Math.round(r * 1000) / 1000,
    p: Math.round(p * 10000) / 10000,
    n,
    slope: Math.round(slope * 100) / 100,
    intercept: Math.round(intercept * 100) / 100,
  };
}

/**
 * Approximate two-tailed p-value from t-distribution
 */
function tDistributionPValue(t: number, df: number): number {
  // Approximation using the incomplete beta function
  const x = df / (df + t * t);
  const a = df / 2;
  const b = 0.5;
  const p = incompleteBeta(x, a, b);
  return Math.min(1, Math.max(0, p));
}

function incompleteBeta(x: number, a: number, b: number): number {
  // Simple approximation for p-value
  if (x <= 0) return 0;
  if (x >= 1) return 1;

  const bt =
    Math.exp(
      lnGamma(a + b) -
        lnGamma(a) -
        lnGamma(b) +
        a * Math.log(x) +
        b * Math.log(1 - x)
    );

  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betaCF(x, a, b)) / a;
  }
  return 1 - (bt * betaCF(1 - x, b, a)) / b;
}

function betaCF(x: number, a: number, b: number): number {
  const maxIter = 100;
  const eps = 1e-10;
  let am = 1,
    bm = 1,
    az = 1;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let bz = 1 - (qab * x) / qap;

  for (let m = 1; m <= maxIter; m++) {
    const em = m;
    const tem = em + em;
    let d = (em * (b - em) * x) / ((qam + tem) * (a + tem));
    const ap = az + d * am;
    const bp = bz + d * bm;
    d = (-(a + em) * (qab + em) * x) / ((a + tem) * (qap + tem));
    const app = ap + d * az;
    const bpp = bp + d * bz;
    const aold = az;
    am = ap / bpp;
    bm = bp / bpp;
    az = app / bpp;
    bz = 1;
    if (Math.abs(az - aold) < eps * Math.abs(az)) return az;
  }
  return az;
}

function lnGamma(x: number): number {
  const g = 7;
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (x < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * x)) - lnGamma(1 - x);
  }
  x -= 1;
  let a = c[0];
  const t = x + g + 0.5;
  for (let i = 1; i < g + 2; i++) {
    a += c[i] / (x + i);
  }
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

/**
 * Build correlation matrix from multiple variables
 */
export function correlationMatrix(
  data: Record<string, number[]>
): Record<string, Record<string, number>> {
  const keys = Object.keys(data);
  const matrix: Record<string, Record<string, number>> = {};

  for (const k1 of keys) {
    matrix[k1] = {};
    for (const k2 of keys) {
      const result = pearsonCorrelation(data[k1], data[k2]);
      matrix[k1][k2] = result.r;
    }
  }

  return matrix;
}
