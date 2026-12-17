(function () {
  const MAX_PARCELAS = 12;

  const radios = document.querySelectorAll('input[name="pagamento"]');
  const radioCredito = document.getElementById("radio-credito");
  const caixa = document.getElementById("parcelas-caixa");
  const seletor = document.getElementById("parcelas");

  function atualizarValor() {
    const n = Number(seletor.value);
    if (n === 1) {
      radioCredito.value = "Cartão de crédito (à vista)";
    } else {
      radioCredito.value = "Cartão de crédito em " + n + "x";
    }
  }

  for (let n = 1; n <= MAX_PARCELAS; n++) {
    const op = document.createElement("option");
    op.value = n;
    op.textContent = n === 1 ? "À vista" : n + "x";
    seletor.appendChild(op);
  }

  function mostrarOuEsconder() {
    caixa.style.display = radioCredito.checked ? "block" : "none";
  }

  radios.forEach(function (r) {
    r.addEventListener("change", mostrarOuEsconder);
  });
  seletor.addEventListener("change", atualizarValor);

  atualizarValor();
  mostrarOuEsconder();
})();