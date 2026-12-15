import os
from dotenv import load_dotenv, find_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import employees, assets, subscriptions, dashboard

load_dotenv(find_dotenv())

app = FastAPI(title="PayAssured IT Asset & Subscription Management API", version="1.0.0")

frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    frontend_url.rstrip("/"),
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",],
)

app.include_router(employees.router)
app.include_router(assets.router)
app.include_router(subscriptions.router)
app.include_router(dashboard.router)

@app.get("/health")
def health_check():
    return {"status": "ok"}