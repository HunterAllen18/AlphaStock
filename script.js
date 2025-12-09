// Arquivo: script.js

// Referências aos elementos do DOM
const formProduto = document.getElementById('form-produto');
const produtoIdInput = document.getElementById('produto-id');
const nomeProdutoInput = document.getElementById('nome-produto');
const quantidadeProdutoInput = document.getElementById('quantidade-produto');
const precoProdutoInput = document.getElementById('preco-produto');
const btnSalvar = document.getElementById('btn-salvar');
const btnCancelar = document.getElementById('btn-cancelar');
const listaProdutos = document.getElementById('lista-produtos');
const formVenda = document.getElementById('form-venda');
const vendaProdutoSelect = document.getElementById('venda-produto');
const vendaQuantidadeInput = document.getElementById('venda-quantidade');
const totalProdutosElem = document.getElementById('total-produtos');
const valorEstoqueElem = document.getElementById('valor-estoque');
const totalVendasElem = document.getElementById('total-vendas');

// Estado da aplicação
let produtos = JSON.parse(localStorage.getItem('produtos')) || [];
let vendas = JSON.parse(localStorage.getItem('vendas')) || [];
let proximoId = produtos.length > 0 ? Math.max(...produtos.map(p => p.id)) + 1 : 1;

// Funções de utilidade
function salvarDados() {
    localStorage.setItem('produtos', JSON.stringify(produtos));
    localStorage.setItem('vendas', JSON.stringify(vendas));
}

function formatarMoeda(valor) {
    return `R$ ${valor.toFixed(2).replace('.', ',')}`;
}

// Funções de renderização
function renderizarTabelaProdutos() {
    listaProdutos.innerHTML = '';
    produtos.forEach(produto => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${produto.id}</td>
            <td>${produto.nome}</td>
            <td>${produto.quantidade}</td>
            <td>${formatarMoeda(produto.preco)}</td>
            <td class="action-btns">
                <button class="edit-btn" data-id="${produto.id}">Editar</button>
                <button class="delete-btn" data-id="${produto.id}">Excluir</button>
            </td>
        `;
        listaProdutos.appendChild(tr);
    });
}

function renderizarSelectVendas() {
    vendaProdutoSelect.innerHTML = '<option value="">Selecione um produto</option>';
    produtos.forEach(produto => {
        const option = document.createElement('option');
        option.value = produto.id;
        option.textContent = `${produto.nome} (${produto.quantidade} em estoque)`;
        vendaProdutoSelect.appendChild(option);
    });
}

function renderizarDashboard() {
    const totalItens = produtos.reduce((sum, p) => sum + p.quantidade, 0);
    const valorEstoque = produtos.reduce((sum, p) => sum + (p.quantidade * p.preco), 0);
    const valorVendas = vendas.reduce((sum, v) => sum + v.valorTotal, 0);

    totalProdutosElem.textContent = totalItens;
    valorEstoqueElem.textContent = formatarMoeda(valorEstoque);
    totalVendasElem.textContent = formatarMoeda(valorVendas);
}

// Eventos
formProduto.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = produtoIdInput.value;
    const nome = nomeProdutoInput.value;
    const quantidade = parseInt(quantidadeProdutoInput.value);
    const preco = parseFloat(precoProdutoInput.value);

    if (id) {
        // Atualiza o produto existente
        const produto = produtos.find(p => p.id === parseInt(id));
        produto.nome = nome;
        produto.quantidade = quantidade;
        produto.preco = preco;
        btnSalvar.textContent = 'Adicionar Produto';
        btnCancelar.style.display = 'none';
        produtoIdInput.value = '';
    } else {
        // Adiciona um novo produto
        const novoProduto = {
            id: proximoId++,
            nome,
            quantidade,
            preco
        };
        produtos.push(novoProduto);
    }
    
    formProduto.reset();
    salvarDados();
    renderizarTabelaProdutos();
    renderizarSelectVendas();
    renderizarDashboard();
});

btnCancelar.addEventListener('click', () => {
    formProduto.reset();
    produtoIdInput.value = '';
    btnSalvar.textContent = 'Adicionar Produto';
    btnCancelar.style.display = 'none';
});

listaProdutos.addEventListener('click', (e) => {
    if (e.target.classList.contains('edit-btn')) {
        const id = parseInt(e.target.dataset.id);
        const produto = produtos.find(p => p.id === id);
        
        produtoIdInput.value = produto.id;
        nomeProdutoInput.value = produto.nome;
        quantidadeProdutoInput.value = produto.quantidade;
        precoProdutoInput.value = produto.preco;

        btnSalvar.textContent = 'Atualizar Produto';
        btnCancelar.style.display = 'inline-block';
    }

    if (e.target.classList.contains('delete-btn')) {
        const id = parseInt(e.target.dataset.id);
        produtos = produtos.filter(p => p.id !== id);
        salvarDados();
        renderizarTabelaProdutos();
        renderizarSelectVendas();
        renderizarDashboard();
    }
});

formVenda.addEventListener('submit', (e) => {
    e.preventDefault();
    const produtoId = parseInt(vendaProdutoSelect.value);
    const quantidadeVenda = parseInt(vendaQuantidadeInput.value);

    const produto = produtos.find(p => p.id === produtoId);
    if (!produto || produto.quantidade < quantidadeVenda) {
        alert('Quantidade de venda inválida ou insuficiente em estoque.');
        return;
    }

    // Atualiza o estoque
    produto.quantidade -= quantidadeVenda;

    // Registra a venda
    const venda = {
        produtoId,
        nomeProduto: produto.nome,
        quantidade: quantidadeVenda,
        valorTotal: quantidadeVenda * produto.preco,
        data: new Date()
    };
    vendas.push(venda);

    alert(`Venda registrada com sucesso! Total: ${formatarMoeda(venda.valorTotal)}`);
    formVenda.reset();
    salvarDados();
    renderizarTabelaProdutos();
    renderizarSelectVendas();
    renderizarDashboard();
});

// Inicialização do sistema
document.addEventListener('DOMContentLoaded', () => {
    renderizarTabelaProdutos();
    renderizarSelectVendas();
    renderizarDashboard();
});