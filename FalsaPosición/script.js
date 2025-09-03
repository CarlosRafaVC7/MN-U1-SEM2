async function calcular() {
    const funcion = document.getElementById("funcion").value;
    const xl = parseFloat(document.getElementById("xl").value);
    const xu = parseFloat(document.getElementById("xu").value);
    const es = parseFloat(document.getElementById("es").value);
  
    const respuesta = await fetch("/falsa-posicion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ funcion, xl, xu, es })
    });
  
    const datos = await respuesta.json();
  
    // --- llenar tabla ---
    const tbody = document.querySelector("#tabla tbody");
    tbody.innerHTML = "";
  
    datos.iteraciones.forEach((it) => {
      const fila = `<tr>
        <td>${it.iter}</td>
        <td>${it.xl}</td>
        <td>${it.xu}</td>
        <td>${it.fxl}</td>
        <td>${it.fxu}</td>
        <td>${it.xr}</td>
        <td>${it.fxr}</td>
        <td>${it.ea}</td>
      </tr>`;
      tbody.innerHTML += fila;
    });
  
    // --- graficar función ---
    const x_vals = [];
    const y_vals = [];
  
    for (let i = xl - 5; i <= xu + 5; i += 0.1) {
      try {
        const fx = math.evaluate(funcion, { x: i });
        x_vals.push(i);
        y_vals.push(fx);
      } catch (e) {}
    }
  
    const trace = {
      x: x_vals,
      y: y_vals,
      type: "scatter",
      name: "f(x)"
    };
  
    const layout = {
      title: "Gráfico de f(x)",
      xaxis: { title: "x" },
      yaxis: { title: "f(x)" }
    };
  
    Plotly.newPlot("grafico", [trace], layout);
  }
  