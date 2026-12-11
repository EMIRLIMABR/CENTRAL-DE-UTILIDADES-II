function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function exibirResultado(idElemento, mensagemHTML) {
  const box = document.getElementById(idElemento);
  if (!box) return;
  box.innerHTML = mensagemHTML;
  box.classList.add("ativo");
}

// ==========================================
// 1. Calculadora de Descontos
// ==========================================
function calcularDesconto() {
  const preco = parseFloat(document.getElementById("preco-original").value);
  const desconto = parseFloat(document.getElementById("percentual-desconto").value);

  if (isNaN(preco) || preco <= 0 || isNaN(desconto) || desconto < 0 || desconto > 100) {
    exibirResultado("resultado-desconto", "Informe um preço válido e um desconto entre 0% e 100%.");
    return;
  }

  const valorEconomizado = preco * (desconto / 100);
  const precoFinal = preco - valorEconomizado;

  exibirResultado(
    "resultado-desconto",
    `<strong>Valor economizado:</strong> ${formatarMoeda(valorEconomizado)}<br>
     <strong>Preço final:</strong> ${formatarMoeda(precoFinal)}`
  );
}

// ==========================================
// 2. Calculadora de Parcelas (sem juros)
// ==========================================
function calcularParcelas() {
  const valorTotal = parseFloat(document.getElementById("valor-compra").value);
  const parcelas = parseInt(document.getElementById("qtd-parcelas").value, 10);

  if (isNaN(valorTotal) || valorTotal <= 0 || isNaN(parcelas) || parcelas < 1) {
    exibirResultado("resultado-parcelas", "Informe um valor de compra válido e pelo menos 1 parcela.");
    return;
  }

  const valorParcela = valorTotal / parcelas;

  exibirResultado(
    "resultado-parcelas",
    `<strong>${parcelas}x</strong> de <strong>${formatarMoeda(valorParcela)}</strong> sem juros.`
  );
}

// ==========================================
// 3. Simulador de Investimentos
// ==========================================
function simularInvestimento() {
  const inicial = parseFloat(document.getElementById("valor-inicial").value) || 0;
  const aporte = parseFloat(document.getElementById("aporte-mensal").value) || 0;
  const taxaPercentual = parseFloat(document.getElementById("taxa-mensal").value);
  const meses = parseInt(document.getElementById("meses-investimento").value, 10);

  if ((inicial <= 0 && aporte <= 0) || isNaN(taxaPercentual) || taxaPercentual < 0 || isNaN(meses) || meses < 1) {
    exibirResultado("resultado-investimento", "Preencha valores válidos para simular o investimento.");
    return;
  }

  const i = taxaPercentual / 100;
  let montante = inicial;

  for (let m = 1; m <= meses; m++) {
    montante = montante * (1 + i) + aporte;
  }

  const totalInvestido = inicial + aporte * meses;
  const totalJuros = montante - totalInvestido;

  exibirResultado(
    "resultado-investimento",
    `<strong>Total investido:</strong> ${formatarMoeda(totalInvestido)}<br>
     <strong>Rendimento em juros:</strong> ${formatarMoeda(totalJuros)}<br>
     <strong>Montante final:</strong> ${formatarMoeda(montante)}`
  );
}

// ==========================================
// 4. Divisor de Despesas (Exibição na Página + Histórico em Pop-up)
// ==========================================
let despesas = [];
let historicoConsultas = [];

function adicionarDespesa() {
  const descInput = document.getElementById("descricao-despesa");
  const valorInput = document.getElementById("valor-despesa");

  const descricao = descInput.value.trim() || `Despesa ${despesas.length + 1}`;
  const valor = parseFloat(valorInput.value);

  if (isNaN(valor) || valor <= 0) {
    exibirResultado("resultado-despesas", "Informe um valor válido para adicionar a despesa.");
    return;
  }

  despesas.push({ descricao, valor });
  descInput.value = "";
  valorInput.value = "";
  descInput.focus();

  atualizarListaDespesas();

  // Oculta aviso de erro anterior, se houver
  const box = document.getElementById("resultado-despesas");
  if (box && box.innerHTML.includes("Informe")) {
    box.innerHTML = "";
    box.classList.remove("ativo");
  }
}

