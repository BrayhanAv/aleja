import os
import exifread
import json

def dms_a_decimal(dms, ref):
    grados = dms[0].num / dms[0].den
    minutos = dms[1].num / dms[1].den
    segundos = dms[2].num / dms[2].den
    decimal = grados + (minutos / 60) + (segundos / 3600)
    if ref in ['S', 'W']:
        decimal *= -1
    return decimal

def obtener_fecha(tags):
    for key in ['EXIF DateTimeOriginal', 'EXIF DateTimeDigitized', 'Image DateTime']:
        if key in tags:
            return str(tags[key])
    return None

imagenes = []
carpeta = "./asset/img/fotos"
id = 0

for archivo in os.listdir(carpeta):
    if archivo.lower().endswith(('.jpg', '.jpeg', '.mp4')):
        ruta = os.path.join(carpeta, archivo)
        with open(ruta, 'rb') as f:
            tags = exifread.process_file(f)

            if 'GPS GPSLatitude' in tags and 'GPS GPSLongitude' in tags:
                lat = dms_a_decimal(
                    tags['GPS GPSLatitude'].values,
                    tags['GPS GPSLatitudeRef'].values
                )
                lon = dms_a_decimal(
                    tags['GPS GPSLongitude'].values,
                    tags['GPS GPSLongitudeRef'].values
                )

                fecha = obtener_fecha(tags)

                id += 1

                imagenes.append({
                    "id": id,
                    "archivo": archivo,
                    "lat": lat,
                    "lng": lon,
                    "fecha": fecha
                })

with open("fotos_gps.json", "w", encoding="utf-8") as f:
    json.dump(imagenes, f, indent=2, ensure_ascii=False)

print("✔ Archivo fotos_gps.json generado con fechas")
