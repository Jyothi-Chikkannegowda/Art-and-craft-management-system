from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_jwt_extended import (
    JWTManager, create_access_token, jwt_required, get_jwt_identity, get_jwt
)
from sqlalchemy import text
from werkzeug.utils import secure_filename
from bcrypt import hashpw, gensalt, checkpw
import os
import base64
from datetime import datetime

app = Flask(__name__)
CORS(app, supports_credentials=True)
app.config['SQLALCHEMY_DATABASE_URI'] = "postgresql://postgres:php%40123@localhost:5432/artistic_db"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY', 'mysecretkey')

# Optional: set an initial admin creation secret in environment to bootstrap first admin
# Example (linux): export INITIAL_ADMIN_SECRET="createAdmin123"
INITIAL_ADMIN_SECRET = os.environ.get('INITIAL_ADMIN_SECRET')

jwt = JWTManager(app)
db = SQLAlchemy(app)

# -----------------------------
# Models
# -----------------------------
class UserRegistration(db.Model):
    __tablename__ = 'user_registration'
    id = db.Column(db.Integer, primary_key=True)
    artist_id = db.Column(db.String(50), unique=True)  # Made unique for foreign key references
    username = db.Column(db.String(50), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password = db.Column(db.String(100), nullable=False)
    first_name = db.Column(db.String(50))
    last_name = db.Column(db.String(50))
    type_of_user = db.Column(db.String(50))  # e.g. 'admin', 'artist', 'buyer'
    profile_picture = db.Column(db.LargeBinary, nullable=True)
    contact_no = db.Column(db.String(20))

class ArtImage(db.Model):
    __tablename__ = 'art_image'
    id = db.Column(db.Integer, primary_key=True)
    artist_id = db.Column(db.String(50), db.ForeignKey('user_registration.artist_id'), nullable=False)
    image = db.Column(db.LargeBinary, nullable=False)
    category = db.Column(db.String(50), nullable=False)
    description = db.Column(db.Text, nullable=True)
    items_used = db.Column(db.String(255), nullable=True)
    price = db.Column(db.String(20), nullable=True)
    caption = db.Column(db.Text, nullable=True)
    featured = db.Column(db.Boolean, default=False)
    availability = db.Column(db.String(50), nullable=False)
    likes = db.relationship('Like', backref='art_image', lazy=True, cascade='all, delete-orphan')
    comments = db.relationship('Comment', backref='art_image', lazy=True, cascade='all, delete-orphan')

class Like(db.Model):
    __tablename__ = 'like'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(50), db.ForeignKey('user_registration.artist_id'), nullable=False)
    art_image_id = db.Column(db.Integer, db.ForeignKey('art_image.id'), nullable=False)
    liked = db.Column(db.Boolean, default=False)

class Comment(db.Model):
    __tablename__ = 'comment'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(50), db.ForeignKey('user_registration.artist_id'), nullable=False)
    art_image_id = db.Column(db.Integer, db.ForeignKey('art_image.id'), nullable=False)
    comment = db.Column(db.Text, nullable=False)

class Purchase(db.Model):
    __tablename__ = 'purchase'
    id = db.Column(db.Integer, primary_key=True)
    art_id = db.Column(db.Integer, db.ForeignKey('art_image.id'), nullable=True)
    user_id = db.Column(db.String(50), db.ForeignKey('user_registration.artist_id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    price = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    purchase_date = db.Column(db.DateTime, server_default=db.func.now())

class Feedback(db.Model):
    __tablename__ = 'feedback'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(50), db.ForeignKey('user_registration.artist_id'), nullable=True)
    art_id = db.Column(db.Integer, db.ForeignKey('art_image.id'), nullable=True)
    rating = db.Column(db.Integer, nullable=False)
    feedback = db.Column(db.Text, nullable=True)

class ContactUs(db.Model):
    __tablename__ = 'contact_us'
    id = db.Column(db.Integer, primary_key=True)
    artist_id = db.Column(db.String(50), db.ForeignKey('user_registration.artist_id'), nullable=False)
    name = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(255), nullable=False)
    subject = db.Column(db.String(255), nullable=False)
    message = db.Column(db.Text, nullable=False)
    submitted_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

