cd Handwritten-Digit-GAN\frontend
npm install
npm run dev

cd Handwritten-Digit-GAN\backend
.\venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000