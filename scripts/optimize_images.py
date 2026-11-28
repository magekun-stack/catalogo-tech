"""Optimiza imágenes fuente de SOPLADORES/ y GIMBALS/ a formato .webp ligero."""

from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent

SOPLADORES_SRC = ROOT / "SOPLADORES"
SOPLADORES_OUT = ROOT / "assets" / "productos" / "sopladores"
SOPLADORES_MAPPING = {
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

GIMBAL_X3_SRC = ROOT / "GIMBALS" / "AOCHUAN X3"
GIMBAL_X3_OUT = ROOT / "assets" / "productos" / "gimbals" / "aochuan-smart-x3"
GIMBAL_X3_MAPPING = {
    "IMAGEN PRINCIPAL.jpg": "01-principal.webp",
    "Gemini_Generated_Image_64ng2y64ng2y64ng.jpg": "02-extension-360.webp",
    "Gemini_Generated_Image_w9cbhqw9cbhqw9cb.jpg": "03-control-gestos.webp",
    "661e394e-4384-4735-8bdf-a4088376c6b4.png": "04-estabilizacion-3-ejes.webp",
    "Gemini_Generated_Image_fg0bc6fg0bc6fg0b.jpg": "05-modos-grabacion.webp",
    "Gemini_Generated_Image_bwx1sybwx1sybwx1.jpg": "06-usos-creadores.webp",
    "Gemini_Generated_Image_pmu91pmu91pmu91p.jpg": "07-kit-real.webp",
    "Gemini_Generated_Image_1facwb1facwb1fac.jpg": "08-equipo-armado.webp",
    "efd5e69e-06ee-4db4-9d25-275e5e364bcb.png": "09-detalle-control.webp",
}

GIMBAL_V3_SRC = ROOT / "GIMBALS" / "AOCHUAN V3"
GIMBAL_V3_OUT = ROOT / "assets" / "productos" / "gimbals" / "aochuan-smart-v3"
GIMBAL_V3_MAPPING = {
    "PRINCIPAL.png": "01-principal.webp",
    "Gemini_Generated_Image_qfifuuqfifuuqfif.jpg": "02-presentacion-2026.webp",
    "Gemini_Generated_Image_2fpyyx2fpyyx2fpy.jpg": "03-seguimiento-ai-360.webp",
    "Gemini_Generated_Image_mc9jibmc9jibmc9j.jpg": "04-caracteristicas-control.webp",
    "Gemini_Generated_Image_lupe67lupe67lupe (1).jpg": "05-motores-3-ejes.webp",
    "Gemini_Generated_Image_fj5rkafj5rkafj5r.jpg": "06-altura-180cm.webp",
}

CONSOLA_RP5_SRC = ROOT / "CONSOLAS" / "RETROID POCKET 5"
CONSOLA_RP5_OUT = ROOT / "assets" / "productos" / "consolas" / "retroid-pocket-5"
CONSOLA_RP5_MAPPING = {
    "PRINCIPAL.jpg": "01-principal.webp",
    "f88d52a2-7013-4980-abe6-5b8cf387be15.png": "02-edicion-16bit.webp",
    "Gemini_Generated_Image_e50uxse50uxse50u (1).jpg": "03-kit-en-uso.webp",
    "897719333_30331696109753788_4362839411190946503_n.jpg": "04-pantalla-y-refrigeracion.webp",
    "Gemini_Generated_Image_z60z42z60z42z60z.jpg": "05-juegos-en-accion.webp",
    "4ea7563e-b084-4db9-8aba-e2173a28117f.png": "06-estuche-y-tapas.webp",
    "b951b426-a1bc-421e-9b4a-595a5f9c886d.png": "07-estuche-cerrado.webp",
    "da43552c-7c8d-48fb-9e2c-c57f67e08103.png": "08-estuche-interior.webp",
    "839c438e-1a66-4024-9481-e651d4bc432e.png": "09-protector-caidas.webp",
    "a8e3e9dd-bbad-401a-a013-6f86e923b35c.png": "10-protector-detalle.webp",
}

CANVAS_SIZE = 800
INNER_PADDING = 36


def _to_rgb(raw: Image.Image) -> Image.Image:
    img = ImageOps.exif_transpose(raw)
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        rgba = img.convert("RGBA")
        bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
        return Image.alpha_composite(bg, rgba).convert("RGB")
    return img.convert("RGB")


def to_square_webp(src_path: Path, dst_path: Path) -> None:
    """Convierte una imagen a lienzo 800x800 con fondo blanco y la guarda como WebP."""
    with Image.open(src_path) as raw:
        img = _to_rgb(raw)
        max_side = CANVAS_SIZE - INNER_PADDING * 2
        img.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)

        canvas = Image.new("RGB", (CANVAS_SIZE, CANVAS_SIZE), (255, 255, 255))
        offset_x = (CANVAS_SIZE - img.width) // 2
        offset_y = (CANVAS_SIZE - img.height) // 2
        canvas.paste(img, (offset_x, offset_y))
        canvas.save(dst_path, format="WEBP", quality=84, method=6)


