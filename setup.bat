echo "Starting RotriDASH Environment Setup..."

echo "1. Spinning up PostgreSQL Database..."
docker-compose up -d

echo "2. Installing Python Backend Dependencies..."
cd python
pip install fastapi uvicorn sqlalchemy psycopg2-binary pydantic python-multipart pandas matplotlib reportlab
cd ..

echo "3. Installing Node Backend Dependencies..."
cd backend
npm install
npm install @nestjs/typeorm typeorm pg bcrypt @types/bcrypt @nestjs/jwt @nestjs/passport passport passport-jwt @types/passport-jwt
cd ..

echo "4. Installing React Frontend Dependencies..."
cd frontend
npm install
npm install react-router-dom lucide-react
cd ..

echo "Setup Complete! You can now start the services:"
echo "Frontend: cd frontend && npm run dev"
echo "Backend:  cd backend && npm run start:dev"
echo "Python:   cd python && uvicorn main:app --reload"