# -----------------------------
# Helpers
# -----------------------------

def is_admin_claim():
    """Return True if JWT contains role=admin"""
    jwt_data = get_jwt()
    return jwt_data.get('role') == 'admin'

# A decorator-like helper for endpoints that must be admin
from functools import wraps

def admin_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        if not is_admin_claim():
            return jsonify({'message': 'Admin privileges required'}), 403
        return fn(*args, **kwargs)
    return wrapper

# -----------------------------
# Database utilities
# -----------------------------

def create_tables():
    with app.app_context():
        try:
            db.create_all()
            print("✅ Database tables created successfully!")
        except Exception as e:
            print(f"❌ Error creating tables: {str(e)}")
            import traceback
            traceback.print_exc()

# -----------------------------
# Routes
# -----------------------------

@app.route('/artists')
def artists():
    # Return basic artists info from user_registration (no raw SQL)
    users = UserRegistration.query.all()
    artists = [
        {'id': u.id, 'artist_id': u.artist_id, 'username': u.username, 'email': u.email, 'type_of_user': u.type_of_user}
        for u in users if u.type_of_user == 'artist' or u.type_of_user == 'admin'
    ]
    return jsonify(artists)

@app.route('/signup', methods=['POST'])
def signup():
    try:
        artist_id = request.form.get('artist_id')
        first_name = request.form.get('first_name')
        last_name = request.form.get('last_name')
        type_of_user = request.form.get('type_of_user', 'artist')
        email = request.form.get('email')
        password = request.form.get('password')
        profile_picture = request.files.get('profile_picture')
        contact_no = request.form.get('contact_no')
        username = request.form.get('username')
        admin_secret = request.form.get('admin_secret')

        # basic validation
        if not all([artist_id, first_name, last_name, email, password, contact_no, username]):
            return jsonify({'message': 'Missing required fields'}), 400

        if not profile_picture:
            # allow empty profile picture but log - changed from required to optional
            profile_picture_data = None
        else:
            profile_picture_data = profile_picture.read()

        # Only allow creating an admin if correct secret is provided (bootstrap)
        if admin_secret and INITIAL_ADMIN_SECRET and admin_secret == INITIAL_ADMIN_SECRET:
            type_of_user = 'admin'

        existing_user = UserRegistration.query.filter(
            (UserRegistration.artist_id == artist_id) |
            (UserRegistration.email == email)
        ).first()

        if existing_user:
            return jsonify({'message': 'User with this ID or email already exists'}), 409

        hashed_password = hashpw(password.encode('utf-8'), gensalt()).decode('utf-8')

        user = UserRegistration(
            artist_id=artist_id,
            username=username,
            first_name=first_name,
            last_name=last_name,
            type_of_user=type_of_user,
            email=email,
            password=hashed_password,
            profile_picture=profile_picture_data,
            contact_no=contact_no
        )

        db.session.add(user)
        db.session.commit()

        return jsonify({'message': 'User registered successfully', 'artist_id': artist_id, 'type_of_user': type_of_user}), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to register user', 'error': str(e)}), 500

@app.route('/getusers', methods=['GET'])
@admin_required
def get_all_user_details_admin():
    # Admin-only endpoint to fetch all users
    try:
        users = UserRegistration.query.all()
        users_list = [
            {
                'artist_id': user.artist_id,
                'username': user.username,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'type_of_user': user.type_of_user,
                'email': user.email,
                'contact_no': user.contact_no
            } for user in users
        ]
        return jsonify(users_list), 200
    except Exception as e:
        return jsonify({'message': 'Failed to fetch users', 'error': str(e)}), 500

