# DigitGAN frontend

This frontend reuses the demo UI in `Demo-FYP-UI` and connects its workspace to the existing FastAPI service and pretrained MNIST DCGAN. Browser demo authentication, verification, theme, preferences, and the five most recent image sheets use localStorage. The demo verification code is `123456` and the predefined demo account is `demo@digitgan.app` / `DigitGAN123`.

## Run locally

Start FastAPI from `Handwritten-Digit-GAN/backend`:

```powershell
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

In another terminal, start Next.js from `Handwritten-Digit-GAN/frontend`:

```powershell
npm install
npm run dev
```

Open http://localhost:3000. Set `NEXT_PUBLIC_API_URL` in `.env.local` if FastAPI runs elsewhere. The backend allows the local Next.js origins on port 3000.

Prompt text is a basic parser for an image count. The pretrained DCGAN is unconditional and does not follow semantic text instructions. Generation results and downloads use the PNG returned by `/api/generate`.
