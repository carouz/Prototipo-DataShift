let state = {
            screen: 'login',
            activeTab: 'Produtos',
            loggedUser: null,
            selectedId: null, 
            editingItem: null, 
            pendingAction: null, // 'edit' ou 'delete'
            profileEditing: false, 
            searchFilter: '', // Estado da barra de pesquisa restabelecido
            turnosValidos: ['Manhã', 'Tarde', 'Noite', 'Geral'],
            users: [
                { 
                    nome: 'Admin', 
                    email: 'admin@email.com', 
                    senha: '123', 
                    turno: 'Geral',
                    endereco: 'Rua das Flores, 123',
                    bairro: 'Centro',
                    cidade: 'Itapetininga',
                    cep: '18200-000'
                },
                { 
                    nome: 'João da Silva', 
                    email: 'joao@email.com', 
                    senha: '123', 
                    turno: 'Manhã',
                    endereco: '', 
                    bairro: '',
                    cidade: '',
                    cep: ''
                }
            ],
            produtos: [
                { id: 1, nome: "Esfiha de Carne", preco: "5.50", categoria: "Salgados" },
                { id: 2, nome: "Bolo de Chocolate", preco: "35.00", categoria: "Doces" },
                { id: 3, nome: "Pão Francês", preco: "0.50", categoria: "Padaria" }
            ],
            registros: [
                { id: 1, produto: "Esfiha de Carne", quantidade: "50", data: "2024-05-13", inicio: "14:00", fim: "17:30", turno: "Tarde" },
                { id: 2, produto: "Pão Francês", quantidade: "200", data: "2024-05-13", inicio: "06:00", fim: "08:30", turno: "Manhã" },
                { id: 3, produto: "Bolo de Chocolate", quantidade: "30", data: "2024-05-13", inicio: "19:00", fim: "21:30", turno: "Noite" }
            ],
            relatorios: [
                { id: 1, nome: "Relatório Mensal de Maio", data: "2024-05-01", tipo: "PDF" },
                { id: 2, nome: "Inventário Geral - Tarde", data: "2024-05-10", tipo: "XLSX" }
            ]
        };

        function setScreen(name, item = null) {
            state.screen = name;
            state.editingItem = item;
            state.profileEditing = false; 
            render();
        }

        function setActiveTab(tab) {
            state.activeTab = tab;
            state.selectedId = null; 
            state.pendingAction = null;
            state.searchFilter = ''; // Reseta filtro ao alternar módulos
            render();
        }

        function selectItem(id) {
            state.selectedId = id;
            render();
        }

        function getDataAtual() {
            return new Date().toISOString().split('T')[0];
        }

        function showMsg(text) {
            document.getElementById('msg-text').innerText = text;
            document.getElementById('msg-box').style.display = 'block';
        }

        function closeMsg() {
            document.getElementById('msg-box').style.display = 'none';
        }

        function openAuth() {
            document.getElementById('auth-password').value = '';
            document.getElementById('auth-box').style.display = 'block';
            document.getElementById('auth-password').focus();
        }

        // --- STREAMING_CHUNK: Definindo os métodos de tratamento do perfil e escuta de digitação em tempo real ---
        function closeAuth() {
            document.getElementById('auth-box').style.display = 'none';
            state.pendingAction = null;
        }

        function enableProfileEdit() {
            state.profileEditing = true;
            render();
        }

        function cancelProfileEdit() {
            state.profileEditing = false;
            render();
        }

        // Função de disparo do filtro de busca
        function triggerFilter() {
            const inputVal = document.getElementById('search-input').value;
            state.searchFilter = inputVal.trim().toLowerCase();
            render();
            
            // Retorna o foco para o input mantendo o cursor no final do texto
            const inputEl = document.getElementById('search-input');
            if (inputEl) {
                inputEl.focus();
                inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
            }
        }

        // --- SISTEMA DE RENDERIZAÇÃO COERENTE ---
        function render() {
            const app = document.getElementById('app');
            
            if (state.screen === 'login') {
                app.innerHTML = renderLogin();
            } else if (state.screen === 'cadastro') {
                app.innerHTML = renderCadastro();
            } else {
                let html = renderDashboard();
                
                // Exibição dos Modais sobrepostos (ShowDialog)
                if (state.screen === 'perfil') {
                    html += `
                        <div class="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-40">
                            ${renderPerfil()}
                        </div>
                    `;
                } else if (state.screen === 'reg_produto') {
                    html += `
                        <div class="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-40">
                            ${renderFormProduto()}
                        </div>
                    `;
                } else if (state.screen === 'reg_producao') {
                    html += `
                        <div class="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-40">
                            ${renderFormFormProducao()}
                        </div>
                    `;
                } else if (state.screen === 'reg_relatorio') {
                    html += `
                        <div class="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-40">
                            ${renderFormFormRelatorio()}
                        </div>
                    `;
                }
                
                app.innerHTML = html;
            }
            lucide.createIcons();
        }

        function renderTitleBar(title, closeAction = "setScreen('dashboard')") {
            return `
                <div class="win-title-bar border-b border-gray-700">
                    <div class="flex items-center gap-2">
                        <div class="w-4 h-4 bg-white/20 border border-white/40 flex items-center justify-center text-[9px]">DS</div>
                        <span class="uppercase tracking-tight">${title}</span>
                    </div>
                    <div class="flex gap-1">
                        <div class="w-6 h-5 bg-[#e0e0e0] border border-gray-400 text-black flex items-center justify-center text-[10px]">_</div>
                        <div class="w-6 h-5 bg-[#e0e0e0] border border-gray-400 text-black flex items-center justify-center text-[10px]">□</div>
                        <div onclick="${closeAction}" class="w-6 h-5 bg-[#cc3333] border border-gray-700 text-white flex items-center justify-center text-[10px] cursor-pointer font-bold">X</div>
                    </div>
                </div>
            `;
        }

        function renderLogin() {
            return `
                <div class="win-grid h-full flex items-center justify-center p-4">
                    <div class="w-[400px] bg-[#f0f0f0] win-border-raised shadow-2xl">
                        ${renderTitleBar('DataShift - Autenticação', "setScreen('login')")}
                        <div class="p-10 flex flex-col items-center">
                            <h1 class="text-5xl font-black italic text-gray-800 tracking-tighter mb-10 uppercase">Login</h1>
                            <div class="w-full space-y-5">
                                <div class="flex flex-col gap-1">
                                    <label class="text-[10px] font-bold text-gray-500 uppercase">E-mail</label>
                                    <input id="l_email" type="text" value="joao@email.com" class="win-input" />
                                </div>
                                <div class="flex flex-col gap-1">
                                    <label class="text-[10px] font-bold text-gray-500 uppercase">Senha</label>
                                    <input id="l_senha" type="password" value="123" class="win-input" />
                                </div>
                            </div>
                            <button onclick="realizarLogin()" class="win-button w-44 h-10 mt-10 uppercase font-black tracking-widest justify-center">Entrar</button>
                            <button onclick="setScreen('cadastro')" class="mt-6 text-[10px] text-blue-700 font-bold hover:underline italic uppercase">Novo Usuário</button>
                        </div>
                    </div>
                </div>
            `;
        }

        // --- STREAMING_CHUNK: Renderizando o painel principal com busca em tempo real (sem botão Filtrar redundante) ---
        function renderDashboard() {
            const user = state.loggedUser;
            const isProd = state.activeTab === 'Produtos';
            const isReg = state.activeTab === 'Registros';
            
            let headers = "";
            let data = [];

            // Filtragem inicial por aba / turno do operador
            if (isProd) {
                headers = `<th>ID</th><th>Nome</th><th>Categoria</th><th>Preço</th>`;
                data = state.produtos;
            } else if (isReg) {
                headers = `<th>ID</th><th>Produto</th><th>Qtd</th><th>Data</th><th>Horário</th><th>Turno</th>`;
                if (user && user.email === 'admin@email.com') {
                    data = state.registros;
                } else {
                    data = state.registros.filter(r => r.turno === (user ? user.turno : ''));
                }
            } else {
                headers = `<th>ID</th><th>Nome do Relatório</th><th>Criado em</th><th>Ação</th>`;
                data = state.relatorios;
            }

            // APLICAÇÃO REAL DO FILTRO DE BUSCA (ESTADO ADICIONADO)
            if (state.searchFilter) {
                data = data.filter(item => {
                    const nomeStr = (item.nome || item.produto || '').toLowerCase();
                    const catStr = (item.categoria || '').toLowerCase();
                    return nomeStr.includes(state.searchFilter) || catStr.includes(state.searchFilter);
                });
            }

            return `
                <div class="h-full flex flex-col overflow-hidden">
                    ${renderTitleBar(`DataShift | Painel Principal - Operador: ${user ? user.nome : 'Nenhum'}`, "setScreen('login')")}
                    <div class="flex-1 flex overflow-hidden">
                        <div class="w-56 flex flex-col bg-[var(--win-sidebar)] border-r border-gray-700">
                            <nav class="flex-1">
                                <button onclick="setActiveTab('Produtos')" class="sidebar-btn ${isProd ? 'active' : ''}"><i data-lucide="package" size="18"></i> PRODUTOS</button>
                                <button onclick="setActiveTab('Registros')" class="sidebar-btn ${isReg ? 'active' : ''}"><i data-lucide="clipboard-list" size="18"></i> REGISTROS</button>
                                <button onclick="setActiveTab('Relatórios')" class="sidebar-btn ${state.activeTab === 'Relatórios' ? 'active' : ''}"><i data-lucide="bar-chart-3" size="18"></i> RELATÓRIOS</button>
                            </nav>
                            <div class="flex-1 win-grid"></div>
                            <button onclick="setScreen('perfil')" class="h-14 flex items-center px-4 gap-3 bg-[var(--win-sidebar)] border-t border-gray-600 hover:bg-[#8da3b1] transition-all">
                                <div class="w-8 h-8 bg-blue-700 border border-white/50 flex items-center justify-center text-white font-black italic uppercase">${user ? user.nome[0] : 'J'}</div>
                                <div class="text-[10px] font-bold text-gray-800 uppercase leading-tight text-left">
                                    ${user ? user.nome : 'João da Silva'}<br><span class="text-blue-900 underline">Ajustar Perfil</span>
                                    ${user && !user.endereco ? '<br><span class="text-red-700 font-black">! PENDENTE</span>' : ''}
                                </div>
                            </button>
                        </div>

                        <div class="flex-1 flex flex-col bg-[var(--win-content)]">
                            <div class="h-24 border-b border-gray-700 p-3 flex flex-col justify-between bg-[var(--win-sidebar)]">
                                <div class="flex">
                                    <!-- Input de pesquisa com escuta de digitação real (O botão Filtrar foi removido) -->
                                    <input id="search-input" oninput="triggerFilter()" placeholder="Digite aqui para filtrar a tabela..." value="${state.searchFilter}" class="w-full h-7 win-input" />
                                </div>
                                <div class="flex justify-end gap-2">
                                    <button onclick="handleNewAction()" class="win-button h-7 text-green-800 font-bold"><i data-lucide="plus" size="14"></i> NOVO</button>
                                    <button onclick="handleEditAction()" class="win-button h-7 text-blue-800 font-bold"><i data-lucide="edit" size="14"></i> EDITAR</button>
                                    <button onclick="handleDeleteAction()" class="win-button h-7 text-red-800 font-bold"><i data-lucide="trash-2" size="14"></i> EXCLUIR</button>
                                </div>
                            </div>

                            <div class="flex-1 relative p-6 win-grid overflow-hidden">
                                <div class="w-full h-full bg-white win-border-sunken overflow-auto shadow-inner">
                                    <table class="w-full border-collapse">
                                        <thead><tr>${headers}</tr></thead>
                                        <tbody>
                                            ${data.map(item => `
                                                <tr onclick="selectItem(${item.id})" class="${state.selectedId === item.id ? 'selected' : ''} cursor-pointer">
                                                    <td>${item.id}</td>
                                                    <td>${item.nome || item.produto}</td>
                                                    ${isProd ? `<td>${item.categoria}</td><td>R$ ${item.preco}</td>` : 
                                                      isReg ? `<td>${item.quantidade}</td><td>${item.data}</td><td>${item.inicio}-${item.fim}</td><td>${item.turno}</td>` :
                                                      `<td>${item.data}</td><td><button onclick="showMsg('Download iniciado: ${item.nome}')" class="win-button h-5 text-[9px] uppercase font-bold text-blue-800">Download</button></td>`}
                                                </tr>
                                            `).join('')}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        // --- LÓGICA DE AÇÕES ---
        function handleNewAction() {
            if(state.activeTab === 'Produtos') setScreen('reg_produto');
            else if(state.activeTab === 'Registros') setScreen('reg_producao');
            else if(state.activeTab === 'Relatórios') setScreen('reg_relatorio');
        }

        // --- EXCLUSÃO E EDICÃO SEGURA COM SENHA ---
        function handleEditAction() {
            if (state.activeTab === 'Relatórios') return showMsg("A função editar não funciona para relatórios.");
            if (!state.selectedId) return showMsg("Selecione um item na tabela primeiro.");

            state.pendingAction = 'edit';
            openAuth(); 
        }

        // --- STREAMING_CHUNK: Tratamento de gravação e exclusão dos dados em memória ---
        function handleDeleteAction() {
            if (state.activeTab === 'Relatórios') {
                return showMsg("A função excluir não funciona para relatórios.");
            }
            if (!state.selectedId) {
                return showMsg("Selecione o item que deseja excluir.");
            }
            
            state.pendingAction = 'delete';
            openAuth(); 
        }

        function confirmarAcaoSegura() {
            const inputSenha = document.getElementById('auth-password').value;
            const adminUser = state.users.find(u => u.email === 'admin@email.com');
            const senhaAdminValida = adminUser ? adminUser.senha : '123';

            if (inputSenha === senhaAdminValida) {
                const action = state.pendingAction;
                closeAuth(); 

                if (action === 'delete') {
                    if (state.activeTab === 'Produtos') {
                        state.produtos = state.produtos.filter(i => i.id !== state.selectedId);
                    } else if (state.activeTab === 'Registros') {
                        state.registros = state.registros.filter(i => i.id !== state.selectedId);
                    }
                    state.selectedId = null;
                    showMsg("Item excluído com sucesso!");
                    render();
                } else if (action === 'edit') {
                    const list = state.activeTab === 'Produtos' ? state.produtos : state.registros;
                    const item = list.find(i => i.id === state.selectedId);
                    const screen = state.activeTab === 'Produtos' ? 'reg_produto' : 'reg_producao';
                    setScreen(screen, item);
                }
            } else {
                closeAuth();
                showMsg("Acesso negado: Senha do administrador incorreta!");
            }
        }

        // --- FORMULÁRIOS INTERNOS ---
        function renderFormProduto() {
            const item = state.editingItem;
            const title = item ? "ALTERAR PRODUTO" : "NOVO PRODUTO";
            return `
                <div class="win-border-raised bg-[#f0f0f0] w-[500px] shadow-2xl">
                    ${renderTitleBar(title)}
                    <div class="p-8 flex flex-col items-center">
                        <button onclick="setScreen('dashboard')" class="win-button self-start mb-6"><i data-lucide="arrow-left" size="16"></i> Cancelar</button>
                        <h1 class="text-4xl font-black text-gray-800 uppercase tracking-tighter mb-8">${title}</h1>
                        <div class="w-full space-y-4 bg-white/30 p-6 win-border-sunken">
                            <div class="flex flex-col gap-1">
                                <label class="text-[10px] font-black text-gray-500 uppercase">Nome</label>
                                <input id="f_nome" class="win-input" value="${item ? item.nome : ''}" />
                            </div>
                            <div class="grid grid-cols-2 gap-4">
                                <div class="flex flex-col gap-1"><label class="text-[10px] font-black text-gray-500 uppercase">Preço</label><input id="f_preco" class="win-input" value="${item ? item.preco : ''}" /></div>
                                <div class="flex flex-col gap-1"><label class="text-[10px] font-black text-gray-500 uppercase">Categoria</label><input id="f_cat" class="win-input" value="${item ? item.categoria : ''}" /></div>
                            </div>
                        </div>
                        <button onclick="salvarProduto()" class="win-button mt-8 w-full py-3 font-black uppercase text-blue-900 justify-center"><i data-lucide="save" size="16"></i> Gravar</button>
                    </div>
                </div>
            `;
        }

        function renderFormFormProducao() {
            const item = state.editingItem;
            const title = item ? "ALTERAR REGISTRO" : "NOVO REGISTRO";
            return `
                <div class="win-border-raised bg-[#f0f0f0] w-[550px] shadow-2xl">
                    ${renderTitleBar(title)}
                    <div class="p-8 flex flex-col items-center">
                        <button onclick="setScreen('dashboard')" class="win-button self-start mb-6"><i data-lucide="arrow-left" size="16"></i> Cancelar</button>
                        <h1 class="text-4xl font-black text-gray-800 uppercase tracking-tighter mb-6">${title}</h1>
                        <div class="w-full space-y-4 bg-white/30 p-6 win-border-sunken">
                            <div class="flex flex-col gap-1">
                                <label class="text-[10px] font-black text-gray-500 uppercase">Produto</label>
                                <select id="f_prod" class="win-input bg-white">
                                    ${state.produtos.map(p => `<option value="${p.nome}" ${item && item.produto === p.nome ? 'selected' : ''}>${p.nome}</option>`).join('')}
                                </select>
                            </div>
                            <div class="grid grid-cols-2 gap-4">
                                <div class="flex flex-col gap-1"><label class="text-[10px] font-black text-gray-500 uppercase">Qtd</label><input id="f_qtd" type="number" class="win-input" value="${item ? item.quantidade : ''}" /></div>
                                <div class="flex flex-col gap-1">
                                    <label class="text-[10px] font-black text-gray-500 uppercase">Data</label>
                                    <input id="f_data" type="date" class="win-input bg-gray-200 cursor-not-allowed text-gray-700" value="${item ? item.data : getDataAtual()}" readonly />
                                </div>
                            </div>
                            <div class="grid grid-cols-2 gap-4 pt-2 border-t border-gray-400">
                                <div class="flex flex-col gap-1"><label class="text-[10px] font-black text-blue-800 uppercase">Início</label><input id="f_inicio" type="time" class="win-input" value="${item ? item.inicio : ''}" /></div>
                                <div class="flex flex-col gap-1"><label class="text-[10px] font-black text-red-800 uppercase">Fim</label><input id="f_fim" type="time" class="win-input" value="${item ? item.fim : ''}" /></div>
                            </div>
                        </div>
                        <button onclick="salvarProducao()" class="win-button mt-8 w-full py-3 font-black uppercase text-blue-900 justify-center"><i data-lucide="save" size="16"></i> Gravar Registro</button>
                    </div>
                </div>
            `;
        }

        // --- STREAMING_CHUNK: Definindo os formulários de relatório, perfil e cadastro ---
        function renderFormFormRelatorio() {
            return `
                <div class="win-border-raised bg-[#f0f0f0] w-[550px] shadow-2xl">
                    ${renderTitleBar('Gerar Relatório')}
                    <div class="p-8 flex flex-col items-center">
                        <button onclick="setScreen('dashboard')" class="win-button self-start mb-6"><i data-lucide="arrow-left" size="16"></i> Voltar</button>
                        <h1 class="text-4xl font-black text-gray-800 uppercase tracking-tighter mb-6">GERAR RELATÓRIO</h1>
                        <div class="w-full space-y-4 bg-white/30 p-6 win-border-sunken">
                            <div class="flex flex-col gap-1">
                                <label class="text-[10px] font-black text-gray-500 uppercase">Selecione o Produto</label>
                                <select id="r_prod" class="win-input bg-white">
                                    <option value="Consolidado">Todos os Produtos</option>
                                    ${state.produtos.map(p => `<option value="${p.nome}">${p.nome}</option>`).join('')}
                                </select>
                            </div>
                            <div class="grid grid-cols-2 gap-4">
                                <div class="flex flex-col gap-1">
                                    <label class="text-[10px] font-black text-blue-800 uppercase">Data Início</label>
                                    <input id="r_data_ini" type="date" value="${getDataAtual()}" class="win-input text-sm" />
                                </div>
                                <div class="flex flex-col gap-1">
                                    <label class="text-[10px] font-black text-red-800 uppercase">Data Fim</label>
                                    <input id="r_data_fim" type="date" value="${getDataAtual()}" class="win-input text-sm" />
                                </div>
                            </div>
                        </div>
                        <button onclick="gerarRelatorio()" class="win-button mt-8 w-full py-4 font-black uppercase text-blue-900 justify-center"><i data-lucide="file-text" size="20"></i> GERAR RELATÓRIO</button>
                    </div>
                </div>
            `;
        }

        function renderCadastro() {
            return `
                <div class="win-grid h-full flex items-center justify-center p-4">
                    <div class="w-[500px] bg-[#f0f0f0] win-border-raised shadow-2xl">
                        ${renderTitleBar('DataShift - Cadastro Administrativo', "setScreen('login')")}
                        <div class="p-8 flex flex-col items-center">
                            <h1 class="text-3xl font-black italic text-[#0a246a] tracking-tighter mb-6 uppercase">Novo Cadastro</h1>
                            <div class="w-full space-y-3 bg-white/30 p-6 win-border-sunken">
                                <div class="flex flex-col gap-1"><label class="text-[10px] font-black text-gray-500 uppercase">Nome Completo</label><input id="c_nome" class="win-input" /></div>
                                <div class="flex flex-col gap-1"><label class="text-[10px] font-black text-gray-500 uppercase">E-mail Corporativo</label><input id="c_email" class="win-input" /></div>
                                <div class="flex flex-col gap-1">
                                    <label class="text-[10px] font-black text-gray-500 uppercase">Turno</label>
                                    <select id="c_turno" class="win-input bg-white w-full">
                                        <option value="Manhã">Manhã</option>
                                        <option value="Tarde">Tarde</option>
                                        <option value="Noite">Noite</option>
                                    </select>
                                </div>
                                <div class="grid grid-cols-2 gap-4">
                                    <div class="flex flex-col gap-1"><label class="text-[10px] font-black text-gray-500 uppercase">Senha</label><input id="c_senha" type="password" class="win-input" /></div>
                                    <div class="flex flex-col gap-1"><label class="text-[10px] font-black text-gray-500 uppercase">Confirmar Senha</label><input id="c_senha_conf" type="password" class="win-input" /></div>
                                </div>
                            </div>
                            <div class="flex gap-4 mt-8 w-full px-10">
                                <button onclick="setScreen('login')" class="win-button flex-1 py-2 font-bold italic justify-center">Voltar</button>
                                <button onclick="validarESalvarUsuario()" class="win-button flex-1 py-2 font-black uppercase text-blue-900 justify-center">Cadastrar</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        function renderPerfil() {
            const user = state.loggedUser;
            const isPending = user && !user.endereco;
            const isEditing = state.profileEditing || false;
            const readonlyAttr = isEditing ? "" : "readonly";
            const inputBgClass = isEditing ? "bg-white" : "bg-gray-200 cursor-not-allowed";

            let buttonsHtml = "";
            if (!isEditing) {
                buttonsHtml = `
                    <button onclick="enableProfileEdit()" class="win-button mt-8 w-full py-3 text-blue-955 font-black uppercase justify-center">
                        <i data-lucide="edit" size="16"></i> Editar Perfil
                    </button>
                `;
            } else {
                buttonsHtml = `
                    <div class="flex gap-4 mt-8 w-full">
                        <button onclick="cancelProfileEdit()" class="win-button flex-1 py-3 text-red-700 font-black uppercase justify-center">
                            Cancelar
                        </button>
                        <button onclick="finalizarCadastro()" class="win-button flex-1 py-3 text-blue-900 font-black uppercase justify-center">
                            <i data-lucide="save" size="16"></i> Gravar Alterações
                        </button>
                    </div>
                `;
            }

            return `
                <div class="w-[550px] bg-[#f0f0f0] win-border-raised shadow-2xl">
                    ${renderTitleBar('Gestão de Perfil')}
                    <div class="p-8 flex flex-col items-center">
                        <button onclick="setScreen('dashboard')" class="win-button self-start mb-6"><i data-lucide="arrow-left" size="16"></i> Voltar</button>
                        <div class="w-20 h-20 bg-blue-700 border-2 border-white shadow-lg flex items-center justify-center text-white text-4xl font-black italic mb-6">${user ? user.nome[0] : 'J'}</div>
                        <div class="w-full bg-white/40 p-6 win-border-sunken space-y-4 text-xs">
                            <div class="grid grid-cols-2 gap-4">
                                <div class="flex flex-col gap-1"><label class="font-black text-blue-800 uppercase text-[9px]">Usuário</label><div class="win-input bg-gray-100 flex items-center h-8 font-bold">${user ? user.nome : 'João da Silva'}</div></div>
                                <div class="flex flex-col gap-1"><label class="font-black text-blue-800 uppercase text-[9px]">Turno</label><div class="win-input bg-gray-100 flex items-center h-8 font-bold">${user ? user.turno : 'Manhã'}</div></div>
                            </div>
                            <div class="flex flex-col gap-1">
                                <label class="font-black text-blue-800 uppercase flex justify-between text-[9px]"><span>Endereço Residencial</span>${isPending ? '<span class="pending-badge">Pendente</span>' : ''}</label>
                                <input id="p_end" value="${user ? user.endereco || '' : ''}" class="win-input ${inputBgClass}" ${readonlyAttr} />
                            </div>
                            <div class="grid grid-cols-2 gap-4">
                                <div class="flex flex-col gap-1"><label class="font-black text-blue-800 uppercase text-[9px]">Bairro</label><input id="p_bairro" value="${user ? user.bairro || '' : ''}" class="win-input ${inputBgClass}" ${readonlyAttr} /></div>
                                <div class="flex flex-col gap-1"><label class="font-black text-blue-800 uppercase text-[9px]">CEP</label><input id="p_cep" value="${user ? user.cep || '' : ''}" class="win-input ${inputBgClass}" ${readonlyAttr} /></div>
                            </div>
                            <div class="flex flex-col gap-1"><label class="font-black text-blue-800 uppercase text-[9px]">Cidade</label><input id="p_cidade" value="${user ? user.cidade || '' : ''}" class="win-input ${inputBgClass}" ${readonlyAttr} /></div>
                        </div>
                        ${buttonsHtml}
                    </div>
                </div>
            `;
        }

        // --- SALVAMENTO E TRANSAÇÕES ---
        function salvarProduto() {
            const data = { 
                nome: document.getElementById('f_nome').value, 
                preco: document.getElementById('f_preco').value, 
                categoria: document.getElementById('f_cat').value 
            };

            if (state.editingItem) {
                const index = state.produtos.findIndex(p => p.id === state.editingItem.id);
                state.produtos[index] = { ...state.produtos[index], ...data };
            } else {
                state.produtos.push({ id: Date.now(), ...data });
            }
            setScreen('dashboard');
        }

        function salvarProducao() {
            const data = {
                produto: document.getElementById('f_prod').value,
                quantidade: document.getElementById('f_qtd').value,
                data: document.getElementById('f_data').value,
                inicio: document.getElementById('f_inicio').value,
                fim: document.getElementById('f_fim').value,
                turno: state.loggedUser ? state.loggedUser.turno : 'Geral'
            };

            if (state.editingItem) {
                const index = state.registros.findIndex(r => r.id === state.editingItem.id);
                state.registros[index] = { ...state.registros[index], ...data };
            } else {
                state.registros.push({ id: Date.now(), ...data });
            }
            setScreen('dashboard');
        }

        function realizarLogin() {
            const email = document.getElementById('l_email').value;
            const senha = document.getElementById('l_senha').value;
            const user = state.users.find(u => u.email === email && u.senha === senha);
            if(user) {
                state.loggedUser = user;
                setScreen('dashboard');
            } else {
                showMsg('Erro no login.');
            }
        }

        function validarESalvarUsuario() {
            const nome = document.getElementById('c_nome').value;
            const email = document.getElementById('c_email').value;
            const turno = document.getElementById('c_turno').value;
            const senha = document.getElementById('c_senha').value;
            if(!state.turnosValidos.includes(turno)) return showMsg('Turno não reconhecido!');
            if(senha !== document.getElementById('c_senha_conf').value) return showMsg('Senhas divergem!');
            state.users.push({ nome, email, senha, turno });
            showMsg('Usuário criado!'); setScreen('login');
        }

        function gerarRelatorio() {
            const prod = document.getElementById('r_prod').value;
            const ini = document.getElementById('r_data_ini').value;
            const fim = document.getElementById('r_data_fim').value;

            if (!ini || !fim) {
                return showMsg('Por favor, defina a data de início e fim para a filtragem!');
            }

            state.relatorios.push({ 
                id: Date.now(), 
                nome: `Relatório de ${prod} (${ini} a ${fim})`, 
                data: getDataAtual(), 
                tipo: "PDF" 
            });
            showMsg('Relatório processado!'); 
            setScreen('dashboard');
        }

        // Simula gravação e ativa novamente o estado de readonly dos inputs do perfil
        function finalizarCadastro() {
            const user = state.loggedUser;
            if(user) {
                user.endereco = document.getElementById('p_end').value;
                user.bairro = document.getElementById('p_bairro').value;
                user.cep = document.getElementById('p_cep').value;
                user.cidade = document.getElementById('p_cidade').value;
                state.profileEditing = false; 
                showMsg('Perfil atualizado!');
            }
            setScreen('dashboard');
        }

        render();