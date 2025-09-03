from flask import Flask, render_template, request, jsonify
from decimal import Decimal, getcontext
import sympy as sp
from sympy.parsing.sympy_parser import (
    parse_expr, standard_transformations, implicit_multiplication_application
)

app = Flask(__name__)

# Precisión de decimales
getcontext().prec = 100

def biseccion(funcion_str, xl, xu, es, max_iter=100):
    x = sp.Symbol('x')

    # ✅ Permite expresiones como "2x^2", "x^3 - x", etc.
    transformations = (standard_transformations + (implicit_multiplication_application,))
    f_expr = parse_expr(funcion_str.replace("^", "**"), transformations=transformations)

    def f(val):
        return Decimal(str(f_expr.subs(x, Decimal(val))))

    fxl = f(xl)
    fxu = f(xu)
    if fxl * fxu > 0:
        return {"error": "No hay cambio de signo en el intervalo."}

    iteraciones = []
    xr_old = None

    for i in range(1, max_iter + 1):
        xr = (xl + xu) / 2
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
            "check": "✔️" if fxl * fxu < 0 else "❌",
            "xr": str(xr),
            "fxr": str(fxr),
            "ea": "-" if ea is None else str(ea)
        })

        if fxr == 0:
            break
        if fxl * fxr < 0:
            xu = xr
            fxu = fxr
        else:
            xl = xr
            fxl = fxr

        if ea is not None and ea < es:
            break

        xr_old = xr

    return {"iteraciones": iteraciones, "raiz": str(xr)}

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/calcular", methods=["POST"])
def calcular():
    datos = request.get_json()
    funcion = datos["funcion"]
    xl = Decimal(datos["xl"])
    xu = Decimal(datos["xu"])
    es = Decimal(datos["es"])
    resultado = biseccion(funcion, xl, xu, es)
    return jsonify(resultado)

if __name__ == "__main__":
    app.run(debug=True)
