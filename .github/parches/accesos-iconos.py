# T-032 E5: dibuja los iconos del Centro de accesos en Python puro (sin PIL) y los escribe en accesos/.
# Diseno = accesos/icono.svg: cuadrado rojo #d71920 (rx 112/512) con grilla blanca 2x2 (136/512, rx 28/512).
# Idempotente: si el archivo ya tiene el mismo contenido, no lo toca.
import os, struct, zlib

ROJO = (0xd7, 0x19, 0x20)

def sdf_rr(px, py, x0, y0, x1, y1, r):
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    hx, hy = (x1 - x0) / 2 - r, (y1 - y0) / 2 - r
    qx, qy = abs(px - cx) - hx, abs(py - cy) - hy
    ox, oy = max(qx, 0.0), max(qy, 0.0)
    return (ox * ox + oy * oy) ** 0.5 + min(max(qx, qy), 0.0) - r

def cob(d):
    return min(1.0, max(0.0, 0.5 - d))

def dibujar(n):
    k = n / 512.0
    cuad = [(x * k, y * k, (x + 136) * k, (y + 136) * k) for y in (104, 272) for x in (104, 272)]
    filas = []
    for j in range(n):
        fila = bytearray([0])
        py = j + 0.5
        for i in range(n):
            px = i + 0.5
            a = cob(sdf_rr(px, py, 0, 0, n, n, 112 * k))
            w = 0.0
            for (x0, y0, x1, y1) in cuad:
                if x0 - 1 <= px <= x1 + 1 and y0 - 1 <= py <= y1 + 1:
                    w = max(w, cob(sdf_rr(px, py, x0, y0, x1, y1, 28 * k)))
            r = ROJO[0] + (255 - ROJO[0]) * w
            g = ROJO[1] + (255 - ROJO[1]) * w
            b = ROJO[2] + (255 - ROJO[2]) * w
            fila += bytes([int(r + .5), int(g + .5), int(b + .5), int(a * 255 + .5)])
        filas.append(bytes(fila))
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    ihdr = struct.pack(">IIBBBBB", n, n, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(b"".join(filas), 9)) + chunk(b"IEND", b"")

def ico(pngs):
    cab = struct.pack("<HHH", 0, 1, len(pngs))
    off = 6 + 16 * len(pngs)
    ent, datos = b"", b""
    for n, b in pngs:
        ent += struct.pack("<BBBBHHII", n % 256, n % 256, 0, 0, 1, 32, len(b), off + len(datos))
        datos += b
    return cab + ent + datos

p = {n: dibujar(n) for n in (16, 32, 48, 192, 256, 512)}
ARCH = {
    "accesos/icono-192.png": p[192],
    "accesos/icono-512.png": p[512],
    "accesos/icono.ico": ico([(16, p[16]), (32, p[32]), (48, p[48]), (256, p[256])]),
}
res = []
for ruta, b in ARCH.items():
    assert b[:8] == b"\x89PNG\r\n\x1a\n" or ruta.endswith(".ico"), ruta
    assert 300 < len(b) < 200000, (ruta, len(b))
    ya = os.path.exists(ruta) and open(ruta, "rb").read() == b
    if not ya:
        os.makedirs(os.path.dirname(ruta), exist_ok=True)
        open(ruta, "wb").write(b)
    res.append("- %s: %s (%d bytes)" % (ruta, "sin cambios" if ya else "escrito", len(b)))
os.makedirs(".github/parches", exist_ok=True)
open(".github/parches/resultado-accesos-iconos.md", "w").write("# accesos-iconos\n" + "\n".join(res) + "\n")
print("\n".join(res))
