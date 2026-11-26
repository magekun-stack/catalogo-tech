"""Convierte las imágenes únicas de SOPLADORES/ a WebP cuadrado 800x800 sobre fondo #FFFFFF."""

from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "SOPLADORES"
OUT_DIR = ROOT / "assets" / "productos" / "sopladores"

MAPPING = {
    "c3c4ec5c-2fc1-4800-ab1e-f54f35c2d57c.png": "x3m-black.webp",
    "c5119f7b-99a2-4461-b242-2ef5615cd32a.jpg": "x6pro.webp",
    "S81909fdab2464f739a71fbd9243f5475E.jpg_960x960q75.jpg_.png": "tf-02.webp",
    "e1265836-0897-4f10-a5aa-971982fee5b4.png": "x3s.webp",
    "image.png": "airduster.webp",
    "Generated Image February 16, 2026 - 12_27AM.png": "x11.webp",
    "Proyecto nuevo.jpg": "x11-silverred.webp",
    "Proyecevo (1) - copia.jpg": "x11-silverred-kit.webp",
    "Generated Image February 16, 2026 - 12_09AM.png": "x11-gold.webp",
    "image2.png": "x3pro-sr.webp",
    "image3.png": "x5pro.webp",
    "Generated Image February 16, 2026 - 12_17AM.png": "l6-silverred.webp",
}

CANVAS_SIZE = 800
INNER_PADDING = 36


def to_square_webp(src_path: Path, dst_path: Path) -> None:
    """Convierte una imagen a lienzo 800x800 con fondo blanco y la guarda como WebP."""
    with Image.open(src_path) as raw:
        img = ImageOps.exif_transpose(raw)
        if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
            rgba = img.convert("RGBA")
            bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
            img = Image.alpha_composite(bg, rgba).convert("RGB")
        else:
            img = img.convert("RGB")

        max_side = CANVAS_SIZE - INNER_PADDING * 2
        img.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)

        canvas = Image.new("RGB", (CANVAS_SIZE, CANVAS_SIZE), (255, 255, 255))
        offset_x = (CANVAS_SIZE - img.width) // 2
        offset_y = (CANVAS_SIZE - img.height) // 2
        canvas.paste(img, (offset_x, offset_y))
        canvas.save(dst_path, format="WEBP", quality=84, method=6)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for src_name, dst_name in MAPPING.items():
        src_path = SRC_DIR / src_name
        if not src_path.exists():
            raise FileNotFoundError(f"Falta imagen fuente: {src_path}")
        dst_path = OUT_DIR / dst_name
        to_square_webp(src_path, dst_path)
        size_kb = dst_path.stat().st_size / 1024
        print(f"OK {dst_name} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