@app.route('/deleteuser', methods=['DELETE'])
@jwt_required()
def delete_user_by_id():
    try:
        # Get user_id from JSON body
        data = request.get_json()
        if not data:
            return jsonify({'message': 'No data provided'}), 400
            
        user_id = data.get('id')
        if not user_id:
            return jsonify({'message': 'User ID is required'}), 400

        print(f"🔄 DELETE REQUEST for user: {user_id}")

        # Check if requester is admin
        if not is_admin_claim():
            return jsonify({'message': 'Admin privileges required'}), 403

        # Get the user to be deleted
        user = UserRegistration.query.filter_by(artist_id=user_id).first()
        if not user:
            return jsonify({'message': 'User not found'}), 404

        print(f"🔍 Found user: {user.username} (ID: {user.artist_id})")

        # Delete related records first to avoid foreign key constraints
        try:
            # Delete user's arts
            user_arts = ArtImage.query.filter_by(artist_id=user_id).all()
            for art in user_arts:
                # Delete related likes and comments for each art
                Like.query.filter_by(art_image_id=art.id).delete()
                Comment.query.filter_by(art_image_id=art.id).delete()
                # Delete the art itself
                db.session.delete(art)
            
            # Delete user's likes
            Like.query.filter_by(user_id=user_id).delete()
            
            # Delete user's comments
            Comment.query.filter_by(user_id=user_id).delete()
            
            # Delete user's purchases
            Purchase.query.filter_by(user_id=user_id).delete()
            
            # Delete user's feedback
            Feedback.query.filter_by(user_id=user_id).delete()
            
            # Delete user's contact submissions
            ContactUs.query.filter_by(artist_id=user_id).delete()

            # Now delete the user
            db.session.delete(user)
            db.session.commit()
            
            print(f"✅ User {user_id} deleted successfully")
            return jsonify({'message': 'User deleted successfully'}), 200
            
        except Exception as e:
            db.session.rollback()
            print(f"❌ DATABASE ERROR: {str(e)}")
            return jsonify({'message': 'Database error during deletion', 'error': str(e)}), 500

    except Exception as e:
        db.session.rollback()
        print(f"❌ SERVER ERROR in delete_user_by_id: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'message': 'Failed to delete user', 'error': str(e)}), 500


@app.route('/login', methods=['POST'])
def login():
    data = request.json
    artist_id = data.get('artist_id')
    password = data.get('password')
    type_of_user = data.get('type_of_user')

    # ✅ Admin check (hardcoded, not in DB)
    if artist_id == "admin" and password == "admin" and type_of_user == "admin":
        # Create access token with admin role claim
        access_token = create_access_token(
            identity="admin",
            additional_claims={"role": "admin"}  # Add this line
        )
        return jsonify({
            'access_token': access_token,
            'artist_id': "admin",
            'type_of_user': "admin"
        }), 200

    # ✅ Normal user/artist check (from DB)
    user = UserRegistration.query.filter_by(artist_id=artist_id).first()

    if not user:
        return jsonify({'message': 'User not found'}), 404

    if not checkpw(password.encode('utf-8'), user.password.encode('utf-8')):
        return jsonify({'message': 'Invalid credentials'}), 401

    # Also verify the type_of_user matches
    if user.type_of_user != type_of_user:
        return jsonify({'message': 'User type does not match'}), 401

    # Create token with user role claim
    additional_claims = {"role": user.type_of_user}  # Add role claim
    
    access_token = create_access_token(
        identity=user.id,
        additional_claims=additional_claims  # Include claims
    )

    return jsonify({
        'access_token': access_token,
        'artist_id': user.artist_id,
        'type_of_user': user.type_of_user
    }), 200


@app.route('/upload', methods=['POST'])
@jwt_required()
def upload():
    # only logged-in users can upload; admin can also upload
    if 'image' not in request.files:
        return jsonify({'message': 'No image part'}), 400

    file = request.files['image']
    artist_id = request.form.get('artist_id') or get_jwt_identity()
    category = request.form.get('category')
    description = request.form.get('description')
    items_used = request.form.get('items_used')
    price = request.form.get('price')
    caption = request.form.get('caption')
    featured = request.form.get('featured') == 'true'
    availability = request.form.get('availability')

    if not category or not availability:
        return jsonify({'message': 'Missing required fields'}), 400

    image_data = file.read()

    art_image = ArtImage(
        artist_id=artist_id,
        image=image_data,
        category=category,
        description=description,
        items_used=items_used,
        price=price,
        caption=caption,
        featured=featured,
        availability=availability
    )

    try:
        db.session.add(art_image)
        db.session.commit()
        return jsonify({'message': 'Art image uploaded successfully'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to upload art image', 'error': str(e)}), 500

@app.route('/users', methods=['GET'])
def get_all_users():
    try:
        users = UserRegistration.query.all()
        users_list = []
        for user in users:
            user_data = {
                'id': user.id,
                'artist_id': user.artist_id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'type_of_user': user.type_of_user,
                'profile_picture': base64.b64encode(user.profile_picture).decode('utf-8') if user.profile_picture else None,
                'contact_no': user.contact_no
            }
            users_list.append(user_data)
        return jsonify(users_list), 200
    except Exception as e:
        return jsonify({'message': 'Failed to retrieve users', 'error': str(e)}), 500

@app.route('/arts', methods=['GET'])
def get_all_arts():
    try:
        arts = ArtImage.query.all()
        arts_list = []
        for art in arts:
            art_data = {
                'id': art.id,
                'artist_id': art.artist_id,
                'category': art.category,
                'description': art.description,
                'items_used': art.items_used,
                'price': art.price,
                'caption': art.caption,
                'featured': art.featured,
                'availability': art.availability,
                'image_data': base64.b64encode(art.image).decode('utf-8') if art.image else None
            }
            arts_list.append(art_data)
        return jsonify(arts_list), 200
    except Exception as e:
        return jsonify({'message': 'Failed to retrieve art images', 'error': str(e)}), 500

@app.route('/like', methods=['POST'])
def like_art():
    data = request.json
    user_id = data.get('user_id')
    art_image_id = data.get('art_image_id')

    if not user_id or not art_image_id:
        return jsonify({'message': 'Missing required fields'}), 400

    like = Like.query.filter_by(user_id=user_id, art_image_id=art_image_id).first()
    if like:
        db.session.delete(like)
        db.session.commit()
        return jsonify({'message': 'Art image unliked successfully'}), 200

    new_like = Like(user_id=user_id, art_image_id=art_image_id, liked=True)
    db.session.add(new_like)
    db.session.commit()

    return jsonify({'message': 'Art image liked successfully'}), 201

@app.route('/comment', methods=['POST'])
@jwt_required()
def comment_art_image():
    try:
        current_user_id = get_jwt_identity()
        data = request.json
        art_image_id = data.get('art_image_id')
        comment_text = data.get('comment')

        print(f"DEBUG: User {current_user_id} commenting on art {art_image_id}")  # Debug log

        if not (art_image_id and comment_text):
            return jsonify({'message': 'Missing art image ID or comment text'}), 400

        # Get the user to verify they exist and get their artist_id
        user = UserRegistration.query.get(current_user_id)
        if not user:
            return jsonify({'message': 'User not found'}), 404

        # Verify the art exists
        art = ArtImage.query.get(art_image_id)
        if not art:
            return jsonify({'message': 'Art not found'}), 404

        comment = Comment(
            user_id=user.artist_id,  # Use artist_id from the user record
            art_image_id=art_image_id, 
            comment=comment_text
        )

        db.session.add(comment)
        db.session.commit()
        
        return jsonify({'message': 'Comment added successfully'}), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"ERROR in comment_art_image: {str(e)}")  # Debug log
        return jsonify({'message': 'Failed to add comment', 'error': str(e)}), 500
    
@app.route('/comments', methods=['GET'])
def get_comments():
    try:
        art_image_id = request.args.get('art_image_id')
        
        if not art_image_id:
            return jsonify({'message': 'Missing art_image_id parameter'}), 400

        # Get comments with user information
        comments = db.session.query(
            Comment,
            UserRegistration.username
        ).join(
            UserRegistration, Comment.user_id == UserRegistration.artist_id
        ).filter(
            Comment.art_image_id == art_image_id
        ).all()

        comments_list = []
        for comment, username in comments:
            comments_list.append({
                'id': comment.id,
                'user_id': comment.user_id,
                'username': username,
                'comment': comment.comment,
                'art_image_id': comment.art_image_id
            })

        return jsonify({'comments': comments_list}), 200
        
    except Exception as e:
        print(f"ERROR in get_comments: {str(e)}")
        return jsonify({'message': 'Failed to fetch comments', 'error': str(e)}), 500

@app.route('/purchase', methods=['POST'])
def purchase():
    data = request.json
    art_id = data.get('artId')
    user_id = data.get('userId')
    quantity = data.get('quantity')
    price = data.get('price')

    if not (art_id and user_id and quantity and price):
        return jsonify({'message': 'Missing required fields'}), 400

    total_price = quantity * price

    purchase = Purchase(
        art_id=art_id,
        user_id=user_id,
        quantity=quantity,
        price=price,
        total_price=total_price
    )

    try:
        db.session.add(purchase)
        db.session.commit()
        return jsonify({'message': 'Purchase completed successfully'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to complete the purchase', 'error': str(e)}), 500

@app.route('/feedback', methods=['POST'])
def post_feedback():
    data = request.json
    user_id = data.get('user_id')
    art_id = data.get('art_id')
    rating = data.get('rating')
    feedback = data.get('feedback')

    if not (art_id and rating):
        return jsonify({'message': 'Missing required fields'}), 400

    feedback_entry = Feedback(user_id=user_id, art_id=art_id, rating=rating, feedback=feedback)

    try:
        db.session.add(feedback_entry)
        db.session.commit()
        return jsonify({'message': 'Feedback submitted successfully'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Failed to submit feedback', 'error': str(e)}), 500

@app.route('/view-items', methods=['GET'])
def view_items():
    try:
        items = db.session.query(
            Purchase.id.label('purchase_id'),
            Purchase.art_id,
            ArtImage.artist_id,
            Purchase.user_id,
            ArtImage.caption,
            ArtImage.description,
            ArtImage.category,
            ArtImage.image,
            Purchase.price,
            Purchase.total_price,
            Purchase.quantity,
            Feedback.rating,
            Feedback.feedback
        ).join(
            ArtImage, Purchase.art_id == ArtImage.id
        ).outerjoin(
            Feedback, Purchase.art_id == Feedback.art_id
        ).all()

        item_list = []
        for item in items:
            item_dict = {
                'purchase_id': item.purchase_id,
                'art_id': item.art_id,
                'artist_id': item.artist_id,
                'user_id': item.user_id,
                'caption': item.caption,
                'description': item.description,
                'category': item.category,
                'image': base64.b64encode(item.image).decode('utf-8') if item.image else None,
                'price': item.price,
                'total_price': item.total_price,
                'quantity': item.quantity,
                'rating': item.rating,
                'feedback': item.feedback
            }
            item_list.append(item_dict)

        return jsonify({'items': item_list}), 200
    except Exception as e:
        return jsonify({'message': 'Failed to retrieve items', 'error': str(e)}), 500

@app.route('/delete/<int:image_id>', methods=['DELETE'])
@jwt_required()
def delete_image(image_id):
    try:
        art_image = ArtImage.query.get(image_id)
        if not art_image:
            return jsonify({'message': 'Art image not found'}), 404

        # Delete all related records first
        # Delete likes
        Like.query.filter_by(art_image_id=image_id).delete()
        
        # Delete comments
        Comment.query.filter_by(art_image_id=image_id).delete()
        
        # Delete feedback
        Feedback.query.filter_by(art_id=image_id).delete()
        
        # For purchases, we might not want to delete them, but set art_id to NULL
        # Or delete them if your business logic allows
        Purchase.query.filter_by(art_id=image_id).delete()
        # Alternatively, if you want to keep purchase records but remove the art reference:
        # purchases = Purchase.query.filter_by(art_id=image_id).all()
        # for purchase in purchases:
        #     purchase.art_id = None

        # Now delete the art image
        db.session.delete(art_image)
        db.session.commit()
        
        return jsonify({'message': 'Art image deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"ERROR in delete_image: {str(e)}")
        return jsonify({'message': 'Failed to delete art image', 'error': str(e)}), 500
    
    
@app.route('/arts/<int:id>', methods=['PUT'])
@jwt_required()
def update_art(id):
    try:
        art = ArtImage.query.get(id)
        if not art:
            return jsonify({'message': 'Art not found'}), 404

        requester_id = get_jwt_identity()  # This returns user ID (integer)
        print(f"DEBUG: Update attempt - Requester ID: {requester_id}, Art Owner: {art.artist_id}")
        
        # Get the requester's user record to check artist_id
        requester_user = UserRegistration.query.get(requester_id)
        if not requester_user:
            return jsonify({'message': 'User not found'}), 404

        # Check if requester is admin OR owner of the art
        is_admin = is_admin_claim()
        is_owner = requester_user.artist_id == art.artist_id
        
        print(f"DEBUG: is_admin: {is_admin}, is_owner: {is_owner}")
        
        if not (is_admin or is_owner):
            return jsonify({'message': 'Not authorized to update this art'}), 403

        data = request.json
        category = data.get('category')
        description = data.get('description')
        items_used = data.get('items_used')
        price = data.get('price')
        caption = data.get('caption')
        featured = data.get('featured', False)
        availability = data.get('availability')

        if not category or not availability:
            return jsonify({'message': 'Missing required fields'}), 400

        art.category = category
        art.description = description
        art.items_used = items_used
        art.price = price
        art.caption = caption
        art.featured = featured
        art.availability = availability

        db.session.commit()
        return jsonify({
            'message': 'Art updated successfully',
            'art': {
                'id': art.id,
                'category': art.category,
                'description': art.description,
                'items_used': art.items_used,
                'price': art.price,
                'caption': art.caption,
                'featured': art.featured,
                'availability': art.availability
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        print(f"ERROR in update_art: {str(e)}")
        return jsonify({'message': 'Failed to update art', 'error': str(e)}), 500
    
@app.route('/likes', methods=['GET'])
def get_likes():
    art_image_id = request.args.get('art_image_id')
    if not art_image_id:
        return jsonify({'message': 'Missing art_image_id parameter'}), 400

    try:
        likes_count = Like.query.filter_by(art_image_id=art_image_id).count()
        return jsonify({'art_image_id': art_image_id, 'likes': likes_count}), 200
    except Exception as e:
        return jsonify({'message': 'Failed to fetch likes', 'error': str(e)}), 500

@app.route('/submitcontact', methods=['POST'])
def submit_contact():
    try:
        data = request.get_json()
        new_contact = ContactUs(
            artist_id=data['artist_id'],
            name=data['name'],
            email=data['email'],
            subject=data['subject'],
            message=data['message']
        )
        db.session.add(new_contact)
        db.session.commit()
        return jsonify({'message': 'Contact submitted successfully'}), 201
    except Exception as e:
        return jsonify({'message': 'Failed to submit contact', 'error': str(e)}), 500

@app.route('/getcontacts', methods=['GET'])
@admin_required
def get_all_contact_details():
    try:
        contacts = ContactUs.query.all()
        contacts_list = [
            {
                'id': contact.id,
                'artist_id': contact.artist_id,
                'name': contact.name,
                'email': contact.email,
                'subject': contact.subject,
                'message': contact.message,
                'submitted_at': contact.submitted_at
            } for contact in contacts
        ]
        return jsonify(contacts_list), 200
    except Exception as e:
        return jsonify({'message': 'Failed to fetch contact details', 'error': str(e)}), 500

# Admin-only example: list users with counts of arts
@app.route('/admin/user-stats', methods=['GET'])
@admin_required
def admin_user_stats():
    try:
        users = UserRegistration.query.all()
        stats = []
        for u in users:
            art_count = ArtImage.query.filter_by(artist_id=u.artist_id).count()
            stats.append({'artist_id': u.artist_id, 'username': u.username, 'type_of_user': u.type_of_user, 'art_count': art_count})
        return jsonify(stats), 200
    except Exception as e:
        return jsonify({'message': 'Failed to fetch user stats', 'error': str(e)}), 500
    

@app.route('/user/<artist_id>', methods=['GET'])
@jwt_required()
def get_user_profile(artist_id):
    try:
        user = UserRegistration.query.filter_by(artist_id=artist_id).first()
        if not user:
            return jsonify({'message': 'User not found'}), 404

        user_data = {
            'id': user.id,
            'artist_id': user.artist_id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'type_of_user': user.type_of_user,
            'profile_picture': base64.b64encode(user.profile_picture).decode('utf-8') if user.profile_picture else None,
            'contact_no': user.contact_no
        }
        return jsonify(user_data), 200
    except Exception as e:
        return jsonify({'message': 'Failed to fetch user profile', 'error': str(e)}), 500

if __name__ == '__main__':
    create_tables()
    app.run(debug=True)
