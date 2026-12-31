@echo off
cd /d D:\Ps\BB\werewolf_together
call npm run build || (pause & exit /b 1)
start "Werewolf game" cmd /k npm run dev
tailscale funnel 3000
pause
