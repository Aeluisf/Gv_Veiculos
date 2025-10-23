document.addEventListener('DOMContentLoaded', function() {

    // --- LÓGICA DO MENU MOBILE ---
    const menuBotao = document.querySelector('.menu-mobile-botao');
    const menuFechar = document.querySelector('.menu-mobile-fechar');
    const menuOverlay = document.querySelector('.menu-mobile-overlay');

    function toggleMenu() {
        document.body.classList.toggle('menu-aberto');
    }

    if (menuBotao) menuBotao.addEventListener('click', toggleMenu);
    if (menuFechar) menuFechar.addEventListener('click', toggleMenu);
    
    // --- LÓGICA DOS CARROSSÉIS (SWIPER.JS) ---

    // Carrossel "Destaques da Semana" e "Relacionados"
    if (document.querySelector('.carrossel-ofertas-container')) {
        new Swiper('.carrossel-ofertas-container', {
            loop: false, // Será preenchido dinamicamente
            grabCursor: true, spaceBetween: 20,
            pagination: { el: '.swiper-pagination', clickable: true },
            navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
            slidesPerView: 1,
            breakpoints: {
                768: { slidesPerView: 2, spaceBetween: 20 },
                1024: { slidesPerView: 3, spaceBetween: 30 }
            }
        });
    }

    // Carrossel "Últimos Vendidos" (Estático)
    if (document.querySelector('.carrossel-vendidos-container')) {
        new Swiper('.carrossel-vendidos-container', {
            loop: true, grabCursor: true, spaceBetween: 15, slidesPerView: 2,
            navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
            breakpoints: {
                768: { slidesPerView: 3 },
                1024: { slidesPerView: 4 }
            }
        });
    }

    // --- LÓGICA DOS FILTROS (PÁGINA DE ESTOQUE) ---
    const filtroBotao = document.querySelector('.filtro-mobile-botao');
    const filtroFechar = document.querySelector('.filtro-fechar-botao');
    const filtroSidebar = document.querySelector('.filtros');
    
    function toggleFiltros() {
        if (filtroSidebar) filtroSidebar.classList.toggle('aberto');
        if (menuOverlay) document.body.classList.toggle('menu-aberto'); 
    }

    if (filtroBotao) filtroBotao.addEventListener('click', toggleFiltros);
    if (filtroFechar) filtroFechar.addEventListener('click', toggleFiltros);

    // Listener de Overlay Global (Fecha Menu ou Filtros)
    if (menuOverlay) {
        menuOverlay.addEventListener('click', function(event) {
            if (event.target === menuOverlay) {
                if (document.body.classList.contains('menu-aberto') && document.querySelector('.menu-mobile').style.right === '0px') {
                    toggleMenu();
                }
                if (filtroSidebar && filtroSidebar.classList.contains('aberto')) {
                    toggleFiltros();
                }
            }
        });
    }

    // --- LÓGICA DA GALERIA (PÁGINA DE DETALHE) ---
    if (document.querySelector('.gallery-thumbs') && document.querySelector('.gallery-top')) {
        const galleryThumbs = new Swiper('.gallery-thumbs', {
            spaceBetween: 10, slidesPerView: 4, freeMode: true, watchSlidesProgress: true,
            breakpoints: { 768: { slidesPerView: 5 }, 1024: { slidesPerView: 6 } }
        });
        new Swiper('.gallery-top', {
            spaceBetween: 10,
            navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
            thumbs: { swiper: galleryThumbs },
        });
    }

    // --- LÓGICA DAS ABAS (PÁGINA DE DETALHE) ---
    const tabButtons = document.querySelectorAll('.aba-botao');
    const tabPanels = document.querySelectorAll('.aba-painel');
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanels.forEach(panel => panel.classList.remove('active'));
            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });


    // --- =================================================== ---
    // --- (NOVO) LÓGICA DE ESTOQUE DINÂMICO ---
    // --- =================================================== ---

    let estoqueCompleto = []; // Guarda todos os carros do JSON

    // Função para formatar o preço
    const formatarPreco = (preco) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(preco);

    // Função para criar o HTML de um card de veículo
    const criarCardVeiculo = (veiculo, tipo = 'card') => {
        const cardHTML = `
            <div class="vehicle-card">
                <div class="vehicle-card-image">
                    <img src="${veiculo.imagem}" alt="${veiculo.nome}">
                    ${veiculo.destaque ? '<span class="selo-oferta">Oferta</span>' : ''}
                </div>
                <div class="vehicle-card-content">
                    <h3>${veiculo.nome}</h3>
                    <p class="detalhes">${veiculo.ano} | ${veiculo.km.toLocaleString('pt-BR')} km</p>
                    <p class="preco">${formatarPreco(veiculo.preco)}</p>
                    <div class="vehicle-card-botoes">
                        <a href="detalhe.html?id=${veiculo.id}" class="cta-botao-pequeno">Ver Detalhes</a>
                        <a href="financiamento.html" class="cta-botao-pequeno cta-destaque">Simular Financiamento</a>
                    </div>
                </div>
            </div>
        `;
        // Se for para um Swiper (carrossel), envolvemos no 'swiper-slide'
        return tipo === 'slide' ? `<div class="swiper-slide">${cardHTML}</div>` : cardHTML;
    };

    // Função para carregar o estoque do JSON
    async function carregarEstoque() {
        if (estoqueCompleto.length > 0) return estoqueCompleto;
        try {
            const response = await fetch('estoque.json');
            if (!response.ok) throw new Error('Não foi possível carregar o estoque.');
            estoqueCompleto = await response.json();
            return estoqueCompleto;
        } catch (error) {
            console.error('Erro ao carregar o estoque:', error);
            return [];
        }
    }

    // --- LÓGICA DA PÁGINA HOME (index.html) ---
    const destaquesWrapper = document.getElementById('destaques-wrapper');
    const previewGrid = document.getElementById('preview-grid');
    const btnVerTodos = document.getElementById('btn-ver-todos');
    const filtrosRapidosBotoes = document.getElementById('filtros-rapidos-botoes');
    const buscaRapidaForm = document.getElementById('busca-rapida-form');

    if (destaquesWrapper && previewGrid) {
        carregarEstoque().then(estoque => {
            if (!estoque) return;

            // Popula Destaques da Semana (carros com "destaque: true")
            const destaques = estoque.filter(c => c.destaque).slice(0, 4);
            destaquesWrapper.innerHTML = destaques.map(carro => criarCardVeiculo(carro, 'slide')).join('');
            
            // Popula Preview do Estoque (6 carros)
            const preview = estoque.slice(0, 6);
            previewGrid.innerHTML = preview.map(carro => criarCardVeiculo(carro, 'card')).join('');

            // Atualiza o botão "Ver Todos"
            btnVerTodos.textContent = `Ver Todos os ${estoque.length}+ Carros`;
            
            // Adiciona evento aos filtros rápidos
            filtrosRapidosBotoes.addEventListener('click', (e) => {
                if (e.target.tagName === 'BUTTON') {
                    // Remove 'active' de todos
                    filtrosRapidosBotoes.querySelectorAll('button').forEach(btn => btn.classList.remove('filtro-ativo'));
                    // Adiciona 'active' ao clicado
                    e.target.classList.add('filtro-ativo');
                    
                    const tipo = e.target.dataset.tipo;
                    const carrosFiltrados = tipo ? estoque.filter(c => c.tipo === tipo) : estoque;
                    previewGrid.innerHTML = carrosFiltrados.slice(0, 6).map(carro => criarCardVeiculo(carro, 'card')).join('');
                }
            });
        });
    }

    // Lógica da Busca Rápida (Home)
    if (buscaRapidaForm) {
        buscaRapidaForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(buscaRapidaForm);
            const params = new URLSearchParams();
            
            const busca = formData.get('busca');
            const preco = formData.get('preco');
            const ano = formData.get('ano');

            if (busca) params.set('modelo', busca);
            if (preco) params.set('preco-ate', preco);
            if (ano) params.set('ano-de', ano);

            // Redireciona para a página de estoque com os filtros na URL
            window.location.href = `estoque.html?${params.toString()}`;
        });
    }


    // --- LÓGICA DA PÁGINA ESTOQUE (estoque.html) ---
    const formFiltros = document.getElementById('form-filtros');
    const gridResultados = document.getElementById('grid-estoque-resultados');
    const totalResultadosSpan = document.getElementById('total-resultados');
    const seletorOrdenacao = document.getElementById('ordenacao');

    if (formFiltros && gridResultados) {
        let veiculosFiltradosAtuais = []; // Guarda os veículos filtrados

        // Função para exibir os veículos na tela
        const exibirVeiculos = (veiculos) => {
            gridResultados.innerHTML = ''; // Limpa o grid
            if (veiculos.length === 0) {
                gridResultados.innerHTML = '<p class="nenhum-resultado">Nenhum veículo encontrado com esses filtros.</p>';
            }
            veiculos.forEach(veiculo => {
                gridResultados.innerHTML += criarCardVeiculo(veiculo, 'card');
            });
            // Atualiza contagem
            totalResultadosSpan.innerHTML = `Exibindo <strong>${veiculos.length}</strong> de <strong>${estoqueCompleto.length}</strong> resultados`;
        };

        // Função para aplicar os filtros e ordenação
        const aplicarFiltrosEOrdenar = () => {
            const formData = new FormData(formFiltros);
            const filtros = Object.fromEntries(formData.entries());

            let veiculosFiltrados = estoqueCompleto.filter(veiculo => {
                let valido = true;
                
                if (filtros.marca && veiculo.marca !== filtros.marca) valido = false;
                if (filtros.tipo && veiculo.tipo !== filtros.tipo) valido = false;
                if (filtros.cambio && veiculo.cambio !== filtros.cambio) valido = false;
                if (filtros.combustivel && veiculo.combustivel !== filtros.combustivel) valido = false;

                if (filtros['ano-de'] && veiculo.ano < parseInt(filtros['ano-de'])) valido = false;
                if (filtros['ano-ate'] && veiculo.ano > parseInt(filtros['ano-ate'])) valido = false;
                
                if (filtros['preco-de'] && veiculo.preco < parseInt(filtros['preco-de'])) valido = false;
                if (filtros['preco-ate'] && veiculo.preco > parseInt(filtros['preco-ate'])) valido = false;

                if (filtros['km-de'] && veiculo.km < parseInt(filtros['km-de'])) valido = false;
                if (filtros['km-ate'] && veiculo.km > parseInt(filtros['km-ate'])) valido = false;

                if (filtros.modelo && !veiculo.nome.toLowerCase().includes(filtros.modelo.toLowerCase())) valido = false;

                return valido;
            });

            // Aplicar Ordenação
            const ordem = seletorOrdenacao.value;
            if (ordem === 'menor-preco') {
                veiculosFiltrados.sort((a, b) => a.preco - b.preco);
            } else if (ordem === 'maior-preco') {
                veiculosFiltrados.sort((a, b) => b.preco - a.preco);
            } else if (ordem === 'mais-novos') {
                veiculosFiltrados.sort((a, b) => b.ano - a.ano);
            } else if (ordem === 'menor-km') {
                veiculosFiltrados.sort((a, b) => a.km - b.km);
            }
            // 'relevantes' é a ordem padrão (sem ordenação extra)

            veiculosFiltradosAtuais = veiculosFiltrados;
            exibirVeiculos(veiculosFiltradosAtuais);
        };

        // Função para ler os filtros da URL
        const aplicarFiltrosDaURL = () => {
            const params = new URLSearchParams(window.location.search);
            let filtrosAplicados = false;
            params.forEach((value, key) => {
                const input = formFiltros.querySelector(`[name="${key}"]`);
                if (input) {
                    input.value = value;
                    filtrosAplicados = true;
                }
            });
            return filtrosAplicados;
        };

        // Inicialização da Página de Estoque
        carregarEstoque().then(estoque => {
            if (!estoque) return;
            const filtrouPelaURL = aplicarFiltrosDaURL();
            aplicarFiltrosEOrdenar(); // Exibe todos (ou os filtrados pela URL)
        });

        // Adiciona eventos
        formFiltros.addEventListener('submit', (event) => {
            event.preventDefault(); 
            aplicarFiltrosEOrdenar();
            if (filtroSidebar && filtroSidebar.classList.contains('aberto')) {
                toggleFiltros();
            }
        });
        
        formFiltros.addEventListener('reset', () => {
             // Limpa os filtros e re-exibe
            setTimeout(aplicarFiltrosEOrdenar, 0);
        });

        seletorOrdenacao.addEventListener('change', aplicarFiltrosEOrdenar);
    }
});