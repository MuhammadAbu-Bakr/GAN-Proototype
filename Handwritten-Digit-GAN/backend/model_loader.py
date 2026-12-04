
import torch
from pathlib import Path
from models.dcgan_pretrained import Generator

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "generator.pth"

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


def load_generator():
    generator = Generator(ngpu=1).to(DEVICE)

    state_dict = torch.load(
        MODEL_PATH,
        map_location=DEVICE,
        weights_only=True
    )

    generator.load_state_dict(state_dict)
    generator.eval()

    print(f"Pretrained MNIST DCGAN loaded on {DEVICE}")

    return generator


generator = load_generator()


def generate_images(count=16):
    if count < 1 or count > 64:
        raise ValueError("Count must be between 1 and 64")

    noise = torch.randn(count, 100, 1, 1, device=DEVICE)

    with torch.inference_mode():
        images = generator(noise)

    return images

