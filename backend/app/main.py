from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine, seed_initial_data
from app.routers import workshops

Base.metadata.create_all(bind=engine)
seed_initial_data()

app = FastAPI(title="Workshop Registration API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(workshops.router)

@app.get("/")
def health_check():
    return {"status": "ok"}
