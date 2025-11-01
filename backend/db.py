from app import app, db   # import your Flask app and db

with app.app_context():
    db.create_all()
    print("✅ Database tables created successfully!")