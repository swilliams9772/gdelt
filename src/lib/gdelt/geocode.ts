const COUNTRY_COORDS: Record<string, [number, number]> = {
  "United States": [-98.58, 39.83],
  "United Kingdom": [-1.17, 52.35],
  "Canada": [-106.35, 56.13],
  "Australia": [133.78, -25.27],
  "India": [78.96, 20.59],
  "China": [104.19, 35.86],
  "Japan": [138.25, 36.20],
  "Germany": [10.45, 51.17],
  "France": [2.21, 46.23],
  "Brazil": [-51.93, -14.24],
  "Russia": [105.32, 61.52],
  "South Korea": [127.77, 35.91],
  "Italy": [12.57, 41.87],
  "Spain": [-3.75, 40.46],
  "Mexico": [-102.55, 23.63],
  "Turkey": [35.24, 38.96],
  "Indonesia": [113.92, -0.79],
  "Netherlands": [5.29, 52.13],
  "Saudi Arabia": [45.08, 23.89],
  "Switzerland": [8.23, 46.82],
  "Argentina": [-63.62, -38.42],
  "Sweden": [18.64, 60.13],
  "Poland": [19.15, 51.92],
  "Belgium": [4.47, 50.50],
  "Norway": [8.47, 60.47],
  "Austria": [14.55, 47.52],
  "Nigeria": [8.68, 9.08],
  "Israel": [34.85, 31.05],
  "Ireland": [-8.24, 53.41],
  "Denmark": [9.50, 56.26],
  "Singapore": [103.82, 1.35],
  "Malaysia": [101.98, 4.21],
  "Philippines": [121.77, 12.88],
  "Thailand": [100.99, 15.87],
  "Colombia": [-74.30, 4.57],
  "South Africa": [22.94, -30.56],
  "Egypt": [30.80, 26.82],
  "Pakistan": [69.35, 30.38],
  "Chile": [-71.54, -35.68],
  "Finland": [25.75, 61.92],
  "Portugal": [-8.22, 39.40],
  "Czech Republic": [15.47, 49.82],
  "Romania": [24.97, 45.94],
  "New Zealand": [174.89, -40.90],
  "Greece": [21.82, 39.07],
  "Iraq": [43.68, 33.22],
  "Iran": [53.69, 32.43],
  "Ukraine": [31.17, 48.38],
  "Vietnam": [108.28, 14.06],
  "Peru": [-75.02, -9.19],
  "Bangladesh": [90.36, 23.68],
  "Hungary": [19.50, 47.16],
  "Serbia": [21.01, 44.02],
  "Kenya": [37.91, -0.02],
  "Morocco": [-7.09, 31.79],
  "Ethiopia": [40.49, 9.15],
  "Ghana": [-1.02, 7.95],
  "Tanzania": [34.89, -6.37],
  "Afghanistan": [67.71, 33.94],
  "Syria": [38.99, 34.80],
  "Lebanon": [35.86, 33.85],
  "Jordan": [36.24, 30.59],
  "Cuba": [-77.78, 21.52],
  "Venezuela": [-66.59, 6.42],
  "Myanmar": [95.96, 21.91],
  "Sri Lanka": [80.77, 7.87],
  "Taiwan": [120.96, 23.70],
  "Qatar": [51.18, 25.35],
  "Tunisia": [9.54, 33.89],
  "Algeria": [1.66, 28.03],
  "Libya": [17.23, 26.34],
  "Yemen": [48.52, 15.55],
  "Sudan": [30.22, 12.86],
  "Zimbabwe": [29.15, -19.02],
  "Cameroon": [12.35, 7.37],
  "Somalia": [46.20, 5.15],
  "Uganda": [32.29, 1.37],
  "Nepal": [84.12, 28.39],
  "North Korea": [127.51, 40.34],
  "Kuwait": [47.48, 29.31],
  "Bahrain": [50.56, 26.07],
  "Oman": [55.92, 21.51],
  "Palestine": [35.23, 31.95],
  "Georgia": [43.36, 42.32],
  "Azerbaijan": [47.58, 40.14],
  "Armenia": [45.04, 40.07],
  "Latvia": [24.60, 56.88],
  "Lithuania": [23.88, 55.17],
  "Estonia": [25.01, 58.60],
  "Slovakia": [19.70, 48.67],
  "Croatia": [15.20, 45.10],
  "Slovenia": [14.55, 46.15],
  "Bosnia": [17.68, 43.92],
  "Montenegro": [19.37, 42.71],
  "North Macedonia": [21.75, 41.51],
  "Albania": [20.17, 41.15],
  "Moldova": [28.37, 47.41],
  "Belarus": [27.95, 53.71],
  "Costa Rica": [-84.09, 9.75],
  "Panama": [-80.78, 8.54],
  "Ecuador": [-78.18, -1.83],
  "Bolivia": [-63.59, -16.29],
  "Paraguay": [-58.44, -23.44],
  "Uruguay": [-55.77, -32.52],
  "Honduras": [-86.24, 15.20],
  "Guatemala": [-90.23, 15.78],
  "El Salvador": [-88.90, 13.79],
  "Nicaragua": [-85.21, 12.87],
  "Dominican Republic": [-70.16, 18.74],
  "Haiti": [-72.29, 18.97],
  "Jamaica": [-77.30, 18.11],
  "Senegal": [-14.45, 14.50],
  "Ivory Coast": [-5.55, 7.54],
  "Mali": [-4.00, 17.57],
  "Burkina Faso": [-1.56, 12.24],
  "Niger": [8.08, 17.61],
  "Chad": [18.73, 15.45],
  "Congo": [21.76, -4.04],
  "Angola": [17.87, -11.20],
  "Mozambique": [35.53, -18.67],
  "Madagascar": [46.87, -18.77],
  "Zambia": [27.85, -13.13],
  "Malawi": [34.30, -13.25],
  "Rwanda": [29.87, -1.94],
  "Burundi": [29.92, -3.37],
  "Namibia": [18.49, -22.96],
  "Botswana": [24.68, -22.33],
  "Papua New Guinea": [143.96, -6.31],
  "Cambodia": [104.99, 12.57],
  "Laos": [102.50, 19.86],
  "Mongolia": [103.85, 46.86],
  "Kazakhstan": [66.92, 48.02],
  "Uzbekistan": [64.59, 41.38],
  "Turkmenistan": [59.56, 38.97],
  "Kyrgyzstan": [74.77, 41.20],
  "Tajikistan": [71.28, 38.86],
};

const JITTER_RANGE = 2.5;

function jitter(): number {
  return (Math.random() - 0.5) * JITTER_RANGE;
}

export function countryToCoords(country: string): [number, number] | null {
  const coords = COUNTRY_COORDS[country];
  if (!coords) {
    for (const [name, c] of Object.entries(COUNTRY_COORDS)) {
      if (country.toLowerCase().includes(name.toLowerCase()) ||
          name.toLowerCase().includes(country.toLowerCase())) {
        return [c[0] + jitter(), c[1] + jitter()];
      }
    }
    return null;
  }
  return [coords[0] + jitter(), coords[1] + jitter()];
}

export function getCountryCenter(country: string): [number, number] | null {
  const coords = COUNTRY_COORDS[country];
  if (coords) return coords;
  for (const [name, c] of Object.entries(COUNTRY_COORDS)) {
    if (country.toLowerCase().includes(name.toLowerCase()) ||
        name.toLowerCase().includes(country.toLowerCase())) {
      return c;
    }
  }
  return null;
}
