# dsh-notify 交付约定

- 修改通过 `npm run verify` 后，打包对应版本并安装到本机 DSH 的 `desktop` profile，再用 `node scripts/verify-profile.mjs --profile desktop` 核对版本。
- 提交本插件的改动，推送到 GitHub 仓库 `DDNdles/dsh-notify`，并确认本地分支和远端同步。
- 默认完成上述步骤，无需另行确认。仅规划、仅检查或用户另有要求时，不执行交付。
- 不为激活更新而中断正在运行的 DSH；需要重启时提醒用户。
