from sqlalchemy import create_engine

# 🧠 Replace only your password if needed
DB_USER = "postgres"
DB_PASSWORD = "yourpassword"  # 👈 your actual PostgreSQL password
DB_HOST = "localhost"
DB_PORT = "5432"
DB_NAME = "healthcare_db"

DATABASE_URL = f"postgresql+psycopg2://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

engine = create_engine(DATABASE_URL, echo=True)
