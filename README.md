# Favela Mais+ 🚀

Plataforma web full-stack desenvolvida para fortalecer a economia local nas comunidades, conectando **moradores**, **prestadores de serviços autônomos** e **comércios locais** sem burocracia.

## Funcionalidades

* **Mural de Vagas:** Divulgação de oportunidades de emprego na comunidade com envio automatizado de currículo por e-mail para a empresa contratante.
* **Vitrine de Serviços Autônomos:** Catálogo de profissionais locais (reformas, beleza, alimentação, tecnologia, entregas, etc.) com contato direto via WhatsApp.
* **Banco de Currículos:** Espaço exclusivo para empresas cadastradas filtrarem talentos da comunidade por escolaridade, experiência ou bairro.
* **Gestão por Perfis e Recuperação de Senha:** Controle de acesso para **Morador**, **Prestador Autônomo**, **Empresa** e **Administrador**, com redefinição de senha via código por e-mail.
* **Painel Administrativo:** Dashboard com métricas gerais e ferramentas de moderação de usuários, vagas e serviços.

## Tecnologias Utilizadas

* **Frontend:** React.js, Vite, React Router DOM, Axios
* **Backend:** Java, Spring Boot (Spring Web, Spring Data JPA, Spring Mail)
* **Banco de Dados:** MySQL

## Estrutura do Repositório

```text
├── backend/    # API REST desenvolvida em Spring Boot
├── frontend/   # Aplicação web desenvolvida em React + Vite
└── database/   # Script SQL de criação das tabelas e dados iniciais
```

## Como Executar o Projeto

### 1. Banco de Dados (MySQL)
1. Abra o **MySQL Workbench** e execute o script localizado na pasta `database/`.
2. O script criará o banco `favelamais_db`, todas as tabelas e o usuário administrador padrão (`admin@favelamais.com` / `admin123`).

### 2. Backend (Spring Boot)
1. Abra a pasta `backend` na sua IDE (Eclipse ou IntelliJ).
2. Configure o arquivo `src/main/resources/application.properties` com a porta/senha do seu MySQL e suas credenciais SMTP (Gmail).
3. Execute a classe principal `FavelamaisApiApplication.java` (rodará em `http://localhost:8080`).

### 3. Frontend (React)
1. Abra o terminal dentro da pasta `frontend`:
   ```bash
   npm install
   npm run dev
   ```
2. Acesse `http://localhost:5173` no navegador.
