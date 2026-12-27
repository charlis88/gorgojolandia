"""Abre o arma los paquetes .bin del juego.

  python3 paquete.py abrir jefe.bin carpeta/          saca todos los archivos del paquete
  python3 paquete.py armar carpeta/ jefe.bin          arma un paquete con todo lo que hay en la carpeta

Formato: 4 bytes (largo del indice, little endian) + indice JSON {"nombre":[inicio,largo]} + los archivos pegados.
"""
import json, os, struct, sys

def abrir(bin_, carpeta):
    b = open(bin_, 'rb').read()
    n = struct.unpack('<I', b[:4])[0]
    os.makedirs(carpeta, exist_ok=True)
    for nombre, (ini, largo) in json.loads(b[4:4 + n]).items():
        open(os.path.join(carpeta, os.path.basename(nombre)), 'wb').write(b[4 + n + ini:4 + n + ini + largo])
        print(nombre, largo)

def armar(carpeta, bin_):
    indice, datos = {}, b''
    for nombre in sorted(os.listdir(carpeta)):
        d = open(os.path.join(carpeta, nombre), 'rb').read()
        datos += b'\0' * (-len(datos) % 4)
        indice[nombre] = [len(datos), len(d)]
        datos += d
    j = json.dumps(indice).encode()
    j += b' ' * (-len(j) % 4)
    open(bin_, 'wb').write(struct.pack('<I', len(j)) + j + datos)
    print(bin_, 'listo')

if len(sys.argv) != 4 or sys.argv[1] not in ('abrir', 'armar'):
    sys.exit(__doc__)
(abrir if sys.argv[1] == 'abrir' else armar)(sys.argv[2], sys.argv[3])