function atualizarListaDespesas() {
  const lista = document.getElementById("lista-despesas");
  if (!lista) return;
  lista.innerHTML = "";

  despesas.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${item.descricao}</span><strong>${formatarMoeda(item.valor)}</strong>`;
    lista.appendChild(li);
  });
}

function dividirDespesas() {
  const pessoas = parseInt(document.getElementById("qtd-pessoas").value, 10);

  if (despesas.length === 0) {
    exibirResultado("resultado-despesas", "Adicione pelo menos uma despesa antes de dividir.");
    return;
  }

  if (isNaN(pessoas) || pessoas < 1) {
    exibirResultado("resultado-despesas", "Informe uma quantidade válida de pessoas (mínimo 1).");
    return;
  }

  let totalDespesas = 0;
  let detalhamentoHTML = "<ul style='margin: 6px 0 10px 18px; padding: 0;'>";

  for (let i = 0; i < despesas.length; i++) {
    totalDespesas += despesas[i].valor;
    detalhamentoHTML += `<li>${despesas[i].descricao}: ${formatarMoeda(despesas[i].valor)}</li>`;
  }
  detalhamentoHTML += "</ul>";

  const valorPorPessoa = totalDespesas / pessoas;
  const dataHora = new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  // Salva o registro no histórico (máximo de 3 consultas)
  historicoConsultas.push({
    horario: dataHora,
    total: totalDespesas,
    pessoas: pessoas,
    porPessoa: valorPorPessoa,
    itens: [...despesas],
  });

  if (historicoConsultas.length > 3) {
    historicoConsultas.shift();
  }

  // Exibe todas as informações diretamente na página
  exibirResultado(
    "resultado-despesas",
    `<strong>Detalhamento das despesas:</strong>
     ${detalhamentoHTML}
     <strong>Total das despesas:</strong> ${formatarMoeda(totalDespesas)}<br>
     <strong>Quantidade de pessoas:</strong> ${pessoas}<br>
     <strong>Valor por pessoa:</strong> ${formatarMoeda(valorPorPessoa)}`
  );
}

function consultarHistorico() {
  if (historicoConsultas.length === 0) {
    alert("Nenhuma consulta foi realizada ainda.");
    return;
  }

  let mensagemHistorico = `=== HISTÓRICO DAS ÚLTIMAS CONSULTAS (Máx. 3) ===\n\n`;

  for (let i = 0; i < historicoConsultas.length; i++) {
    const cons = historicoConsultas[i];
    mensagemHistorico += `CONSULTA #${i + 1} [Horário: ${cons.horario}]\n`;
    mensagemHistorico += `• Total: ${formatarMoeda(cons.total)} para ${cons.pessoas} pessoa(s)\n`;
    mensagemHistorico += `• Valor por pessoa: ${formatarMoeda(cons.porPessoa)}\n`;
    mensagemHistorico += `• Itens: ${cons.itens.map((d) => `${d.descricao} (${formatarMoeda(d.valor)})`).join(", ")}\n`;
    mensagemHistorico += `-----------------------------------------------\n`;
  }

  // Exibe em pop-up nativo do navegador ("Esta página diz...")
  alert(mensagemHistorico);
}

function limparDespesas() {
  despesas = [];
  atualizarListaDespesas();
  document.getElementById("descricao-despesa").value = "";
  document.getElementById("valor-despesa").value = "";
  document.getElementById("qtd-pessoas").value = "";

  const box = document.getElementById("resultado-despesas");
  if (box) {
    box.innerHTML = "";
    box.classList.remove("ativo");
  }
}