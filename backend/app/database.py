from motor.motor_asyncio import AsyncIOMotorClient
from app.config import Config

class Database:
    client = None
    database = None

    @classmethod
    async def connect_db(cls):
        cls.client = AsyncIOMotorClient(Config.MONGODB_URL)
        cls.database = cls.client[Config.DATABASE_NAME]
        return cls.database

    @classmethod
    async def close_db(cls):
        if cls.client:
            cls.client.close()

    @classmethod
    def get_db(cls):
        return cls.database