def to_fit_webp(src_path: Path, dst_path: Path, max_side: int = 1000) -> None:
    """Convierte una imagen preservando proporción natural (máximo max_side px) en WebP."""
    with Image.open(src_path) as raw:
        img = _to_rgb(raw)
        img.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)
        img.save(dst_path, format="WEBP", quality=84, method=6)


def main() -> None:
    SOPLADORES_OUT.mkdir(parents=True, exist_ok=True)
    for src_name, dst_name in SOPLADORES_MAPPING.items():
        src_path = SOPLADORES_SRC / src_name
        dst_path = SOPLADORES_OUT / dst_name
        if src_path.exists() and not dst_path.exists():
            to_square_webp(src_path, dst_path)
            print(f"OK sopladores/{dst_name} ({dst_path.stat().st_size / 1024:.1f} KB)")

    GIMBAL_X3_OUT.mkdir(parents=True, exist_ok=True)
    for src_name, dst_name in GIMBAL_X3_MAPPING.items():
        src_path = GIMBAL_X3_SRC / src_name
        if not src_path.exists():
            raise FileNotFoundError(f"Falta imagen fuente: {src_path}")
        dst_path = GIMBAL_X3_OUT / dst_name
        to_fit_webp(src_path, dst_path, max_side=1000)
        print(f"OK gimbals/aochuan-smart-x3/{dst_name} ({dst_path.stat().st_size / 1024:.1f} KB)")

    GIMBAL_V3_OUT.mkdir(parents=True, exist_ok=True)
    for src_name, dst_name in GIMBAL_V3_MAPPING.items():
        src_path = GIMBAL_V3_SRC / src_name
        if not src_path.exists():
            raise FileNotFoundError(f"Falta imagen fuente: {src_path}")
        dst_path = GIMBAL_V3_OUT / dst_name
        to_fit_webp(src_path, dst_path, max_side=1000)
        print(f"OK gimbals/aochuan-smart-v3/{dst_name} ({dst_path.stat().st_size / 1024:.1f} KB)")

    portada_src = ROOT / "GIMBALS" / "portada.jpg"
    if portada_src.exists():
        portada_dst = ROOT / "assets" / "productos" / "gimbals" / "portada.webp"
        portada_dst.parent.mkdir(parents=True, exist_ok=True)
        to_fit_webp(portada_src, portada_dst, max_side=1600)
        print(f"OK gimbals/portada.webp ({portada_dst.stat().st_size / 1024:.1f} KB)")

    CONSOLA_RP5_OUT.mkdir(parents=True, exist_ok=True)
    for src_name, dst_name in CONSOLA_RP5_MAPPING.items():
        src_path = CONSOLA_RP5_SRC / src_name
        if not src_path.exists():
            raise FileNotFoundError(f"Falta imagen fuente: {src_path}")
        dst_path = CONSOLA_RP5_OUT / dst_name
        to_fit_webp(src_path, dst_path, max_side=1000)
        print(f"OK consolas/retroid-pocket-5/{dst_name} ({dst_path.stat().st_size / 1024:.1f} KB)")

    rp5_portada_src = CONSOLA_RP5_SRC / "portada.jpg"
    if rp5_portada_src.exists():
        rp5_portada_dst = CONSOLA_RP5_OUT / "portada.webp"
        to_fit_webp(rp5_portada_src, rp5_portada_dst, max_side=1600)
        print(f"OK consolas/retroid-pocket-5/portada.webp ({rp5_portada_dst.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
