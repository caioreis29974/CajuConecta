# CajuConecta API

Back-end Java 17 + Spring Boot 3.3 (MVC, Spring Security + JWT, Hibernate, PostgreSQL).

## Rodar no Fedora

1. `./setup-db.sh` (instala e configura o PostgreSQL local, cria banco `cajuconecta` e usuário `caju`)
2. `sudo dnf install -y maven`
3. `cp .env.example .env` e edite: `JWT_SECRET` (use `openssl rand -base64 48`) e `OPENROUTER_API_KEY`
4. `./run.sh`

API em `http://localhost:8080`. Teste: `curl localhost:8080/api/health`

## Endpoints

Auth: POST /api/auth/register, /login, /refresh, /logout
Usuário: GET/PUT/DELETE /api/users/me, PUT /api/users/me/interests, GET /api/users/{id}
Interesses: GET /api/interests
Descoberta: GET /api/discover/people, /api/discover/groups (radiusKm, interestId)
Grupos: POST /api/groups, GET /mine, GET /{id}, GET /{id}/members, POST|DELETE /{id}/join
Serviços: GET /api/services (q, category, type, radiusKm), /categories, /mine, /{id}; POST; PUT /{id}; DELETE /{id}
Chat: GET /api/chat/conversations, GET|POST /api/chat/{userId}/messages
Encontros: GET /api/meetups, /mine, /{id}; POST; POST|DELETE /{id}/attendance; DELETE /{id}
IA: POST /api/ai/assist, POST /api/ai/improve-description

## Segurança

BCrypt (custo 12), JWT de acesso de 15 min, refresh token aleatório guardado só como hash SHA-256 e rotacionado a cada uso, rate limit por IP, validação de entrada, CORS restrito, mensagens de erro sem detalhes internos, chave da IA somente no servidor, remoção de conta com anonimização.
