from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from database import get_db_connection
import csv, io

app = FastAPI(title="Delivery Performance Dashboard API")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173","http://127.0.0.1:5173","https://delivery-performance-frontend.vercel.app","https://delivery-performance-frontend-nd7qb7808.vercel.app"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

def filters(region="All", status="All", vehicle="All", weather="All"):
    cond, args = [], []
    for col, val in [("region",region),("delivery_status",status),("vehicle_type",vehicle),("weather_condition",weather)]:
        if val and val.lower() != "all":
            cond.append(f"LOWER({col})=LOWER(%s)"); args.append(val)
    return ("WHERE "+" AND ".join(cond) if cond else ""), args

def rows(sql,args=()):
    con=get_db_connection()
    try:
        cur=con.cursor();cur.execute(sql,args);return cur.fetchall()
    finally: con.close()

def breakdown(col,region="All",status="All",vehicle="All",weather="All"):
    w,p=filters(region,status,vehicle,weather)
    return [{"name":str(r[0]),"value":int(r[1])} for r in rows(f"SELECT {col},COUNT(*) FROM delivery_analysis {w} {'AND' if w else 'WHERE'} {col} IS NOT NULL GROUP BY {col} ORDER BY COUNT(*) DESC",p)]

@app.get("/")
def home(): return {"message":"Delivery Performance API is running"}
@app.get("/api/health")
def health(): return {"status":"healthy"}

@app.get("/api/filter-options")
def filter_options():
    r=rows("""SELECT
      (SELECT COALESCE(json_agg(v),'[]'::json) FROM (SELECT DISTINCT region v FROM delivery_analysis WHERE region IS NOT NULL ORDER BY v) a),
      (SELECT COALESCE(json_agg(v),'[]'::json) FROM (SELECT DISTINCT vehicle_type v FROM delivery_analysis WHERE vehicle_type IS NOT NULL ORDER BY v) b),
      (SELECT COALESCE(json_agg(v),'[]'::json) FROM (SELECT DISTINCT weather_condition v FROM delivery_analysis WHERE weather_condition IS NOT NULL ORDER BY v) c)""")[0]
    return {"regions":r[0] or [],"vehicles":r[1] or [],"weather":r[2] or []}

@app.get("/api/total-deliveries")
def total(region:str="All",status:str="All",vehicle:str="All",weather:str="All"):
    w,p=filters(region,status,vehicle,weather);return {"total_deliveries":int(rows(f"SELECT COUNT(*) FROM delivery_analysis {w}",p)[0][0])}
@app.get("/api/delivery-status")
def status(region:str="All",status:str="All",vehicle:str="All",weather:str="All"): return breakdown("delivery_status",region,status,vehicle,weather)
@app.get("/api/vehicle-type-breakdown")
def vehicle(region:str="All",status:str="All",vehicle:str="All",weather:str="All"): return breakdown("vehicle_type",region,status,vehicle,weather)
@app.get("/api/package-type-breakdown")
def package(region:str="All",status:str="All",vehicle:str="All",weather:str="All"): return breakdown("package_type",region,status,vehicle,weather)

@app.get("/api/distance-analysis")
def distance(region:str="All",status:str="All",vehicle:str="All",weather:str="All"):
    w,p=filters(region,status,vehicle,weather)
    return [{"distance_range":f"{int(r[0])}-{int(r[0])+5} km","total_deliveries":int(r[1])} for r in rows(f"SELECT FLOOR(distance_km/5.0)*5,COUNT(*) FROM delivery_analysis {w} {'AND' if w else 'WHERE'} distance_km IS NOT NULL AND distance_km>=0 GROUP BY 1 ORDER BY 1",p)]

