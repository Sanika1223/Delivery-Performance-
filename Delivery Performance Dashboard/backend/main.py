
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import get_db_connection

app = FastAPI(title="Delivery Performance Dashboard API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://delivery-performance-frontend.vercel.app",
        "https://delivery-performance-frontend-nd7qb7808.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def build_filters(region="All", status="All"):
    conditions = []
    params = []

    if region.lower() != "all":
        conditions.append("LOWER(region) = LOWER(%s)")
        params.append(region)

    if status.lower() != "all":
        conditions.append("LOWER(delivery_status) = LOWER(%s)")
        params.append(status)

    where_clause = (
        "WHERE " + " AND ".join(conditions)
        if conditions else ""
    )

    return where_clause, params


def fetch_breakdown(column, region="All", status="All"):
    connection = get_db_connection()

    try:
        cursor = connection.cursor()
        where_clause, params = build_filters(region, status)

        query = f"""
            SELECT
                {column} AS name,
                COUNT(*) AS value
            FROM delivery_analysis
            {where_clause}
            {"AND" if where_clause else "WHERE"} {column} IS NOT NULL
            GROUP BY {column}
            ORDER BY value DESC;
        """

        cursor.execute(query, params)
        results = cursor.fetchall()

        return [
            {"name": str(row[0]), "value": row[1]}
            for row in results
        ]

    finally:
        connection.close()


@app.get("/")
def home():
    return {"message": "Delivery Performance API is running"}


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}


@app.get("/api/db-test")
def database_test():
    connection = get_db_connection()

    try:
        cursor = connection.cursor()
        cursor.execute("SELECT current_database();")
        database_name = cursor.fetchone()[0]
        cursor.close()

        return {
            "status": "connected",
            "database": database_name
        }

    finally:
        connection.close()


@app.get("/api/regions")
def get_regions():
    connection = get_db_connection()

    try:
        cursor = connection.cursor()
        cursor.execute("""
            SELECT DISTINCT region
            FROM delivery_analysis
            WHERE region IS NOT NULL
            ORDER BY region;
        """)

        return [row[0] for row in cursor.fetchall()]

    finally:
        connection.close()


@app.get("/api/status-options")
def get_status_options():
    connection = get_db_connection()

    try:
        cursor = connection.cursor()
        cursor.execute("""
            SELECT DISTINCT delivery_status
            FROM delivery_analysis
            WHERE delivery_status IS NOT NULL
            ORDER BY delivery_status;
        """)

        return [row[0] for row in cursor.fetchall()]

    finally:
        connection.close()


@app.get("/api/total-deliveries")
def total_deliveries(
    region: str = "All",
    status: str = "All"
):
    connection = get_db_connection()

    try:
        cursor = connection.cursor()
        where_clause, params = build_filters(region, status)

        cursor.execute(
            f"""
            SELECT COUNT(*)
            FROM delivery_analysis
            {where_clause};
            """,
            params
        )

        return {"total_deliveries": cursor.fetchone()[0]}

    finally:
        connection.close()


@app.get("/api/delivery-status")
def delivery_status(
    region: str = "All",
    status: str = "All"
):
        return fetch_breakdown(
        "delivery_status", region, status
    )

@app.get("/api/regional-performance")
def regional_performance(
    region: str = "All",
    status: str = "All"
):
    connection = get_db_connection()

    try:
        cursor = connection.cursor()
        where_clause, params = build_filters(region, status)

        cursor.execute(
            f"""
            SELECT
                region,
                COUNT(*) AS total_deliveries
            FROM delivery_analysis
            {where_clause}
            {"AND" if where_clause else "WHERE"} region IS NOT NULL
            GROUP BY region
            ORDER BY total_deliveries DESC;
            """,
            params
        )

        return [
            {
                "region": row[0],
                "total_deliveries": row[1]
            }
            for row in cursor.fetchall()
        ]

    finally:
        connection.close()


@app.get("/api/package-type-breakdown")
def package_type_breakdown(
    region: str = "All",
    status: str = "All"
):
    return fetch_breakdown(
        "package_type", region, status
    )


@app.get("/api/vehicle-type-breakdown")
def vehicle_type_breakdown(
    region: str = "All",
    status: str = "All"
):
    return fetch_breakdown(
        "vehicle_type", region, status
    )


@app.get("/api/delivery-mode-breakdown")
def delivery_mode_breakdown(
    region: str = "All",
    status: str = "All"
):
    return fetch_breakdown(
        "delivery_mode", region, status
    )


@app.get("/api/weather-breakdown")
def weather_breakdown(
    region: str = "All",
    status: str = "All"
):
    return fetch_breakdown(
        "weather_condition", region, status
    )


@app.get("/api/delivery-partner-breakdown")
def delivery_partner_breakdown(
    region: str = "All",
    status: str = "All"
):
    return fetch_breakdown(
        "delivery_partner", region, status
    )


@app.get("/api/table-columns")
def table_columns():
    connection = get_db_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            SELECT column_name
            FROM information_schema.columns
            WHERE table_name = 'delivery_analysis'
            ORDER BY ordinal_position;
        """)

        return [row[0] for row in cursor.fetchall()]

    finally:
        connection.close()
