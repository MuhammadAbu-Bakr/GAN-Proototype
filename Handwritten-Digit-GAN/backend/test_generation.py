
from pathlib import Path
from torchvision.utils import save_image

from model_loader import generate_images

OUTPUT_DIR = Path("generated")
OUTPUT_DIR.mkdir(exist_ok=True)

images = generate_images(16)

save_image(
    images,
    OUTPUT_DIR / "pretrained_samples.png",
    nrow=4,
    normalize=True,
    value_range=(-1, 1)
)

print("Generated image shape:", images.shape)
print("Saved: generated/pretrained_samples.png")
