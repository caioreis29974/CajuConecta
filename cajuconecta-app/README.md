# CajuConecta App (React Native + Expo)

1. Back-end rodando em http://localhost:8080
2. Liberar portas no Fedora: `sudo firewall-cmd --add-port=8080/tcp --add-port=8081/tcp`
3. `./setup.sh` (cria o projeto Expo, instala as dependências e copia o código)
4. `./start.sh` e ler o QR code com o Expo Go (celular na mesma rede Wi-Fi do computador)

O app descobre o IP do computador sozinho. Se precisar fixar: `EXPO_PUBLIC_API_URL=http://IP:8080/api ./start.sh`
