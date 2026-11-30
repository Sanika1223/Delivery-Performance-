# Delivery Performance Dashboard

An interactive data analytics dashboard built to analyze delivery operations, monitor delivery performance, and identify operational trends across different regions, vehicles, weather conditions, and delivery partners.

## Live Dashboard

**Explore the live project:** [Delivery Performance Dashboard](https://delivery-performance-frontend.vercel.app/)

Visit the website to interact with the dashboard, explore delivery KPIs, analyse performance across regions, and use the available filters and visualisations.

## Project Overview

The Delivery Performance Dashboard is a data analytics project built using a logistics dataset containing **25,000 delivery records**.

The objective is to transform raw delivery data into meaningful business insights using data cleaning, PostgreSQL, SQL analysis, Python-based APIs, and interactive visualizations.

The dashboard helps users explore delivery patterns, understand delivery outcomes, and compare operational performance through interactive filters and charts.

## Key Features

- **Delivery KPIs:** Monitor total deliveries, successful deliveries, delayed deliveries, and failed deliveries.
- **Delivery Distance Analysis:** Analyze delivery volume across different distance ranges.
- **Delivery Status Analysis:** Understand the distribution of delivered, delayed, and failed orders.
- **Vehicle Performance:** Compare delivery volume across different vehicle types.
- **Package Analysis:** Explore delivery distribution by package type.
- **Weather Impact Analysis:** Examine delivery outcomes under different weather conditions.
- **Delivery Partner Performance:** Compare delivery partners based on delivery success.
- **Regional Performance:** Analyze delivery patterns across different regions.
- **Quick Insights:** View important metrics and operational insights.
- **Interactive Filters:** Filter dashboard data by region, delivery status, vehicle type, and weather condition.
- **CSV Export:** Export filtered delivery records.
- **Responsive Design:** Access the dashboard across desktop, tablet, and mobile screen sizes.

## Technologies Used

### Data Analytics

- PostgreSQL
- SQL
- Data Cleaning
- Data Analysis

### Backend

- Python
- FastAPI
- psycopg2

### Frontend

- React
- Vite
- Recharts
- JavaScript
- CSS

### Tools

- Visual Studio Code
- Git
- GitHub

## Dataset

The project uses a delivery logistics dataset containing **25,000 records**.

The dataset includes attributes related to:

- Delivery records
- Delivery partners
- Regions
- Delivery status
- Vehicle types
- Package types
- Weather conditions
- Delivery distance

## Data Quality Note

During data cleaning, invalid values were identified in the delivery time and expected delivery time columns.

These columns were excluded from time-based KPI calculations to avoid producing misleading results.

Therefore, the dashboard focuses on delivery volume, delivery status, delivery distance, regional performance, vehicle types, package categories, and weather-related delivery outcomes.

## Dashboard Insights

The dashboard helps explore:

- Total delivery volume and delivery outcomes.
- Delivery distribution across distance ranges.
- Performance across different vehicle types.
- Package category distribution.
- Weather conditions associated with delivery delays.
- Delivery partner performance.
- Regional delivery patterns.
- Important operational metrics through quick insights.

## Project Structure

```text
Delivery Performance Dashboard/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── App.css
│   ├── package.json
│   └── index.html
│
├── Data/
│   └── Cleaned/
│
├── sql/
│   ├── 01_create_database_tables.sql
│   └── 02_delivery_analysis_queries.sql
│
└── README.md
```

**Note:** The `.env` file contains private configuration and must not be uploaded to GitHub.

## How to Run the Project Locally

### Prerequisites

- Python
- Node.js and npm
- PostgreSQL database
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd "Delivery Performance Dashboard"
```

### 2. Start the Backend

Navigate to the backend directory:

```bash
cd backend
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory and configure your PostgreSQL connection:

```env
DATABASE_URL=your_postgresql_connection_string
```

Start the FastAPI server:

```bash
python -m uvicorn main:app --reload
```

Backend URL:

[http://127.0.0.1:8000](http://127.0.0.1:8000)

API documentation:

[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 3. Start the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

[http://localhost:5173](http://localhost:5173)

## Learning Outcomes

Through this project, I gained practical experience in:

- Cleaning and validating real-world datasets.
- Working with PostgreSQL databases.
- Writing SQL queries for data analysis.
- Analyzing delivery performance and operational trends.
- Developing REST APIs using FastAPI.
- Integrating a React frontend with a Python backend.
- Building interactive charts and KPI visualizations.
- Creating responsive dashboards.
- Presenting analytical findings through data visualization.

## Author

**Sanika Parate**

B.Tech in Computer Science

Data Analyst