@app.get("/api/weather-status-breakdown")
def weather_status(region:str="All",status:str="All",vehicle:str="All",weather:str="All"):
    w,p=filters(region,status,vehicle,weather)
    return [{"weather_condition":r[0],"delivered":int(r[1]),"delayed":int(r[2]),"failed":int(r[3])} for r in rows(f"""SELECT weather_condition,
      COUNT(*) FILTER(WHERE LOWER(delivery_status)='delivered'),
      COUNT(*) FILTER(WHERE LOWER(delivery_status)='delayed'),
      COUNT(*) FILTER(WHERE LOWER(delivery_status)='failed')
      FROM delivery_analysis {w} {'AND' if w else 'WHERE'} weather_condition IS NOT NULL GROUP BY weather_condition ORDER BY weather_condition""",p)]

@app.get("/api/partner-performance")
def partners(region:str="All",status:str="All",vehicle:str="All",weather:str="All"):
    w,p=filters(region,"All",vehicle,weather)
    return [{"name":r[0],"on_time_rate":round(float(r[1] or 0),1)} for r in rows(f"""SELECT delivery_partner,
      COUNT(*) FILTER(WHERE LOWER(delivery_status)='delivered')*100.0/NULLIF(COUNT(*),0)
      FROM delivery_analysis {w} {'AND' if w else 'WHERE'} delivery_partner IS NOT NULL
      GROUP BY delivery_partner ORDER BY 2 DESC""",p)]

@app.get("/api/regional-scatter")
def regional_scatter(region:str="All",status:str="All",vehicle:str="All",weather:str="All"):
    w,p=filters(region,status,vehicle,weather)
    data=rows(f"""SELECT region,LOWER(delivery_status),COUNT(*) FROM delivery_analysis
      {w} {'AND' if w else 'WHERE'} region IS NOT NULL AND delivery_status IS NOT NULL
      GROUP BY region,LOWER(delivery_status) ORDER BY region""",p)
    names=sorted({r[0] for r in data}); ix={n:i for i,n in enumerate(names)}
    return [{"region":r[0],"region_index":ix[r[0]],"status":r[1],"total_deliveries":int(r[2])} for r in data]

@app.get("/api/quick-insights")
def insights(region:str="All",status:str="All",vehicle:str="All",weather:str="All"):
    w,p=filters(region,"All",vehicle,weather)
    r=rows(f"""SELECT
      COUNT(*) FILTER(WHERE LOWER(delivery_status)='delayed')*100.0/NULLIF(COUNT(*),0),
      (SELECT delivery_partner FROM delivery_analysis {w} {'AND' if w else 'WHERE'} delivery_partner IS NOT NULL GROUP BY delivery_partner ORDER BY COUNT(*) FILTER(WHERE LOWER(delivery_status)='delivered')*1.0/NULLIF(COUNT(*),0) DESC LIMIT 1),
      (SELECT COUNT(*) FILTER(WHERE LOWER(delivery_status)='delivered')*100.0/NULLIF(COUNT(*),0) FROM delivery_analysis {w}),
      (SELECT weather_condition FROM delivery_analysis {w} {'AND' if w else 'WHERE'} weather_condition IS NOT NULL GROUP BY weather_condition ORDER BY COUNT(*) FILTER(WHERE LOWER(delivery_status)='delayed') DESC LIMIT 1)
      FROM delivery_analysis {w}""",p*4)[0]
    return {"weather_delay_rate":round(float(r[0] or 0),1),"top_partner":r[1] or "—","top_partner_rate":round(float(r[2] or 0),1),"riskiest_weather":r[3] or "rainy"}

@app.get("/api/export-deliveries")
def export(region:str="All",status:str="All",vehicle:str="All",weather:str="All"):
    w,p=filters(region,status,vehicle,weather);con=get_db_connection()
    try:
        cur=con.cursor();cur.execute(f"SELECT * FROM delivery_analysis {w} ORDER BY delivery_record_id",p)
        out=io.StringIO();writer=csv.writer(out);writer.writerow([x[0] for x in cur.description]);writer.writerows(cur.fetchall());out.seek(0)
        return StreamingResponse(iter([out.getvalue()]),media_type="text/csv",headers={"Content-Disposition":"attachment; filename=delivery-performance.csv"})
    finally: con.close()
