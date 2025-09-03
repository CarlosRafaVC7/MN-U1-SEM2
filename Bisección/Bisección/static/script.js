document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("formulario");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const funcion = document.getElementById("funcion").value;
        const xl = document.getElementById("xl").value;
        const xu = document.getElementById("xu").value;
        const es = document.getElementById("es").value;

        // Llamada a Flask
        const respuesta = await fetch("/calcular", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ funcion, xl, xu, es }),
        });

        const datos = await respuesta.json();

        if (datos.error) {
            alert(datos.error);
            return;
        }

        // --- Tabla ---
        const tbody = document.querySelector("#tabla tbody");
        tbody.innerHTML = "";
        datos.iteraciones.forEach((it) => {
            const fila = `<tr>
                <td>${it.iter}</td>
                <td>${it.xl}</td>
                <td>${it.xu}</td>
                <td>${it.fxl}</td>
                <td>${it.fxu}</td>
                <td>${it.check}</td>
                <td>${it.xr}</td>
                <td>${it.fxr}</td>
                <td>${it.ea}</td>
            </tr>`;
            tbody.innerHTML += fila;
        });

        document.getElementById("resultado").innerText =
            "Raíz aproximada: " + datos.raiz;

        // --- Graficar función ---
        const expr = funcion.replace(/\*\*/g, "^");
        const xMinInput = parseFloat(xl);
        const xMaxInput = parseFloat(xu);
        const inicio = xMinInput - 1;
        const fin = xMaxInput + 1;

        const paso = 0.01;
        const n = Math.max(200, Math.ceil((fin - inicio) / paso));
        const xvals = [];
        const yvals = [];

        for (let i = 0; i <= n; i++) {
            const x = inicio + (i * (fin - inicio)) / n;
            try {
                const y = math.evaluate(expr, { x: x });
                xvals.push(x);
                yvals.push((typeof y === "number" && isFinite(y)) ? y : NaN);
            } catch {
                xvals.push(x);
                yvals.push(NaN);
            }
        }

        // Ajuste de rango Y
        const validY = yvals.filter(v => Number.isFinite(v));
        let ymin = validY.length ? Math.min(...validY) : -1;
        let ymax = validY.length ? Math.max(...validY) : 1;
        if (Math.abs(ymax - ymin) < 1e-6) {
            ymax += 1; ymin -= 1;
        }
        const yPad = (ymax - ymin) * 0.1;
        ymin -= yPad;
        ymax += yPad;

        // --- Configuración plano cartesiano ---
        const trace = {
            x: xvals,
            y: yvals,
            type: "scatter",
            mode: "lines",
            line: { color: "teal", width: 2 }
        };

        const layout = {
            title: "f(x)",
            xaxis: {
                title: "x",
                range: [inicio, fin],
                zeroline: true,
                zerolinewidth: 2,
                zerolinecolor: "black",
                showgrid: true
            },
            yaxis: {
                title: "f(x)",
                range: [ymin, ymax],
                zeroline: true,
                zerolinewidth: 2,
                zerolinecolor: "black",
                showgrid: true
            },
            plot_bgcolor: "white",
            showlegend: false
        };

        Plotly.newPlot("grafico", [trace], layout, { responsive: true });
    });
});
