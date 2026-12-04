from pydantic_settings import BaseSettings
class Settings(BaseSettings):
    database_url: str
    jwt_secret: str
    jwt_issuer: str = "ravanline-api"
    access_token_minutes: int = 30
    cors_origins: str = "http://localhost:3000"
settings = Settings()
