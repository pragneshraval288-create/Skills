@echo off
cd /d "E:\YT\04_GitHub_and_Skills\MCP_Servers"
start "YouTube Transcript MCP (Port 8000)" cmd /k npx supergateway --stdio "node E:/YT/04_GitHub_and_Skills/MCP_Servers/mcp-server-youtube-transcript/dist/index.js" --port 8000 --outputTransport streamableHttp --streamableHttpPath /mcp --cors
start "YouTube E-Drive Files MCP (Port 8001)" cmd /k npx supergateway --stdio "npx -y @modelcontextprotocol/server-filesystem E:/YT" --port 8001 --outputTransport streamableHttp --streamableHttpPath /mcp --cors
timeout /t 4
start "Tunnel 8000 (Transcript)" cmd /k cloudflared.exe tunnel --url http://localhost:8000
start "Tunnel 8001 (E-Drive)" cmd /k cloudflared.exe tunnel --url http://localhost:8001
