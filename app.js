// Funções utilitárias de LocalStorage
function salvarLocalStorage(chave, dados) {
  localStorage.setItem(chave, JSON.stringify(dados));
}
function carregarLocalStorage(chave) {
  const dados = localStorage.getItem(chave);
  return dados ? JSON.parse(dados) : [];
}

// ---------- Página Inicial (index.html) ---------- //
function listarFuncionarios() {
  const funcionarios = carregarLocalStorage("funcionarios");
  const lista = document.getElementById("listaFuncionarios");
  if (!lista) return;
  lista.innerHTML = "";

  funcionarios.forEach((f, index) => {
    const li = document.createElement("li");
    li.textContent = f.nome;
    li.className = "funcionario-item";
    li.onclick = () => abrirFuncionario(index);
    lista.appendChild(li);
  });
}

function adicionarFuncionario() {
  const nome = prompt("Digite o nome do funcionário:");
  if (!nome) return;

  const funcionarios = carregarLocalStorage("funcionarios");
  funcionarios.push({ nome: nome, sessoes: [] });
  salvarLocalStorage("funcionarios", funcionarios);
  listarFuncionarios();
}

function abrirFuncionario(index) {
  localStorage.setItem("funcionarioAtual", index);
  window.location.href = "employee.html";
}

// ---------- Página do Funcionário (employee.html) ---------- //
function carregarFuncionarioAtual() {
  const index = localStorage.getItem("funcionarioAtual");
  if (index === null) return null;
  const funcionarios = carregarLocalStorage("funcionarios");
  return { funcionario: funcionarios[index], index: parseInt(index) };
}

function mostrarFuncionario() {
  const info = carregarFuncionarioAtual();
  if (!info) return;
  document.getElementById("nomeFuncionario").textContent = info.funcionario.nome;
  renderizarSessoes(info.funcionario.sessoes);
}

function adicionarSessao() {
  const data = document.getElementById("data").value;
  const paciente = document.getElementById("paciente").value;
  const numero = document.getElementById("numero").value;
  const tipo = document.getElementById("tipo").value;
  const valor = parseFloat(document.getElementById("valor").value);

  if (!data || !paciente || !numero || !tipo || isNaN(valor)) {
    alert("Preencha todos os campos corretamente!");
    return;
  }

  const info = carregarFuncionarioAtual();
  if (!info) return;

  info.funcionario.sessoes.push({ data, paciente, numero, tipo, valor });

  const funcionarios = carregarLocalStorage("funcionarios");
  funcionarios[info.index] = info.funcionario;
  salvarLocalStorage("funcionarios", funcionarios);

  renderizarSessoes(info.funcionario.sessoes);
  document.getElementById("formSessao").reset();
}

function agruparPorMes(sessoes) {
  const meses = {};
  sessoes.forEach(sessao => {
    const mes = new Date(sessao.data).toLocaleString("pt-BR", { month: "long", year: "numeric" });
    if (!meses[mes]) meses[mes] = [];
    meses[mes].push(sessao);
  });
  return meses;
}

function renderizarSessoes(sessoes) {
  const container = document.getElementById("listaSessoes");
  container.innerHTML = "";

  const meses = agruparPorMes(sessoes);
  let totalGeral = 0;

  for (const mes in meses) {
    const cardMes = document.createElement("div");
    cardMes.className = "card";

    const titulo = document.createElement("h3");
    titulo.textContent = mes;
    cardMes.appendChild(titulo);

    const tabela = document.createElement("table");
    tabela.innerHTML = `
      <thead>
        <tr>
          <th>Data</th>
          <th>Paciente</th>
          <th>Nº Sessão</th>
          <th>Tipo</th>
          <th>Valor (R$)</th>
        </tr>
      </thead>
    `;
    const tbody = document.createElement("tbody");

    let subtotal = 0;
    meses[mes].forEach(sessao => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${sessao.data}</td>
        <td>${sessao.paciente}</td>
        <td>${sessao.numero}</td>
        <td>${sessao.tipo}</td>
        <td>${sessao.valor.toFixed(2)}</td>
      `;
      subtotal += sessao.valor;
      tbody.appendChild(tr);
    });

    tabela.appendChild(tbody);
    cardMes.appendChild(tabela);

    const totalMes = document.createElement("p");
    totalMes.textContent = `Subtotal: R$ ${subtotal.toFixed(2)}`;
    totalMes.className = "subtotal";
    cardMes.appendChild(totalMes);

    totalGeral += subtotal;
    container.appendChild(cardMes);
  }

  const total = document.getElementById("totalGeral");
  total.textContent = `Total Geral: R$ ${totalGeral.toFixed(2)}`;
}

// Inicialização
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("listaFuncionarios")) {
    listarFuncionarios();
  }
  if (document.getElementById("nomeFuncionario")) {
    mostrarFuncionario();
  }
});