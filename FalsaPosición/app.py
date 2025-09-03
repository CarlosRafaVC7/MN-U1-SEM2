from flask import Flask, request, jsonify
from sympy import Symbol, exp
from sympy.parsing.sympy_parser import parse_expr, standard_transformations, implicit_multiplication_application
from decimal import Decimal, getcontext

app = Flask(__name__)
getcontext().prec = 28

@app.route("/falsa-posicion", methods=["POST"])
def falsa_posicion():
    datos = request.json
    funcion_str = datos["funcion"]
    xl = Decimal(str(datos["xl"]))
    xu = Decimal(str(datos["xu"]))
    es = Decimal(str(datos["es"]))

    x = Symbol('x')
    transformations = (standard_transformations + (implicit_multiplication_application,))
    f_expr = parse_expr(funcion_str.replace("^", "**"), transformations=transformations)

    def f(val):
        return Decimal(str(f_expr.subs(x, Decimal(val))))

    fxl = f(xl)
    fxu = f(xu)
    if fxl * fxu > 0:
        return jsonify({"error": "No hay cambio de signo en el intervalo."})

    iteraciones = []
    xr_old = None
    xr = None

    for i in range(1, 101):  # máx 100 iteraciones
        xr = xu - (fxu * (xl - xu)) / (fxl - fxu)
        fxr = f(xr)

        ea = None
        if xr_old is not None:
            ea = abs((xr - xr_old) / xr) * 100

        iteraciones.append({
            "iter": i,
            "xl": str(xl),
            "xu": str(xu),
            "fxl": str(fxl),
            "fxu": str(fxu),
            "xr": str(xr),
            "fxr": str(fxr),
            "ea": "-" if ea is None else str(ea)
        })

        if fxl * fxr < 0:
            xu = xr
            fxu = fxr
        else:
            xl = xr
            fxl = fxr

        if ea is not None and ea < es:
            break

        xr_old = xr

    return jsonify({"iteraciones": iteraciones, "raiz": str(xr)})

if __name__ == "__main__":
    app.run(debug=True)
