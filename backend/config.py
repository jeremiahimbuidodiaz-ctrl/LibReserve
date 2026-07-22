import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'udd-library-secret-key-12345')
    # Use /tmp for database storage to ensure full write permissions in containerized/serverless environments
    SQLALCHEMY_DATABASE_URI = 'sqlite:////tmp/library.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
